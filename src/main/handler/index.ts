import { container } from "../di/container";
import { TYPES } from "../di/types";
import { ExtentionHandler } from "./ExtentionHandler";
import { QueueManagerHandler } from "./QueueManagerHandler";

export function registerHandlers() {
    container.get<ExtentionHandler>(TYPES.ExtentionHandler).handle();
    container.get<QueueManagerHandler>(TYPES.QueueManagerHandler).handle();
}