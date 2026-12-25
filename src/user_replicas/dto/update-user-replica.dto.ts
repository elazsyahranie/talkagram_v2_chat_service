import { AddUserReplicaDto } from './create-user-replica.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateUserReplicaDto extends PartialType(AddUserReplicaDto) {}
