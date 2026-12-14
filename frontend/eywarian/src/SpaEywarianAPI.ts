import { materializeAPI } from '@eywaria/eywaria-core/communication/api';
import { spaCoreAPI, type SpaCoreAPI } from '@eywaria-tpl-svc/frontend-core';

/**
 * The contract this app exposes to the Eywaria ecosystem through `eywarian.api`.
 *
 * Core-owned capabilities live on the short `core` branch and are the *same*
 * instance the UI calls — the proxy wraps it rather than reimplementing it, so
 * the server can never observe behaviour the app does not have.
 */
export interface SpaEywarianAPI {
  core: SpaCoreAPI;
}

/*
  materializeAPI, not APIProxy.wrap: this definition is registered across LiteRPC, whose walk reads
  a value's own enumerable properties only. A class instance keeps
  its methods on a prototype, so `APIProxy.wrap` publishes an api that arrives empty — it registers,
  resolves, and offers nothing, with nothing reporting it. See `eywaria/technical-docs/architecture/
  live-objects-over-literpc.md`.
*/
export const spaEywarianAPI = materializeAPI<SpaEywarianAPI>({
  core: spaCoreAPI,
});
