import { appConfig } from '../app.config';

export const testProviders = [...(appConfig.providers ?? [])];
