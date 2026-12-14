/**
 * Who this console is, and which service it drives.
 *
 * Both ids are declared *here*, in the frontend scope, rather than imported
 * from the backend scope's eywarian package. That is the whole shape of the
 * seam between two scopes: they may share an id, a typed API contract and a
 * task, and nothing else. Importing the service's definition object to read
 * `.id` off it would pull the service's implementation — its store, its
 * engine — into a browser bundle that never runs any of it, and would make the
 * console fail `independence`.
 *
 * The cost of declaring the id twice is that the two copies can drift, so the
 * frontend test package asserts they are equal against the service's own
 * constant. That assertion lives with the consumer that would break, not with
 * the producer that would not.
 */

/**
 * The bare name of the service this console resolves through the Eywaria server.
 *
 * Bare, not the id the server holds it under: `defineEywarian` registers an
 * Eywarian as `eywarian:<name>`, and resolving the bare name finds no
 * definition. The console resolves `SERVICE_EYWARIAN_ENTITY_ID` from
 * `@eywaria-tpl-svc/frontend-eywarian`, which is this name through
 * `eywarianId`.
 */
export const SERVICE_EYWARIAN_ID = 'eywaria-tpl-svc-backend';

/** This console's own registered identity. */
export const CONSOLE_EYWARIAN_ID = 'eywaria-tpl-svc-console';
