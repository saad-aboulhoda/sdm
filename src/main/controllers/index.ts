import { container } from "../di/container";
import { TYPES } from "../di/types";
import { ExtentionController } from "./ExtentionController";
import { QueueController } from "./QueueController";

export function registerControllers() {
    container.get<ExtentionController>(TYPES.ExtensionController).setup();
    QueueController.setup();
}
