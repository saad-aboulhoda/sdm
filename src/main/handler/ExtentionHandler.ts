import { inject, injectable } from "inversify";
import { windowManager } from "../WindowManager";
import { TYPES } from "../di/types";
import { ServerService } from "../core/facade/server-service.facade";

@injectable()
export class ExtentionHandler {
    constructor(@inject(TYPES.ServerService) private server: ServerService) {}

    public handle() {
        this.server.on('new-download-link', (url: string) =>{
            windowManager.open('main');
            windowManager.open('download-dialog', { url } as any);
        });
    }
}