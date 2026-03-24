import { TokenBucket } from '../facade/token-bucket.facade';

export class TokenBucketImpl implements TokenBucket {
  private tokens: number;
  private lastCheck: number;

  constructor(private limit: number) {
    this.tokens = limit;
    this.lastCheck = Date.now();
  }

  setLimit(limit: number) {
    this.limit = limit;
    this.tokens = limit;
  }

  async consume(bytes: number): Promise<void> {
    if (this.limit <= 0) return;
    const now = Date.now();
    const timePassed = (now - this.lastCheck) / 1000;
    this.tokens = Math.min(this.limit, this.tokens + timePassed * this.limit);
    this.lastCheck = now;
    
    this.tokens -= bytes;
    if (this.tokens < 0) {
      const waitTime = (-this.tokens / this.limit) * 1000;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.lastCheck = Date.now();
      this.tokens = 0;
    }
  }
}
