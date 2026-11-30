import { Schema } from 'effect';
import { HttpApiEndpoint, HttpApiGroup } from 'effect/http-api';

export const AppConfig = Schema.Struct({
  emailLogin: Schema.Boolean,
});

export class AppConfigApi extends HttpApiGroup.make('appConfig').add(
  HttpApiEndpoint.get('get', '/api/app-config', { success: AppConfig }),
) {}
