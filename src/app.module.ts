import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EdgesController } from './edges/edges.controller';
import { CommandsController } from './commands/commands.controller';
import { ConfigsController } from './configs/configs.controller';
import { TelemetryController } from './telemetry/telemetry.controller';
import { EdgeRegistryService } from './edges/edge-registry.service';
import { CommandQueueService } from './commands/command-queue.service';
import { ConfigService } from './configs/config.service';
import { TelemetryService } from './telemetry/telemetry.service';
import { EdgesGateway } from './edges.gateway';
import { LoggerModule } from 'nestjs-pino';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Response } from 'express';
import { DetectionsModule } from './detections/detections.module';
import { ConfigModule } from '@nestjs/config';
import { RegionsController } from './regions/regions.controller';
import { RegionsModule } from './regions/regions.module';
@Module({
  imports: [
    ConfigModule.forRoot(),
    LoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV === 'production'
            ? undefined
            : {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  levelFirst: true,
                  singleLine: false, // break objects over multiple lines
                  translateTime: 'HH:MM:ss',
                  messageFormat: '{msg}', // show your custom message plainly
                },
              },
        customLogLevel: (_req, res, err) => {
          if (err || res.statusCode >= 500) return 'error';
          if (res.statusCode >= 400) return 'warn';
          return 'silent'; // drop 2xx/3xx logs entirely
        },
        customSuccessMessage: (req, res) =>
          `response ${res.statusCode} ${req.method} ${req.url}`,
        customErrorMessage: (req, res, err?) =>
          `error ${res.statusCode} ${req.method} ${req.url} :: ${err?.message ?? 'unknown'}`,
        serializers: {
          req(req: Request) {
            return { method: req.method, url: req.url };
          },
          res(res: Response) {
            return { statusCode: res.statusCode };
          },
          err(err: Error) {
            return { type: err.name, message: err.message, stack: err.stack };
          },
        },
      },
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT ?? 3306),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true, // dev only
    }),
    DetectionsModule,
    RegionsModule,
  ],
  controllers: [
    AppController,
    EdgesController,
    CommandsController,
    ConfigsController,
    TelemetryController,
    RegionsController,
  ],
  providers: [
    AppService,
    EdgeRegistryService,
    CommandQueueService,
    ConfigService,
    TelemetryService,
    EdgesGateway,
  ],
})
export class AppModule {}
