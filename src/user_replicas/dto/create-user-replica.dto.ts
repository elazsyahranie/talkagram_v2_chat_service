import { IsNotEmpty, IsString } from 'class-validator';

export class AddUserReplicaDto {
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  name: string;
}
