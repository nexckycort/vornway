import { describe, expect } from 'bun:test';
import { Effect } from 'effect';
import { makeTestApp } from '../../../testkit/app';
import { testEffect } from '../../../testkit/effect';

describe('app config', () => {
  testEffect('hides the email login unless the flag is on', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp();

      const response = yield* app.device().get('/api/app-config');

      expect(response).toEqual({ status: 200, body: { emailLogin: false } });
    }),
  );

  testEffect('shows the email login without a session when enabled', () =>
    Effect.gen(function* () {
      const app = yield* makeTestApp({
        config: { EMAIL_LOGIN_ENABLED: 'true' },
      });

      const response = yield* app.device().get('/api/app-config');

      expect(response).toEqual({ status: 200, body: { emailLogin: true } });
    }),
  );
});
