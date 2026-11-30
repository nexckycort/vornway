import { Api } from '@vornway/contracts/api';
import { Effect } from 'effect';
import { HttpApiBuilder } from 'effect/http-api';
import { env } from '#/config/env';

export const AppConfigHandlers = HttpApiBuilder.group(
  Api,
  'appConfig',
  (handlers) =>
    Effect.gen(function* () {
      const emailLogin = yield* env.emailLoginEnabled;
      return handlers.handle('get', () => Effect.succeed({ emailLogin }));
    }),
);
