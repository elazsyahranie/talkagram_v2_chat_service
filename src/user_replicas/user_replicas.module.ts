import { Module } from '@nestjs/common';
import { UserReplicasService } from './user_replicas.service';
import { DatabaseModule } from 'src/database/database.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import * as dotenv from 'dotenv';
import { UsersClient } from './client/users.client';
import { UserReplicasController } from './user_replicas.controller';
dotenv.config();

@Module({
  imports: [
    DatabaseModule,
    ClientsModule.register([
      {
        name: 'USERS_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.USERS_SERVICE_HOST || 'localhost',
          port: process.env.USERS_SERVICE_PORT
            ? parseInt(process.env.USERS_SERVICE_PORT, 10)
            : 3001,
        },
      },
    ]),
  ],
  providers: [UserReplicasService, UsersClient],
  exports: [UserReplicasService, UsersClient],
  controllers: [UserReplicasController],
})
export class UserReplicasModule {}
