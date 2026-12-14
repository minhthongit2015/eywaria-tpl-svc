import { describe, expect, it } from 'vitest';
import {
  SpaCoreService,
  defaultAppSummary,
  integrations,
  releaseChecklist,
  workspaceMetrics,
  workstreams,
} from '@eywaria-tpl-svc/frontend-core';

describe('SpaCoreService.getWorkspaceSnapshot', () => {
  it('should report the app identity and the size of every catalogue it owns', () => {
    const service = new SpaCoreService('2026-01-01T00:00:00.000Z');

    expect(service.getWorkspaceSnapshot()).toEqual({
      appName: defaultAppSummary.name,
      metrics: workspaceMetrics.length,
      workstreams: workstreams.length,
      integrations: integrations.length,
      readinessItems: releaseChecklist.length,
      bootedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('should keep the boot time it was constructed with across repeated reads', () => {
    const service = new SpaCoreService('2026-01-01T00:00:00.000Z');

    expect(service.getWorkspaceSnapshot().bootedAt).toBe(service.getWorkspaceSnapshot().bootedAt);
  });
});
