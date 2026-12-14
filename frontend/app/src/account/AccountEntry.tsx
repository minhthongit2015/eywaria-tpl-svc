import {
  AccountsRouterBridge,
  AccountSwitcherMenu,
} from '@eywaria-libs/ui-integrations/account-menu';
import { useLocation, useNavigate } from '@solidjs/router';
import type { JSX } from 'solid-js';

/**
 * The account affordance of the console's header, and the one place the router tells the account mount
 * where it is (`AccountsRouterBridge`, rendered inside the router): the account menu (the accounts,
 * Switch, Add account, Profile, Sign out, Sign out of all accounts). There is no Sign in link: the
 * console is behind its session gate, so whoever sees this header has an account.
 */
export function AccountEntry(): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <AccountsRouterBridge pathname={location.pathname} onNavigate={(href) => navigate(href)} />
      <AccountSwitcherMenu />
    </>
  );
}
