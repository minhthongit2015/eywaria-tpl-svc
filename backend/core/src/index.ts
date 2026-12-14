/**
 * Public entry point for `@eywaria-tpl-svc/backend-core`.
 *
 * Re-exports the worker's unit-of-work function, its loop scheduler, and their supporting
 * types so runtime adapters (see `@eywaria-tpl-svc/backend-runtime`) never need to reach into
 * `worker.ts` directly.
 */

export { runIteration, startLoop } from './worker.js';
export type { WorkerDependencies, IterationResult, WorkerOptions, LoopHandle } from './worker.js';

export type { NodeAppCoreAPI, NodeAppStatusSnapshot } from './NodeAppCoreAPI.js';
export { NodeAppCoreService, nodeAppCoreAPI } from './NodeAppCoreService.js';
