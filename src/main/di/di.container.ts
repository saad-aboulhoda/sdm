import { Container } from "inversify";
import { ServerService } from "../core/facade/server-service.facade";
import { TYPES } from "./di.types";
import { ExpressServerService } from "../core/impl/express-server-service.impl";
import { ExtensionHandler } from "../handler/extension.handler";
import { QueueManager } from "../core/facade/queue-manager.facade";
import { QueueManagerImpl } from "../core/impl/queue-manager.impl";
import { QueueManagerHandler } from "../handler/queue-manager.handler";
import { IHistoryStore } from "../database/history-store.interface";
import { HistoryStoreImpl } from "../database/history-store.impl";

const container = new Container();

// Services
container.bind<ServerService>(TYPES.ServerService).to(ExpressServerService).inSingletonScope();
container.bind<QueueManager>(TYPES.QueueManager).to(QueueManagerImpl).inSingletonScope();
container.bind<IHistoryStore>(TYPES.HistoryStore).to(HistoryStoreImpl).inSingletonScope();

// Handlers
container.bind<ExtensionHandler>(TYPES.ExtensionHandler).to(ExtensionHandler);
container.bind<QueueManagerHandler>(TYPES.QueueManagerHandler).to(QueueManagerHandler);


export { container };