import { Controller, Inject, Body } from '@nestjs/common';
import {
  MessagePattern,
  // ClientProxy
} from '@nestjs/microservices';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { UserReplicasService } from './user_replicas.service';
import { AddUserReplicaDto } from './dto/create-user-replica.dto';
import { SUCCESS } from 'src/common/constants/app.constants';
import { UpdateUserReplicaDto } from './dto/update-user-replica.dto';

@Controller('user-replicas')
export class UserReplicasController {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: Logger,
    private readonly userReplicasService: UserReplicasService,
  ) {}

  @MessagePattern({ cmd: 'userReplicasCreate' })
  async createUserReplica(@Body() requestBody: AddUserReplicaDto) {
    // const { id, data } = body;
    await this.userReplicasService.createUserReplica(requestBody);

    return SUCCESS;
  }

  @MessagePattern({ cmd: 'userReplicasUpdate' })
  async updateUserReplica(
    @Body() body: { id: string; data: UpdateUserReplicaDto },
  ) {
    const { id, data } = body;
    await this.userReplicasService.updateUserReplica(id, data);

    return SUCCESS;
  }
}
