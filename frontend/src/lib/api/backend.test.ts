import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeBackendGetRetryDelayMs,
  shouldRetryBackendGet,
} from './backend.ts';

describe('backend api client retry policy', () => {
  it('retries GET on 429 and 503 only', () => {
    assert.equal(shouldRetryBackendGet(429, 0), true);
    assert.equal(shouldRetryBackendGet(503, 0), true);
    assert.equal(shouldRetryBackendGet(401, 0), false);
    assert.equal(shouldRetryBackendGet(403, 0), false);
    assert.equal(shouldRetryBackendGet(404, 0), false);
    assert.equal(shouldRetryBackendGet(500, 0), false);
  });

  it('stops retrying after the final attempt', () => {
    assert.equal(shouldRetryBackendGet(429, 0, 4), true);
    assert.equal(shouldRetryBackendGet(429, 2, 4), true);
    assert.equal(shouldRetryBackendGet(429, 3, 4), false);
  });

  it('uses Retry-After when present', () => {
    assert.equal(computeBackendGetRetryDelayMs(0, '2'), 2000);
    assert.equal(computeBackendGetRetryDelayMs(2, '10'), 5000);
  });

  it('uses exponential backoff when Retry-After is absent', () => {
    assert.equal(computeBackendGetRetryDelayMs(0, null), 250);
    assert.equal(computeBackendGetRetryDelayMs(1, null), 500);
    assert.equal(computeBackendGetRetryDelayMs(2, null), 1000);
  });
});
