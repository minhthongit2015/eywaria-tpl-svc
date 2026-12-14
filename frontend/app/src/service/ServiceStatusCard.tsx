import { Match, Show, Switch, createResource, type Component } from 'solid-js';
import { formatDuration } from '@eywaria-libs/time-utils';
import { Alert, Button, Card, CardContent, Stack, Typography } from '@eywaria-libs/ui-library';
import { SectionHeader } from '@eywaria-libs/ui-prebuilt/patterns';
import { SessionPhase } from '@eywaria/eywaria-client-solidjs';
import { useService } from './ServiceProvider.jsx';

/**
 * The service's own status, read across the scope seam.
 *
 * This is the whole point of the two-scope shape in one component: the console
 * holds no copy of the service's state and no wrapper around its contract. It
 * calls `service().core.getStatus()` — the canonical proxy, the canonical
 * method — and renders what comes back.
 *
 * The read is gated on the proxy being resolved. Without the gate the first
 * request fires before the console knows where the service is and comes back
 * empty, which reads on screen as a service with no work rather than one that
 * has not been reached yet.
 *
 * It is also the one surface of this console that needs the server, so it is the one that says
 * what a lost connection costs — in its place, without locking the pages that run on the core
 * API. An unreachable server is never answered with the sign-in: the session may well be valid,
 * and the client re-reads it by itself when the connection returns. A signed-out visitor never gets
 * this far: the account mount's session gate shows the sign-in in place of the console.
 */
export const ServiceStatusCard: Component = () => {
  const { phase, connectionLost, service, retry, reconnect } = useService();

  // `service.error ? undefined : service()`, not a bare call: Solid throws when
  // a resource is read by call syntax in its error state, and a source function
  // that throws takes every reader out through the nearest boundary instead of
  // leaving the alert below to render.
  const [status] = createResource(
    () => (service.error ? undefined : service()),
    (proxy) => proxy.core.getStatus(),
  );

  return (
    <Card>
      <CardContent>
        <SectionHeader title="Service status" subtitle="Read live from the backend scope" />
        <Switch>
          <Match when={phase() === SessionPhase.CHECKING}>
            <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
              Checking your Eywaria session…
            </Typography>
          </Match>
          <Match when={phase() === SessionPhase.UNREACHABLE || connectionLost()}>
            <Stack spacing={1.5} sx={{ mt: 1 }}>
              <Alert severity="warning" liveRegion>
                Can't reach the Eywaria server. This card comes back by itself when it answers; the
                rest of the console keeps working.
              </Alert>
              <Button variant="outlined" onClick={reconnect} sx={{ alignSelf: 'flex-start' }}>
                Try now
              </Button>
            </Stack>
          </Match>
          <Match when={phase() === SessionPhase.SIGNED_IN}>
            <Show
              when={!service.error}
              fallback={
                <Stack spacing={1.5} sx={{ mt: 1 }}>
                  <Alert severity="warning">
                    The service is not reachable. It registers with the same Eywaria server this
                    console signs in to — start it with <code>pnpm dev</code>.
                  </Alert>
                  <Button variant="outlined" onClick={retry} sx={{ alignSelf: 'flex-start' }}>
                    Try again
                  </Button>
                </Stack>
              }
            >
              <Show
                when={status()}
                fallback={
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Resolving the service…
                  </Typography>
                }
              >
                {(snapshot) => (
                  <Stack spacing={0.5} sx={{ mt: 1 }}>
                    <Typography variant="body2">State: {snapshot().status}</Typography>
                    <Typography variant="body2">Iterations: {snapshot().iterations}</Typography>
                    {/*
                      Through the shared formatter rather than as raw seconds: a
                      service up for a day read "86400s". Coarse on purpose — two
                      whole units, never seconds — which is the precision an uptime
                      is read at.
                    */}
                    <Typography variant="body2">
                      Uptime: {formatDuration(snapshot().uptimeSeconds * 1000)}
                    </Typography>
                  </Stack>
                )}
              </Show>
            </Show>
          </Match>
        </Switch>
      </CardContent>
    </Card>
  );
};
