import { inject, injectable } from "inversify";
import { windowManager } from "../WindowManager";
import { TYPES } from "../di/types";
import { ServerService } from "../core/facade/ServerService";

@injectable()
export class ExtentionController {
    constructor(@inject(TYPES.ServerService) private server: ServerService) {}

    public setup() {
        this.server.on('new-download-link', (url: string) =>{
            windowManager.open('main');
            windowManager.open('download-dialog', { url } as any);
        });
    }
}