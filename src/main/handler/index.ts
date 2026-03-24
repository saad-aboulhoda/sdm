import { container } from "../di/di.container";
import { TYPES } from "../di/di.types";
import { ExtensionHandler } from "./extension.handler";
import { QueueManagerHandler } from "./queue-manager.handler";

export function registerHandlers() {
    container.get<ExtensionHandler>(TYPES.ExtensionHandler).handle();
    container.get<QueueManagerHandler>(TYPES.QueueManagerHandler).handle();
}