import { MultiAccountApp } from '@eywaria-libs/ui-integrations/account-menu';
import { loadBrowserClientHost } from '@eywaria-tpl-svc/frontend-client';
import { spaEywarianDef } from '@eywaria-tpl-svc/frontend-eywarian';
import { createResource, Show, type JSX } from 'solid-js';
import { LOCAL_TENANT } from './LOCAL_TENANT.js';

/**
 * Several accounts at once, for the whole console: one client per signed-in account of this browser
 * (switch, add another, sign out one or all, remembered across reloads and tabs), each with this
 * console's definition registered. The storage namespace is the console's own id, because local storage
 * is shared by every page of an origin.
 *
 * Every page of the console reaches the server, so a person must have a session: the mount's gate shows
 * the sign-in (or, at the address of an account page, that page) to a visitor with none, and nothing
 * below is mounted before there is one - which is why `ServiceProvider`, inside, asks only once signed
 * in. `accountPages="signed-out"` leaves the signed-in account pages (profile, confirm email change) to
 * the `/account/*` route (`AccountPagesRoute`), drawn inside the console's own frame. The router sits
 * inside `createAppComposite`, so no `pathname` or `onNavigate` is passed: `AccountEntry` tells the mount
 * where the router is. A deep link opened signed out needs no return-to: the gate shows the sign-in at
 * the same address and the console opens there once signed in.
 *
 * The host comes from `loadBrowserClientHost`, a function awaited here before the provider renders (a SolidJS
 * provider cannot await): the children appear once the host is ready, as they did when the module awaited it.
 */
export function AccountsRoot(props: { readonly children: JSX.Element }): JSX.Element {
  const [host] = createResource(loadBrowserClientHost);
  return (
    <Show when={host()}>
      {(resolved) => (
        <MultiAccountApp
          host={resolved()}
          definition={spaEywarianDef}
          clientId={spaEywarianDef.id}
          tenant={LOCAL_TENANT}
          accountPages="signed-out"
          checkingLabel="Checking your session..."
        >
          {props.children}
        </MultiAccountApp>
      )}
    </Show>
  );
}
