import { Container } from "inversify";
import { ServerService } from "../core/facade/server-service.facade";
import { TYPES } from "./types";
import { ExpressServerService } from "../core/impl/express-server-service.impl";
import { ExtentionHandler } from "../handler/ExtentionHandler";
import { QueueManager } from "../core/facade/queue-manager.facade";
import { QueueManagerImpl } from "../core/impl/queue-manager.impl";
import { QueueManagerHandler } from "../handler/QueueManagerHandler";

const container = new Container();

// Services
container.bind<ServerService>(TYPES.ServerService).to(ExpressServerService).inSingletonScope();
container.bind<QueueManager>(TYPES.QueueManager).to(QueueManagerImpl).inSingletonScope();

// Handlers
container.bind<ExtentionHandler>(TYPES.ExtentionHandler).to(ExtentionHandler);
container.bind<QueueManagerHandler>(TYPES.QueueManagerHandler).to(QueueManagerHandler);


export { container };