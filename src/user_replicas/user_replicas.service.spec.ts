import { Test, TestingModule } from '@nestjs/testing';
import { UserReplicasService } from './user_replicas.service';

describe('UserReplicasService', () => {
  let service: UserReplicasService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserReplicasService],
    }).compile();

    service = module.get<UserReplicasService>(UserReplicasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
