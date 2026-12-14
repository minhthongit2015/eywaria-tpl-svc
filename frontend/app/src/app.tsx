import {
  BiRegularBarChartAlt2,
  BiRegularCog,
  BiRegularFolder,
  BiRegularHome,
  BiRegularInfoCircle,
} from '@eywaria-libs/icons/bi';
import { createAppComposite } from '@eywaria-libs/ui-prebuilt/infrastructure';
import { spaCoreAPI } from '@eywaria-tpl-svc/frontend-core';
import { AccountEntry } from './account/index.js';

/**
 * The whole application frame — bootstrap, providers, router, theme shell, and
 * the responsive app chrome — comes from this one call.
 *
 * The template supplies only what is genuinely product-specific: the route
 * table, the navigation wording, and the pages. Rebuilding the frame locally is
 * a contract violation, not a style choice: the shared frame is where
 * responsiveness, the appearance switch, the settings surface, keyboard
 * reachability, and the catch-all route are already solved.
 */
export const SpaApp = createAppComposite({
  // The one line that makes this variant a distinct starting point: the same
  // route table under the desktop-oriented dashboard shell, which is the right
  // frame for a console read on a wide screen all day.
  layout: 'dashboard',
  title: spaCoreAPI.getAppSummary().name,
  brandSubtitle: 'SolidJS analytics dashboard template',
  routes: [
    { path: '/', label: 'Home', icon: BiRegularHome, component: () => import('./pages/HomePage') },
    {
      path: '/dashboard',
      label: 'Dashboard',
      section: 'Insight',
      icon: BiRegularBarChartAlt2,
      component: () => import('./pages/DashboardPage'),
    },
    {
      path: '/projects',
      label: 'Projects',
      section: 'Insight',
      icon: BiRegularFolder,
      component: () => import('./pages/ProjectsPage'),
    },
    {
      path: '/settings',
      label: 'Settings',
      section: 'Administration',
      icon: BiRegularCog,
      component: () => import('./pages/SettingsPage'),
    },
    {
      path: '/about',
      label: 'About',
      section: 'Administration',
      icon: BiRegularInfoCircle,
      component: () => import('./pages/AboutPage'),
    },
    // The shared account pages (sign-in, register, forgot and reset password, verify email, confirm email
    // change, profile, provider return): no label, so they are routes and not destinations.
    {
      path: '/account/*',
      component: () =>
        import('@eywaria-libs/ui-integrations/account-menu').then((kit) => ({
          default: kit.AccountPagesRoute,
        })),
    },
  ],
  // The account entry is the app bar's `userMenu`, which the dashboard layout keeps at every width (its `actions` slot
  // is hidden below `sm`, and a phone must reach sign out and switch account). A getter, because it is read when the
  // shell renders - inside the accounts provider and the router - and an element written here would be created at
  // import, before either exists.
  get userMenu() {
    return <AccountEntry />;
  },
  bottomNavigationIds: ['/', '/dashboard', '/projects', '/settings'],
  notFound: () => import('./pages/NotFoundPage'),
});
