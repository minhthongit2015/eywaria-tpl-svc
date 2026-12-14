import type { AppLifecycle } from '@eywaria-libs/eywarian-vite/dev-mode';
import {
  bootstrapEywariaClient,
  type StandaloneEywarianConnection,
} from '@eywaria-tpl-svc/backend-client';
import { nodeAppCoreAPI } from '@eywaria-tpl-svc/backend-core';
import { nodeAppEywarianDef } from '@eywaria-tpl-svc/backend-eywarian';

/** The backend as something that can be started and stopped: the loop, then the registration. */
export class EywariaTplSvcBackend implements AppLifecycle {
  private client: Promise<StandaloneEywarianConnection | undefined> | undefined;
  /**
   * Cancels the connection being opened: aborted by `stop`, it ends a first connect still waiting
   * for a server that is not up, which would otherwise keep the process alive for as long
   * as the server stays down.
   */
  private opening: AbortController | undefined;

  constructor(private readonly intervalMs: number) {}

  async start(): Promise<void> {
    console.log(`[node-app] starting worker loop (intervalMs=${this.intervalMs})`);
    nodeAppCoreAPI.startLoop({ intervalMs: this.intervalMs });

    /**
     * Registering with Eywaria is what makes this worker addressable by the
     * platform. Its failure is logged rather than fatal: a worker that cannot
     * reach Eywaria must still do its work.
     */
    const opening = new AbortController();
    this.opening = opening;
    this.client = bootstrapEywariaClient(nodeAppEywarianDef, { signal: opening.signal }).catch(
      (error: unknown) => {
        // Ended by `stop` - nothing went wrong, so there is nothing to report.
        if (opening.signal.aborted) return undefined;
        console.warn('[node-app] running without an Eywaria connection', error);
        return undefined;
      },
    );
  }

  async stop(): Promise<void> {
    nodeAppCoreAPI.stopLoop();
    this.opening?.abort(new Error('the service console backend is stopping'));
    this.opening = undefined;
    const client = await this.client;
    this.client = undefined;
    await client?.dispose();
  }
}
