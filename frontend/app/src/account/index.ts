/**
 * The account surface of this console: several accounts at once (`AccountsRoot`, the shared
 * `MultiAccountApp` behind its session gate) and the header's account entry (`AccountEntry`: the router
 * bridge and the account menu). The account pages are the shared `AccountPagesRoute`, mounted as the
 * `/account/*` route in `app.tsx`. All of it is the shared kit - `@eywaria/eywaria-client-solidjs` and
 * `@eywaria-libs/ui-integrations` - wired to this console's id and tenant; none of it is a flow of its
 * own.
 */
export { AccountEntry } from './AccountEntry.js';
export { AccountsRoot } from './AccountsRoot.js';
