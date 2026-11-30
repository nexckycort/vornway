import {
  AdminOnly,
  AuthUnavailable,
  CurrentUser,
  Forbidden,
  SessionAuth,
  Unauthorized,
} from '@vornway/contracts/modules/auth/contract';
import { Data, Effect, Layer } from 'effect';
import {
  Cookies,
  HttpRouter,
  HttpServerRequest,
  HttpServerResponse,
} from 'effect/http';
import { isAdminEmail } from './admin-emails';
import { Auth } from './auth';

export const BetterAuthRoutes = HttpRouter.use((router) =>
  Effect.gen(function* () {
    const auth = yield* Auth;

    const handle = Effect.gen(function* () {
      const request = yield* HttpServerRequest.HttpServerRequest;
      const webRequest = yield* HttpServerRequest.toWeb(request);
      const response = yield* callBetterAuth('Better Auth handler failed', () =>
        auth.instance.handler(webRequest),
      );
      return HttpServerResponse.fromWeb(response);
    }).pipe(
      Effect.catchTag('AuthUnavailable', () =>
        Effect.succeed(
          HttpServerResponse.jsonUnsafe(
            { _tag: 'AuthUnavailable' },
            { status: 503 },
          ),
        ),
      ),
    );

    yield* router.add('GET', '/api/auth/*', handle);
    yield* router.add('POST', '/api/auth/*', handle);
  }),
);

class BetterAuthError extends Data.TaggedError('BetterAuthError')<{
  readonly cause: unknown;
}> {}

const callBetterAuth = <A>(message: string, evaluate: () => Promise<A>) =>
  Effect.tryPromise({
    try: evaluate,
    catch: (cause) => new BetterAuthError({ cause }),
  }).pipe(
    Effect.tapError((error) => Effect.logError(message, error.cause)),
    Effect.mapError(() => new AuthUnavailable()),
  );

const requireSession = <E, R>(
  auth: Auth['Service'],
  next: Effect.Effect<
    HttpServerResponse.HttpServerResponse,
    E,
    R | CurrentUser
  >,
) =>
  Effect.gen(function* () {
    const request = yield* HttpServerRequest.HttpServerRequest;
    const result = yield* callBetterAuth('Session verification failed', () =>
      auth.instance.api.getSession({
        headers: new Headers(request.headers),
        returnHeaders: true,
      }),
    ).pipe(Effect.withSpan('auth.session.verify'));
    if (!result.response) return yield* new Unauthorized();

    const user = result.response.user;
    const response = yield* next.pipe(
      Effect.provideService(CurrentUser, {
        id: user.id,
        name: user.name,
        email: user.email,
      }),
    );
    return HttpServerResponse.mergeCookies(
      response,
      Cookies.fromSetCookie(result.headers.getSetCookie()),
    );
  });

export const SessionAuthLive = Layer.effect(
  SessionAuth,
  Effect.gen(function* () {
    const auth = yield* Auth;
    return SessionAuth.of((next) => requireSession(auth, next));
  }),
);

export const AdminOnlyLive = Layer.effect(
  AdminOnly,
  Effect.gen(function* () {
    const auth = yield* Auth;
    return AdminOnly.of((next) =>
      requireSession(
        auth,
        Effect.gen(function* () {
          const user = yield* CurrentUser;
          if (!isAdminEmail(user.email)) return yield* new Forbidden();
          return yield* next;
        }),
      ),
    );
  }),
);
