import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout, catchError } from 'rxjs';
import { UserData } from '../dto/get-user.dto';

@Injectable()
export class UsersClient {
  constructor(
    @Inject('USERS_SERVICE')
    private readonly client: ClientProxy,
  ) {}

  async usersGetDetailMultipleIds(ids: string[]): Promise<UserData[]> {
    const results = firstValueFrom(
      this.client.send({ cmd: 'usersGetDetailsMultipleIds' }, ids).pipe(
        timeout(5000),
        catchError((error) => {
          throw error;
        }),
      ),
    );

    return results;
  }
}
