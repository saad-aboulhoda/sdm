import { inject, injectable } from "inversify";
import { windowManager } from "../window-manager";
import { TYPES } from "../di/di.types";
import { ServerService } from "../core/facade/server-service.facade";

@injectable()
export class ExtensionHandler {
    constructor(@inject(TYPES.ServerService) private server: ServerService) {}

    public handle() {
        this.server.on('new-download-link', (url: string) =>{
            windowManager.open('main');
            windowManager.open('download-dialog', { url } as any);
        });
    }
}