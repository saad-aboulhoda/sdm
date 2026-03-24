export interface TokenBucket {
  setLimit(limit: number): void;
  consume(bytes: number): Promise<void>;
}
