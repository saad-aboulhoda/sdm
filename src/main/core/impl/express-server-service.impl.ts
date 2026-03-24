import express, { Express } from "express";
import { Server } from "http";
import { EventEmitter } from "node:stream";
import { ServerService } from "../facade/server-service.facade";
import { injectable } from "inversify";

@injectable()
export class ExpressServerService extends EventEmitter implements ServerService {
  private app: Express;
  private server: Server | null = null;
  private readonly PORT = 19912;

  constructor() {
    super();
    this.app = express();
    this.app.use(express.json());
    this.setupRoutes();
  }

  private setupRoutes() {
    this.app.use((req, res, next) => {
      const origin = req.headers.origin;

      if (origin === "chrome-extension://download-with-sdm") {
        res.setHeader("Access-Control-Allow-Origin", origin);
      }
      next();
    });

    this.app.post('/download', (req, res) => {

        this.emit("new-download-link", req.body.url);

        res.json({ success: true, message: 'Received by SDM' });
    })
  }

  public start() {
    this.server = this.app.listen(this.PORT, () => {
        console.info(`Internal server listening on port ${this.PORT}`)
    });
  }

  public stop() {
    this.server?.close();
  }
}