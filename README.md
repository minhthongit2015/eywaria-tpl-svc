# Service + Console Template

A **two-scope** Standard Eywarian: a long-running Node service and the browser
console that drives it, in one repository.

Use this start when the two halves need **their own `core`, their own `client`
and their own `eywarian`** — which is what makes them separate scopes rather
than two surfaces of one product. The service's `core` is a store and an engine
a browser must never bundle; the console's `core` is presentation-independent
view logic the service has no use for. Each connects on its own transport, and
each registers its own definition.

If instead your two halves would share one `core`, one `client` and one
`eywarian` and differ only in host — a browser build and a desktop shell, say —
this is the wrong template. Start from the single-scope one for that stack and
add a delivery package; `desktop/tauri-app` and `mobile/capacitor-app` both show
that shape.

## Layout

Each scope folder holds its package set directly. A scope folder **replaces**
`packages/`; it never nests with it, so there is no `backend/packages/` here and
no `packages/backend/` either. A package manifest is always exactly two levels
below the repository root.

```text
backend/
  runtime/    entry: process lifecycle and Eywaria registration
  core/       renderer-independent capabilities and the shared core API instance
  eywarian/   defineEywarian + the API the service publishes
  client/     transport, sign-in, definition registration
  test/       every test for the backend scope
frontend/
  app/        entry: routes, pages, and the application frame
  core/       console identity and presentation-independent logic
  eywarian/   defineEywarian + the API the console publishes
  client/     browser client host
  test/       every test for the frontend scope
```

One root owns the tooling for both scopes: one `package.json`, one
`tsconfig.base.json`, one `eslint.config.mjs`, one Prettier config, one
`.vscode` set. A scope is **not** a workspace — giving it its own manifest or
lockfile would let the same dependency resolve two ways depending on where
`pnpm install` ran.

## How the console reaches the service

```text
console (browser)                 Eywaria server                service (node)
      |                                  |  registerAndActivateDefinition
      |                                  |<-----------------------------|
      |  getAnyInstance('eywarian:...')  |   one scoped context holds   |
      |<---------------------------------|   the service's instance     |
      |  api.core.<capability>(...) -- LiteRPC -->                      |
```

The service signs in as itself and registers with the server; the console, signed
in with a person's account, asks for any ready instance of the service
(`resolveEywarianAPI`, which waits for one rather than refusing a service that is
restarting). The instance's `api()` is the server's view of the service's api, so
calling it travels console → server → service and returns the same way, carrying
the signed-in person as the verified caller (`currentCaller()` in the service).

The service card is the console's one surface that needs the server, so it is the one that
follows the session (`useSessionPhase`): a signed-out visitor gets a Sign in link there to the shared
sign-in page, which returns to the card, and while the Eywaria server cannot be reached it says so in
its place and comes back by itself — it never offers the sign-in for an unreachable server, and the
pages that run on the core API stay usable.
The service is resolved again every time the connection returns, because the proxy held before a
drop crossed the connection that dropped.

Three rules make that seam work, and each is load-bearing:

- **The console declares the service's id itself**, in
  `frontend/core/src/serviceIdentity.ts`. Reading `.id` off the service's
  definition object would pull its implementation into the browser bundle.
- **The console imports the service's API as a type only**, in
  `frontend/app/src/service/ServiceProvider.tsx`. The type is the contract; the
  implementation stays on the other side of the wire.
- **Nothing wraps the proxy.** `ServiceProvider` shares the _resolution_ and
  hands pages the canonical proxy. A forwarding facade would have to be edited
  for every new capability, and would drift the first time it was not.

The cost of declaring the id twice is drift, so `frontend/test` asserts the two
declarations agree — from the consumer's side, because a wrong id breaks the
console and not the service.

## Accounts

Several accounts can be signed in at once, through the shared account kit and nothing written here.
`AccountsRoot` (`frontend/app/src/account`) mounts `MultiAccountApp` around the console with `accountPages="signed-out"`:
the several-accounts provider, the session gate with the sign-in, and the account pages (register, forgot
and reset password, verify email, confirm email change, provider return) for a visitor with no session.
A switch remounts everything beneath the provider, so the service is resolved again as the account now
acting. The header's `AccountEntry` renders the router bridge (`AccountsRouterBridge`, which lets the mount
follow the router that lives inside `createAppComposite`) and the account menu (Profile, Sign out, Switch,
Add account, Sign out of all accounts); the profile and the other signed-in account pages are the
`/account/*` route (`AccountPagesRoute`), drawn inside the console's own frame. A deep link opened signed
out needs no redirect: the gate shows the sign-in at the same address and the console opens there once
signed in.

The console is `required` (no `account-access.json` entry): every page of it speaks to the service, so the
gate is right. An app that works with no server passes `sessionRequired={false}` instead and carries the
record, as the other templates do. The backend keeps no per-person data (its status is the worker's own);
data it keeps for a person is keyed by `currentCaller().principal.id`.

## Running it

Both halves need an Eywaria server to register with. Then:

```sh
cp .env.example .env    # fill in the service's credentials
pnpm dev                # the service: connects and registers
pnpm dev:console        # the console on http://localhost:4440
```

The console's dev port is `4440`, the first of this template's reserved block in
`ports.json` at the container root, with `strictPort` on. A composed template
takes a block of its own rather than inheriting one from a source template —
otherwise scaffolding this and `web/spa/dashboard` collides on 4210.

The service (`dev`) listens on nothing, so the block names it in `"portlessScripts": ["dev"]` beside the console's ports, which is what lists it in the devhub panel next to the console. A generated app copies the entry into its own block: without it, the console reports its service unreachable and the panel has nothing to start it with. This happened to business-partner on 2026-11-18 and 2026-11-19.

## Running as a service

`service install` registers the backend with the operating system, so it starts when the person logs in
and comes back after a crash, with no terminal open - a LaunchAgent on macOS, a systemd user unit on
Linux, a logon task on Windows (app-platform's `service` module):

```bash
pnpm build
node backend/runtime/dist/index.js service install       # registers it, starts it now (--no-start: at the next login)
node backend/runtime/dist/index.js service status        # exit 3 unless it runs; --json for a script
node backend/runtime/dist/index.js service stop          # ends it; it returns at the next login
node backend/runtime/dist/index.js service uninstall
```

- **It runs the build**, from the folder that holds its `.env`: a service keeps the arguments it was
  installed with, so `install` from source (`pnpm dev`) is refused.
- **A shutdown by signal is a clean exit**, which is not restarted; a crash is - so `service stop`
  and the system's own stop at logout are not undone by the supervisor.
- Its log is `~/.eywaria/<eywarian id>/logs/service.log`, beside the key the eywarian signs in with.
  `PATH` is the installing terminal's. On Linux it runs while the person is logged in; `loginctl
enable-linger` keeps it across logouts.

## Checks

```sh
pnpm typecheck    # every package in both scopes
pnpm lint
pnpm format:check
pnpm test         # every suite: backend/test and frontend/test, through vitest.config.mjs
pnpm build
```

## Registering with Eywaria

An Eywaria server admits only programs someone registered, and its backend is a **standalone**
eywarian: it runs on its own and signs in as itself, with an API key of its own. Its eywarian id is
the id its definition declares (`eywarian:<id>`), chosen once and never reused.

It is declared in `eywaria.registration.json` at this project's root — set `eywarianId` to its
definition's id when you rename it. A key is never copied by hand:

- **Locally**, the development Eywaria server applies every manifest of the container on start;
  after a database reset, a main-store switch, or a new manifest, run
  `devhub run @eywaria/registry-cli eywaria-registry -- apply`. Its key is written to
  `~/.eywaria/<id>/keys/<server>.json` (one per server and main store), where
  `signInEywarianWithApiKey` (`@eywaria/eywaria-client/node`) finds it for the server it dials.
- **Anywhere else**, run `eywaria-registry apply --endpoint <wss url> --keys-out <dir>` signed in with
  your own key, and give the process the key written to `<dir>/<id>.json` as `EYWARIA_API_KEY` with
  `EYWARIA_TENANT_ID` and `EYWARIA_SECURITY_DOMAIN_ID` — or register it on the console's Eywarians
  page.

Unregistered, it is refused at sign-in with `EYWARIAN_NOT_REGISTERED`; it never signs in as a
person or with the server's shared development key.

Its console is an **app** eywarian with an id of its own, registered the same way with `"mode": "app"` and the console dev server's origins; it signs in with a person's account.

**Who can register: `"users": "owner-reach"`.** The manifest entry admits only the accounts its owner can reach: a person who registers on their own is refused at sign-in, and the sign-in and register pages ask the server whether registration is open for this app's `clientId`, so they show no Register link and the register form says it is closed. That is the right start for an app still being built, and nobody can sign up to it by accident. To let anyone create an account, set `"users": "any"` on the entry and run the `apply` above; the Register link, the form and the social "create account" buttons then appear with no change to the code.

## Users, permissions and data from Eywaria

Eywaria is the service's user system; the service writes none of it. The backend declares who may
do what in an access manifest on its definition (`defineAccessManifest`, `access:`) — protected
operations are refused by the server before they reach it — reads who called with
`currentCaller()` and `caller.can(...)` instead of keeping a user table, and asks its one store for tables,
`(await eywaria.store()).table(name, spec)`, a person's own data in their store,
`eywaria.store({ for: currentCaller() })`, kept in its custody. The console hides what a person may not do with `useEywarianAccess('<backend id>')`
(`@eywaria/eywaria-client-solidjs`), a convenience the server enforces anyway. Users are managed on
the Eywaria console at `/eywarians/eywarian:<backend id>/users`; build an access page of its own only
when that is not enough. The guide, with worked examples:
`eywaria/technical-docs/best-practices/eywarian-authoring.md` in the Pandora container.
