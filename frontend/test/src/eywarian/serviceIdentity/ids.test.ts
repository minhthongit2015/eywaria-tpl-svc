import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { CONSOLE_EYWARIAN_ID, SERVICE_EYWARIAN_ID } from '@eywaria-tpl-svc/frontend-core';
import { spaEywarianDef, SERVICE_EYWARIAN_ENTITY_ID } from '@eywaria-tpl-svc/frontend-eywarian';
import {
  nodeAppEywarianDef,
  nodeAppEywarianRuntimeSummary,
} from '@eywaria-tpl-svc/backend-eywarian';

/**
 * The seam between the two scopes, asserted from the side that would break.
 *
 * The console declares the service's name itself so its bundle depends on the
 * backend scope for types only. That independence has a cost: two declarations
 * of one string, free to drift. This is the test that stops them, and it lives
 * in the frontend scope because a wrong id breaks the console, not the service.
 *
 * Comparing the two bare names is not enough: the server holds the service as
 * `eywarian:<name>`, so the assertion that matters is that what the console
 * resolves equals what the service definition registers under.
 */
describe('service and console identities', () => {
  it('declares the same bare name the service defines itself with', () => {
    expect(SERVICE_EYWARIAN_ID).toBe(nodeAppEywarianRuntimeSummary.id);
  });

  it('resolves the service by the exact id the server holds it under', () => {
    expect(SERVICE_EYWARIAN_ENTITY_ID).toBe(nodeAppEywarianDef.id);
  });

  it('registers an identity of its own, distinct from the service', () => {
    expect(spaEywarianDef.id).toBe(eywarianId(CONSOLE_EYWARIAN_ID));
    expect(spaEywarianDef.id).not.toBe(nodeAppEywarianDef.id);
  });
});
