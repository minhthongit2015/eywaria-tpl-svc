import { z } from 'zod';

export const appSummarySchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  primaryAction: z.string().min(1),
  secondaryAction: z.string().min(1),
});

export type AppSummary = z.infer<typeof appSummarySchema>;

/**
 * How the app describes itself.
 *
 * Navigation is deliberately not here: the entry package's route table is the
 * single source of both the routes and the navigation derived from them, so a
 * second list in this package could only ever drift out of sync with it.
 */
export const defaultAppSummary: AppSummary = appSummarySchema.parse({
  name: 'Eywaria Analytics Dashboard',
  description:
    'A production-shaped analytics SPA with executive metrics, funnel monitoring, and operational reporting.',
  primaryAction: 'Inspect funnels',
  secondaryAction: 'Export brief',
});
