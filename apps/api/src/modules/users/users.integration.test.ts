import { describe, expect } from 'bun:test';
import { Effect } from 'effect';
import { makeTestApp } from '../../../testkit/app';
import { testEffect } from '../../../testkit/effect';
import { stringifyJson } from '../../../testkit/json';
import { signIn } from '../../../testkit/login';
import {
  addMember,
  createExpense,
  createGroup,
  memberIdOf,
} from '../groups/test-support';

const DATA_URL = 'data:image/png;base64,iVBORw0KGgo=';

describe('users', () => {
  testEffect('require a session', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();

      expect((yield* app.fetch('/api/users/search?query=ana')).status).toBe(
        401,
      );
      expect(
        (yield* app.fetch('/api/users/me/username', {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: stringifyJson({ username: 'ana' }),
        })).status,
      ).toBe(401);
      expect(
        (yield* app.fetch('/api/users/me', { method: 'DELETE' })).status,
      ).toBe(401);
    }),
  );

  describe('search', () => {
    testEffect('finds users by name, username or email, ignoring case', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        yield* signIn(app, 'bruno@vornway.test');
        yield* ana.device.patch('/api/users/me/username', {
          username: 'ana.travels',
        });

        const byEmail = yield* ana.device.get('/api/users/search?query=BRUNO@');
        const byUsername = yield* ana.device.get(
          '/api/users/search?query=Ana.Trav',
        );

        expect(byEmail.status).toBe(200);
        expect(byEmail.body).toEqual({
          data: [
            {
              id: expect.any(String),
              name: expect.any(String),
              username: null,
              email: 'bruno@vornway.test',
              isCurrentUser: false,
            },
          ],
        });
        expect(byUsername.body.data).toEqual([
          expect.objectContaining({
            id: ana.id,
            username: 'ana.travels',
            isCurrentUser: true,
          }),
        ]);
      }),
    );

    testEffect('returns at most five matches', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'user0@vornway.test');
        for (const index of [1, 2, 3, 4, 5, 6]) {
          yield* signIn(app, `user${index}@vornway.test`);
        }

        const result = yield* ana.device.get('/api/users/search?query=vornway');

        expect(result.body.data).toHaveLength(5);
      }),
    );

    testEffect('rejects an empty query', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');

        const result = yield* ana.device.get('/api/users/search?query=%20%20');

        expect(result.status).toBe(400);
        expect(result.body._tag).toBe('InvalidRequest');
      }),
    );
  });

  describe('username', () => {
    testEffect('sets the username of the signed-in user only', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        const bruno = yield* signIn(app, 'bruno@vornway.test');

        const updated = yield* ana.device.patch('/api/users/me/username', {
          username: 'ana.travels',
        });

        expect(updated.status).toBe(200);
        expect(updated.body).toEqual({ id: ana.id, username: 'ana.travels' });
        expect(
          yield* app.db.query('select id, username from "user" order by email'),
        ).toEqual([
          { id: ana.id, username: 'ana.travels' },
          { id: bruno.id, username: null },
        ]);
      }),
    );

    testEffect('refuses a username another user already has', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        const bruno = yield* signIn(app, 'bruno@vornway.test');
        yield* ana.device.patch('/api/users/me/username', {
          username: 'taken',
        });

        const conflict = yield* bruno.device.patch('/api/users/me/username', {
          username: 'taken',
        });

        expect(conflict.status).toBe(409);
        expect(conflict.body).toEqual({
          _tag: 'UsernameAlreadyTaken',
          code: 'USERNAME_ALREADY_TAKEN',
          message: 'Ese nombre de usuario ya esta en uso',
        });
        expect(
          yield* app.db.query('select username from "user" where id = $1', [
            bruno.id,
          ]),
        ).toEqual([{ username: null }]);
      }),
    );

    testEffect('lets a user keep re-saving their own username', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        yield* ana.device.patch('/api/users/me/username', { username: 'ana' });

        const again = yield* ana.device.patch('/api/users/me/username', {
          username: 'ana',
        });

        expect(again.status).toBe(200);
      }),
    );

    testEffect('rejects usernames that are not valid', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');

        for (const username of ['ab', 'Ana', 'has space', 'x'.repeat(25)]) {
          const result = yield* ana.device.patch('/api/users/me/username', {
            username,
          });
          expect(result.status).toBe(400);
          expect(result.body._tag).toBe('InvalidRequest');
        }
      }),
    );
  });

  describe('image', () => {
    testEffect('stores the avatar of the signed-in user only', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        const bruno = yield* signIn(app, 'bruno@vornway.test');

        const updated = yield* ana.device.patch('/api/users/me/image', {
          dataUrl: DATA_URL,
        });

        expect(updated.status).toBe(200);
        expect(updated.body.imageUrl).toMatch(
          new RegExp(
            `^https://assets\\.vornway\\.com/users/${ana.id}/avatar\\.webp\\?v=\\d+$`,
          ),
        );
        expect(app.storage.uploads).toEqual([
          { key: `users/${ana.id}/avatar.webp`, dataUrl: DATA_URL },
        ]);
        expect(
          yield* app.db.query('select id, image from "user" order by email'),
        ).toEqual([
          { id: ana.id, image: `/users/${ana.id}/avatar.webp` },
          { id: bruno.id, image: null },
        ]);
      }),
    );

    testEffect('deletes the previous image when the path changes', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');
        yield* app.db.query('update "user" set image = $1 where id = $2', [
          '/users/legacy/avatar.png',
          ana.id,
        ]);

        yield* ana.device.patch('/api/users/me/image', { dataUrl: DATA_URL });

        expect(app.storage.deleted).toEqual(['/users/legacy/avatar.png']);
      }),
    );

    testEffect('keeps the current image when the upload is refused', () =>
      Effect.gen(function* () {
        const app = yield* makeTestApp();
        const ana = yield* signIn(app, 'ana@vornway.test');

        const refused = yield* ana.device.patch('/api/users/me/image', {
          dataUrl: 'not-a-data-url',
        });

        expect(refused.status).toBe(400);
        expect(refused.body).toEqual({
          _tag: 'UserImageRejected',
          code: 'USER_IMAGE_UPLOAD_FAILED',
          message: 'No se pudo subir la imagen',
        });
        expect(
          yield* app.db.query('select image from "user" where id = $1', [
            ana.id,
          ]),
        ).toEqual([{ image: null }]);
      }),
    );
  });

  describe('remove', () => {
    testEffect(
      'deletes the account, its sessions, its spaces and their files',
      () =>
        Effect.gen(function* () {
          const app = yield* makeTestApp();
          const ana = yield* signIn(app, 'ana@vornway.test');
          yield* ana.device.patch('/api/users/me/image', { dataUrl: DATA_URL });
          const { id: group } = yield* createGroup(ana.device, {
            image: { dataUrl: DATA_URL },
          });
          const payer = yield* memberIdOf(app, group, ana.id);
          const expense = yield* createExpense(ana.device, group, {
            paidById: payer,
            attachmentImage: { dataUrl: DATA_URL },
          });
          const goal = yield* ana.device.post('/api/goals', {
            name: 'Viaje',
            currency: 'COP',
            targetAmount: 1000,
            startDate: '2026-01-01',
            endDate: '2026-12-31',
            installmentCount: 4,
          });
          const report = yield* ana.device.post('/api/feedback', {
            type: 'BUG',
            title: 'Crash',
            description: 'It crashes',
            images: [{ dataUrl: DATA_URL }],
          });
          expect(goal.status).toBe(201);
          expect(report.status).toBe(201);

          const removed = yield* ana.device.delete('/api/users/me');

          expect(removed).toEqual({ status: 200, body: { id: ana.id } });
          expect(
            (yield* ana.device.get('/api/users/search?query=ana')).status,
          ).toBe(401);
          const rows = yield* app.db.query(
            `select
              (select count(*) from "user" where id = $1)::int as users,
              (select count(*) from session where "userId" = $1)::int as sessions,
              (select count(*) from "group" where "ownerId" = $1)::int as groups,
              (select count(*) from user_feedback where user_id = $1)::int as feedback`,
            [ana.id],
          );
          expect(rows).toEqual([
            { users: 0, sessions: 0, groups: 0, feedback: 0 },
          ]);
          expect(app.storage.deleted).toEqual(
            expect.arrayContaining([
              `/users/${ana.id}/avatar.webp`,
              `/groups/${group}/cover.webp`,
              `/groups/${group}/expenses/${expense}/attachment.webp`,
              `https://assets.vornway.com/feedback/${ana.id}/${report.body.id}/attachment-1.webp`,
            ]),
          );
        }),
    );

    testEffect(
      'keeps the member unlinked in spaces owned by others and leaves their data alone',
      () =>
        Effect.gen(function* () {
          const app = yield* makeTestApp();
          const ana = yield* signIn(app, 'ana@vornway.test');
          const bruno = yield* signIn(app, 'bruno@vornway.test');
          const { id: group } = yield* createGroup(bruno.device);
          const anaMember = yield* addMember(
            bruno.device,
            group,
            'Ana',
            ana.id,
          );
          const expense = yield* createExpense(bruno.device, group, {
            paidById: anaMember,
          });

          const removed = yield* ana.device.delete('/api/users/me');

          expect(removed.status).toBe(200);
          const members = yield* app.db.query(
            'select name, "userId" from group_member where id = $1',
            [anaMember],
          );
          expect(members).toEqual([{ name: 'Ana', userId: null }]);
          const expenseDetail = yield* bruno.device.get(
            `/api/groups/${group}/expenses/${expense}`,
          );
          expect(expenseDetail.status).toBe(200);
          expect(
            (yield* bruno.device.get('/api/users/search?query=bruno')).status,
          ).toBe(200);
          expect(app.storage.deleted).toEqual([]);
        }),
    );
  });
});
