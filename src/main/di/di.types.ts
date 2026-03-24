export const TYPES = {
    ServerService: Symbol.for("ServerService"),
    ExtensionHandler: Symbol.for("ExtensionHandler"),
    QueueManager: Symbol.for("QueueManager"),
    QueueManagerHandler: Symbol.for("QueueManagerHandler"),
    DownloadEngine: Symbol.for("DownloadEngine"),
    TokenBucket: Symbol.for("TokenBucket"),
    HistoryStore: Symbol.for("HistoryStore")
} as const;