import { BunCrypto } from '@effect/platform-bun';
import { Effect } from 'effect';
import { SecureRandom } from 'effect/crypto';

export const randomId = Effect.gen(function* () {
  const random = yield* SecureRandom.SecureRandom;
  return yield* random.uuidV4();
}).pipe(Effect.provide(BunCrypto.layer));
