import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { nodeAppCoreAPI } from '@eywaria-tpl-svc/backend-core';
import {
  nodeAppEywarianAPI,
  nodeAppEywarianDef,
  nodeAppEywarianRuntimeSummary,
} from '@eywaria-tpl-svc/backend-eywarian';

describe('nodeAppEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(nodeAppEywarianDef.id).toBe(eywarianId(nodeAppEywarianRuntimeSummary.id));
    expect(nodeAppEywarianDef.info.name).toBeTruthy();
    expect(nodeAppEywarianDef.info.description).toBeTruthy();
  });

  it('should hand the server the same API object the definition carries', () => {
    expect(nodeAppEywarianDef.api).toBe(nodeAppEywarianAPI);
    expect(nodeAppEywarianAPI.core.ping()).toBe('pong');
  });

  it('should count a remotely triggered iteration on the same worker the CLI drives', async () => {
    const before = nodeAppCoreAPI.getStatus().iterations;

    await nodeAppEywarianAPI.core.runOnce();

    expect(nodeAppCoreAPI.getStatus().iterations).toBe(before + 1);
  });
});
