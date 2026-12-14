import { z } from 'zod';

export const statusSchema = z.enum(['healthy', 'attention', 'blocked']);
export type Status = z.infer<typeof statusSchema>;

export const metricSchema = z.object({
  label: z.string().min(1),
  value: z.string().min(1),
  trend: z.string().min(1),
  status: statusSchema,
});

export const workstreamSchema = z.object({
  name: z.string().min(1),
  owner: z.string().min(1),
  description: z.string().min(1),
  progress: z.number().min(0).max(100),
  status: statusSchema,
  nextStep: z.string().min(1),
});

export const activitySchema = z.object({
  time: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  status: statusSchema,
});

export const integrationSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  connected: z.boolean(),
  owner: z.string().min(1),
});

export const checklistItemSchema = z.object({
  label: z.string().min(1),
  detail: z.string().min(1),
  completed: z.boolean(),
});

export type Metric = z.infer<typeof metricSchema>;
export type Workstream = z.infer<typeof workstreamSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type Integration = z.infer<typeof integrationSchema>;
export type ChecklistItem = z.infer<typeof checklistItemSchema>;

export const workspaceMetrics: Metric[] = z.array(metricSchema).parse([
  { label: 'Activation rate', value: '64%', trend: '+8% over baseline', status: 'healthy' },
  {
    label: 'Expansion pipeline',
    value: '$428k',
    trend: '3 accounts need review',
    status: 'attention',
  },
  { label: 'Data freshness', value: '11m', trend: 'All critical feeds current', status: 'healthy' },
  { label: 'Broken segments', value: '2', trend: 'Backfill queued', status: 'blocked' },
]);

export const workstreams: Workstream[] = z.array(workstreamSchema).parse([
  {
    name: 'Acquisition funnel',
    owner: 'Growth',
    description: 'Landing, signup, onboarding, and activation conversion reporting.',
    progress: 78,
    status: 'healthy',
    nextStep: 'Promote weekly funnel readout to leadership.',
  },
  {
    name: 'Expansion insights',
    owner: 'Revenue',
    description: 'Account-level usage, plan fit, and upsell timing recommendations.',
    progress: 61,
    status: 'attention',
    nextStep: 'Confirm segment ownership before enabling alerts.',
  },
  {
    name: 'Data quality guardrails',
    owner: 'Analytics Engineering',
    description: 'Freshness checks, missing dimension alerts, and backfill operations.',
    progress: 44,
    status: 'blocked',
    nextStep: 'Resolve source contract for account-level identity joins.',
  },
]);

export const recentActivities: Activity[] = z.array(activitySchema).parse([
  {
    time: '09:10',
    title: 'Activation cohort refreshed',
    detail: 'New user cohorts and completion milestones are ready for analysis.',
    status: 'healthy',
  },
  {
    time: '10:35',
    title: 'Revenue segment exported',
    detail: 'Expansion candidates were sent to the account planning workspace.',
    status: 'healthy',
  },
  {
    time: '13:20',
    title: 'Segment ownership pending',
    detail: 'Two dashboards need a named business owner before alerting goes live.',
    status: 'attention',
  },
  {
    time: '15:45',
    title: 'Identity join failed',
    detail: 'Account-level event stitching is disabled until the source mapping is fixed.',
    status: 'blocked',
  },
]);

export const integrations: Integration[] = z.array(integrationSchema).parse([
  {
    name: 'Warehouse API',
    description: 'Curated model endpoint for dashboard metrics.',
    connected: true,
    owner: 'Platform',
  },
  {
    name: 'Event stream',
    description: 'Product usage events, funnel steps, and campaign attribution.',
    connected: true,
    owner: 'Growth',
  },
  {
    name: 'CRM enrichment',
    description: 'Account tiers, renewal dates, and owner assignments.',
    connected: false,
    owner: 'Revenue',
  },
  {
    name: 'Report scheduler',
    description: 'Recurring executive digest and anomaly summaries.',
    connected: true,
    owner: 'Engineering',
  },
]);

export const releaseChecklist: ChecklistItem[] = z.array(checklistItemSchema).parse([
  {
    label: 'Dashboard smoke tests',
    detail: 'Home, Dashboard, Projects, Settings, and About render with analytics content.',
    completed: true,
  },
  {
    label: 'Metric contract boundaries',
    detail: 'UI, app wrapper, and UI-free analytics schemas stay in separate packages.',
    completed: true,
  },
  {
    label: 'Warehouse contract',
    detail: 'Confirm freshness, identity, and segment contracts before wiring live data.',
    completed: false,
  },
  {
    label: 'Report access review',
    detail: 'Validate dashboard permissions before launch.',
    completed: false,
  },
]);
