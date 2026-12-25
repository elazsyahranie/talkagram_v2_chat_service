import { Test, TestingModule } from '@nestjs/testing';
import { UserReplicasController } from './user_replicas.controller';

describe('UserReplicasController', () => {
  let controller: UserReplicasController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserReplicasController],
    }).compile();

    controller = module.get<UserReplicasController>(UserReplicasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
