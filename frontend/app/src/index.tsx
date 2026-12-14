import { render } from 'solid-js/web';
import { spaCoreAPI } from '@eywaria-tpl-svc/frontend-core';
import { spaEywarianDef } from '@eywaria-tpl-svc/frontend-eywarian';
import { AccountsRoot } from './account/index.js';
import { SpaApp } from './app.jsx';
import { ServiceProvider } from './service/ServiceProvider.jsx';

const root = document.getElementById('app');
if (!root) throw new Error('Root element #app not found');

document.title = spaCoreAPI.getAppSummary().name;
root.dataset.eywarianId = spaEywarianDef.id;

/**
 * Registering with Eywaria is what makes this console addressable by the server,
 * and the same client is what lets it reach the service scope.
 *
 * `AccountsRoot` keeps one client per signed-in account of this browser, registers
 * this console's definition into each, and provides the active one. Nothing below
 * is awaited before the first paint: a reader who cannot reach the server should
 * still get the app.
 *
 * `ServiceProvider` sits inside it because it resolves the service through the
 * active account's client, and a switch of account remounts everything beneath
 * `AccountsRoot`, so the service is resolved again as the account now acting.
 * Its resolution can legitimately fail - the service may not be running - and each
 * page renders that as the resource's error rather than as a service with no data.
 */
render(
  () => (
    <AccountsRoot>
      <ServiceProvider>
        <SpaApp />
      </ServiceProvider>
    </AccountsRoot>
  ),
  root,
);
