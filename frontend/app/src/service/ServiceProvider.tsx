import {
  createContext,
  createMemo,
  createResource,
  useContext,
  type Accessor,
  type JSX,
  type Resource,
} from 'solid-js';
import {
  SessionPhase,
  resolveEywarianAPI,
  useEywariaClientSolidJS,
  useSessionPhase,
  type RemoteEywarianAPI,
} from '@eywaria/eywaria-client-solidjs';
import { SERVICE_EYWARIAN_ENTITY_ID } from '@eywaria-tpl-svc/frontend-eywarian';
// Type-only, and it must stay that way: a value import from the backend scope
// pulls its store and its engine into this bundle. The API type is the
// contract; the implementation stays on the other side of the wire.
import type { NodeAppEywarianAPI } from '@eywaria-tpl-svc/backend-eywarian';

/** The service as this console holds it: the LiteRPC proxy, unwrapped by nothing. */
export type ServiceBackend = RemoteEywarianAPI<NodeAppEywarianAPI>;

export interface ServiceController {
  /** Where the console stands on the session question the service is reached through. */
  readonly phase: Accessor<SessionPhase>;
  /** The connection to the Eywaria server dropped and the client is retrying by itself. */
  readonly connectionLost: Accessor<boolean>;
  /** The resolved proxy, or the reason it is not available yet. Asked only once signed in. */
  readonly service: Resource<ServiceBackend>;
  /** Re-resolves after the service process has been (re)started. */
  retry(): void;
  /** Reconnects to the Eywaria server now rather than at the client's next attempt. */
  reconnect(): void;
}

const ServiceContext = createContext<ServiceController>();

/**
 * Resolves the service once for the whole console, and again whenever the connection it was
 * resolved over comes back.
 *
 * What is shared here is the *resolution*, not a wrapper. Pages receive the
 * canonical proxy and call it directly, so a capability added to the service's
 * API is reachable the moment its type says so. A forwarding facade would have
 * to be edited to expose each new capability, and would drift the first time it
 * was not — which is why this file has no methods of its own.
 *
 * The service is reached through the authenticated Eywaria service, so it is asked for only once
 * the server has confirmed a session, and asked again on every return of the connection: the
 * proxy held before a drop crossed the connection that dropped. A lost connection is not a
 * sign-out — the session phase stays signed in through it, and the client re-reads the session on
 * reconnect by itself.
 *
 * Resolution can legitimately fail: the service may not be running. That is
 * surfaced as the resource's error for each page to render, rather than smoothed
 * into an empty result that looks like a service with no data.
 */
export function ServiceProvider(props: { readonly children: JSX.Element }): JSX.Element {
  const client = useEywariaClientSolidJS();
  const phase = useSessionPhase();
  const ready = () => phase() === SessionPhase.SIGNED_IN && client.isConnected();
  // One more each time the console becomes able to ask: a new value is what makes the resource
  // ask again, and a reconnect while signed in has to.
  const attempt = createMemo((previous: number) => (ready() ? previous + 1 : previous), 0);
  const [service, { refetch }] = createResource(
    () => (ready() ? attempt() : false),
    () =>
      resolveEywarianAPI<NodeAppEywarianAPI>(
        client.getAuthenticatedServices(),
        SERVICE_EYWARIAN_ENTITY_ID,
      ),
  );

  const controller: ServiceController = {
    phase,
    connectionLost: client.connectionLost,
    service,
    retry: () => {
      void refetch();
    },
    reconnect: () => {
      void client.checkSession();
    },
  };

  return <ServiceContext.Provider value={controller}>{props.children}</ServiceContext.Provider>;
}

export function useService(): ServiceController {
  const controller = useContext(ServiceContext);
  if (!controller) throw new Error('ServiceProvider is missing');
  return controller;
}
