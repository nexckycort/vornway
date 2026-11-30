import { describe, expect } from 'bun:test';
import { AdminOnly } from '@vornway/contracts/modules/auth/contract';
import { Effect, Layer, Schema } from 'effect';
import {
  HttpApi,
  HttpApiBuilder,
  HttpApiEndpoint,
  HttpApiGroup,
} from 'effect/http-api';
import { type Device, makeTestApp } from '../../../testkit/app';
import { testEffect } from '../../../testkit/effect';
import { signIn } from '../../../testkit/login';
import { AdminOnlyLive } from './http';

class AdminApi extends HttpApiGroup.make('admin')
  .add(
    HttpApiEndpoint.get('ping', '/api/test/admin', { success: Schema.String }),
  )
  .middleware(AdminOnly) {}

const TestApi = HttpApi.make('TestApi').add(AdminApi);

const AdminHandlers = HttpApiBuilder.group(TestApi, 'admin', (handlers) =>
  Effect.succeed(handlers.handle('ping', () => Effect.succeed('pong'))),
);

const extraRoutes = HttpApiBuilder.layer(TestApi).pipe(
  Layer.provide(AdminHandlers),
  Layer.provide(AdminOnlyLive),
);

describe('SessionAuth', () => {
  testEffect('accepts the session cookie Better Auth issued', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();
      const ana = yield* signIn(app, 'ana@vornway.test');

      expect(
        (yield* ana.device.get('/api/users/search?query=ana')).status,
      ).toBe(200);
    }),
  );

  testEffect('rejects a request without a session or with a forged one', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();

      const anonymous = yield* app.fetch('/api/users/search?query=ana');
      const forged = yield* app.fetch('/api/users/search?query=ana', {
        headers: { cookie: 'better-auth.session_token=forged.signature' },
      });

      expect(anonymous.status).toBe(401);
      expect(yield* Effect.promise(() => anonymous.json())).toEqual({
        _tag: 'Unauthorized',
        message: 'Authentication required',
      });
      expect(forged.status).toBe(401);
    }),
  );

  testEffect('stops accepting a session after signing out', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();
      const ana = yield* signIn(app, 'ana@vornway.test');

      yield* ana.device.post('/api/auth/sign-out');

      expect(
        (yield* ana.device.get('/api/users/search?query=ana')).status,
      ).toBe(401);
    }),
  );
});

describe('AdminOnly', () => {
  testEffect('lets an admin through and keeps everyone else out', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp({ extraRoutes });
      const admin = yield* signIn(app, 'junior110120@gmail.com');
      const member = yield* signIn(app, 'ana@vornway.test');

      expect((yield* app.fetch('/api/test/admin')).status).toBe(401);
      expect((yield* member.device.get('/api/test/admin')).status).toBe(403);
      expect((yield* member.device.get('/api/test/admin')).body).toEqual({
        _tag: 'Forbidden',
        error: 'No autorizado',
      });
      expect((yield* admin.device.get('/api/test/admin')).status).toBe(200);
    }),
  );
});

describe('store review login', () => {
  const REVIEW = { email: 'revision@nyv.app', otp: '246810' };
  const config = {
    REVIEW_LOGIN_EMAIL: 'Revision@nyv.app',
    REVIEW_LOGIN_OTP: REVIEW.otp,
  };

  const requestCode = (device: Device, email: string) =>
    device.post('/api/auth/email-otp/send-verification-otp', {
      email,
      type: 'sign-in',
    });

  testEffect('signs the review account in with the configured code', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp({ config });
      const device = app.device();

      yield* requestCode(device, REVIEW.email);
      const signedIn = yield* device.post('/api/auth/sign-in/email-otp', {
        email: REVIEW.email,
        otp: REVIEW.otp,
      });

      expect(signedIn.status).toBe(200);
      expect(app.email.messages).toEqual([]);
      expect(
        (yield* device.get('/api/users/search?query=revision')).status,
      ).toBe(200);
    }),
  );

  testEffect('keeps emailing random codes to everyone else', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp({ config });
      const device = app.device();

      yield* requestCode(device, 'ana@vornway.test');
      const withReviewCode = yield* device.post('/api/auth/sign-in/email-otp', {
        email: 'ana@vornway.test',
        otp: REVIEW.otp,
      });

      expect(app.email.messages.map((message) => message.to)).toEqual([
        'ana@vornway.test',
      ]);
      expect(app.email.otpFor('ana@vornway.test')).not.toBe(REVIEW.otp);
      expect(withReviewCode.status).not.toBe(200);
    }),
  );

  testEffect('treats the review address like any other when unset', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();
      const device = app.device();

      yield* requestCode(device, REVIEW.email);

      expect(app.email.messages.map((message) => message.to)).toEqual([
        REVIEW.email,
      ]);
    }),
  );
});
