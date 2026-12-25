import { Injectable, Inject } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { ValidationService } from 'src/common/validation.service';
import { Logger } from 'winston';
import { DatabaseService } from 'src/database/database.service';
import { AddUserReplicaDto } from './dto/create-user-replica.dto';
import { NOT_FOUND, SUCCESS } from 'src/common/constants/app.constants';
import { UpdateUserReplicaDto } from './dto/update-user-replica.dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class UserReplicasService {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: Logger,
    private validationService: ValidationService,
    private readonly databaseService: DatabaseService,
  ) {}

  async findUserReplicas(ids: string[]): Promise<boolean> {
    const findUserReplicas = await this.databaseService.userReplicas.findMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
    if (!findUserReplicas.length) {
      return false;
    }
    return true;
  }

  // async createUserReplicas(requestBody: AddUserReplicaDto) {
  //   // await this.databaseService.userReplicas.createMany({ data: requestBody });
  //   await this.databaseService.userReplicas.create({ data: requestBody });
  //   return SUCCESS;
  // }

  async createUserReplica(requestBody: AddUserReplicaDto) {
    const { id } = requestBody;

    await this.databaseService.userReplicas.create({ data: requestBody });
    this.logger.log(`User with ID: ${id} replicated!`, 'ChatsService');

    return SUCCESS;
  }

  async updateUserReplica(id: string, data: UpdateUserReplicaDto) {
    const findUserReplica = await this.databaseService.userReplicas.findFirst({
      where: { id },
    });
    if (!findUserReplica) {
      throw new RpcException({
        code: 5,
        message: NOT_FOUND,
      });
    }

    await this.databaseService.userReplicas.update({ where: { id }, data });
    this.logger.log(`User replica with ID: ${id} updated!`, 'ChatsService');

    return SUCCESS;
  }
}
