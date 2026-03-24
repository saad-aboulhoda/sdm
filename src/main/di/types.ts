export const TYPES = {
    ServerService: Symbol.for("ServerService"),
    ExtentionHandler: Symbol.for("ExtensionController"),
    QueueManager: Symbol.for("QueueManager"),
    QueueManagerHandler: Symbol.for("QueueManagerHandler"),
    DownloadEngine: Symbol.for("DownloadEngine"),
    TokenBucket: Symbol.for("TokenBucket")
} as const;