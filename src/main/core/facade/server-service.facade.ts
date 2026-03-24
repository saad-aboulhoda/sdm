import { EventEmitter } from "node:stream"

export interface ServerService extends EventEmitter {
    start(): void
    stop(): void
}