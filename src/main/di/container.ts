import { Container } from "inversify";
import { ServerService } from "../core/facade/ServerService";
import { TYPES } from "./types";
import { ExpressServerService } from "../core/impl/ServerService";
import { ExtentionController } from "../controllers/ExtentionController";

const container = new Container();

// Services
container.bind<ServerService>(TYPES.ServerService).to(ExpressServerService).inSingletonScope();

// Controllers
container.bind<ExtentionController>(TYPES.ExtensionController).to(ExtentionController);

export { container };