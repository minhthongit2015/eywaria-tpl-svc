import { describe, expect, it } from 'vitest';
import { eywarianId } from '@eywaria/eywarian-core';
import { spaCoreAPI } from '@eywaria-tpl-svc/frontend-core';
import {
  spaEywarianAPI,
  spaEywarianDef,
  spaEywarianRuntimeSummary,
} from '@eywaria-tpl-svc/frontend-eywarian';

describe('spaEywarian definition', () => {
  it('should declare a stable id and a described identity', () => {
    expect(spaEywarianDef.id).toBe(eywarianId(spaEywarianRuntimeSummary.id));
    expect(spaEywarianDef.info.name).toBeTruthy();
    expect(spaEywarianDef.info.description).toBeTruthy();
  });

  it('should expose core capabilities through the API the server is handed', () => {
    expect(spaEywarianDef.api).toBe(spaEywarianAPI);
    expect(spaEywarianAPI.core.ping()).toBe('pong');
  });

  it('should serve the server the same snapshot the UI reads, not a copy', () => {
    expect(spaEywarianAPI.core.getWorkspaceSnapshot()).toEqual(spaCoreAPI.getWorkspaceSnapshot());
  });
});
