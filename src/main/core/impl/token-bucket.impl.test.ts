import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TokenBucketImpl } from './token-bucket.impl';

describe('TokenBucketImpl', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('does not throttle when the limit is 0 (unlimited)', async () => {
    const bucket = new TokenBucketImpl(0);
    await expect(bucket.consume(10_000_000)).resolves.toBeUndefined();
  });

  it('lets a burst up to the limit through immediately', async () => {
    const bucket = new TokenBucketImpl(1000);
    let done = false;
    bucket.consume(1000).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true);
  });

  it('waits in proportion to the overdraft', async () => {
    const bucket = new TokenBucketImpl(1000); // 1000 bytes/s
    await bucket.consume(1000);               // bucket now empty

    let done = false;
    bucket.consume(500).then(() => (done = true)); // needs 0.5 s of refill
    await vi.advanceTimersByTimeAsync(400);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(150);
    expect(done).toBe(true);
  });

  it('refills over time', async () => {
    const bucket = new TokenBucketImpl(1000);
    await bucket.consume(1000);
    await vi.advanceTimersByTimeAsync(1000); // a full second refills the bucket

    let done = false;
    bucket.consume(1000).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true);
  });
});
