import { Injectable, Inject } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { ValidationService } from 'src/common/validation.service';
import { Logger } from 'winston';
import { DatabaseService } from 'src/database/database.service';
import { AddUserReplicaDto } from './dto/create-user-replica.dto';
import { SUCCESS } from 'src/common/constants/app.constants';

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

  async createUserReplicas(requestBody: AddUserReplicaDto[]) {
    await this.databaseService.userReplicas.createMany({ data: requestBody });
    return SUCCESS;
  }
}
