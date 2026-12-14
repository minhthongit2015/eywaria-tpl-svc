export { SERVICE_EYWARIAN_ID, CONSOLE_EYWARIAN_ID } from './serviceIdentity.js';

export { appSummarySchema, defaultAppSummary, type AppSummary } from './summary.js';

export {
  activitySchema,
  checklistItemSchema,
  integrationSchema,
  integrations,
  metricSchema,
  recentActivities,
  releaseChecklist,
  statusSchema,
  workstreamSchema,
  workstreams,
  workspaceMetrics,
  type Activity,
  type ChecklistItem,
  type Integration,
  type Metric,
  type Status,
  type Workstream,
} from './workspace.js';

export type { SpaCoreAPI, SpaWorkspaceSnapshot } from './SpaCoreAPI.js';
export { SpaCoreService, spaCoreAPI } from './SpaCoreService.js';
