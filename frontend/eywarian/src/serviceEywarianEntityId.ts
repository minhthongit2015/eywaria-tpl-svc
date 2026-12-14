import { eywarianId } from '@eywaria/eywarian-core';
import { SERVICE_EYWARIAN_ID } from '@eywaria-tpl-svc/frontend-core';

/**
 * The id the server holds the service under, which is what the console resolves.
 *
 * Built with `eywarianId` rather than taken bare. `defineEywarian` registers the
 * service as `eywarian:<name>`, while `SERVICE_EYWARIAN_ID` is the bare name that
 * goes into `defineEywarian`. Resolving the bare name returns no definition, so
 * every page waits on a lookup that cannot succeed. Lives in this package because
 * it is the console's Eywarian that addresses its peer, and the one that already
 * depends on the Eywarian contract the prefix comes from.
 */
export const SERVICE_EYWARIAN_ENTITY_ID = eywarianId(SERVICE_EYWARIAN_ID);
