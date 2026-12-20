import { UsePipes, ValidationPipe, Inject } from '@nestjs/common';
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  WsException,
} from '@nestjs/websockets';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout, catchError, throwError, take } from 'rxjs';
import { Server, Socket } from 'socket.io';
import { ChatsService } from './chats.service';
import { JwtService } from '@nestjs/jwt';
import { ValidationService } from '../common/validation.service';
// import { CreateRoomDto } from './dto/create-room.dto';
import { sendMessageDto } from './dto/send-message.dto';
import { v4 as uuidv4 } from 'uuid';
import { ChatValidation } from './chats.validation';
import { CHAT_TYPE } from 'src/common/constants/app.constants';
import { MediaClient } from './client/media.client';
import { UsersClient } from '../user_replicas/client/users.client';
import { UserReplicasService } from 'src/user_replicas/user_replicas.service';
import { UserData } from 'src/user_replicas/dto/get-user.dto';
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }),
)
@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // Constructor is usually used for dependency injections
  constructor(
    // private readonly chatsController: ChatsController,
    private readonly chatsService: ChatsService,
    private readonly userReplicasService: UserReplicasService,
    private readonly mediaClient: MediaClient,
    private readonly usersClient: UsersClient,
    private validationService: ValidationService,
    private jwtService: JwtService,
    // @Inject('USERS_SERVICE') private readonly usersClient: ClientProxy,
  ) {}
  // Class property
  /* Map create the list of key-value pairs {'roomId' => [participanId, participantId]} */
  private roomParticipants = new Map<string, string[]>();

  @WebSocketServer()
  server: Server;

  // handleConnection(client: Socket) {
  //   console.log('New client connected:', client.id);
  //   // console.dir(client.handshake, { depth: null });
  // }
  async handleConnection(client: Socket) {
    const token = client.handshake.auth?.token;

    // console.dir(client, { depth: null });

    if (!token) {
      client.emit('error', {
        status: 'error',
        message: 'No token!',
      });
      client.disconnect();
      return;
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.TOKEN_SECRET_KEY,
      });

      // Store the payload on the 'client.data.user'
      client.data.user = payload;
      const user_id = payload.id;

      /* 
        Di bawah ini adalah function untuk membuat setiap user 
        yang terhubung dengan server Socket akan otomatis join 
        ke room personal masing-masing. Tujuannya adalah untuk
        mengirimkan notifikasi akan pesan-pesan baru, atau berita-berita
        terbaru yang terkait dengan user tersebut
      */
      client.join(`user:${user_id}`);
      // console.dir(this.server.sockets.adapter.rooms, { depth: null });

      /* 
        Di sini kita buatkan logic untuk join personal room untuk tiap connection 
      */
      // const findRoom = await this.chatsService.findOrAddPersonalRoom(user_id);
      // if (findRoom) {
      //   const { room_id } = findRoom;

      //   client.join(room_id);
      //   console.log(`${client.id} has joined the personal room ${room_id}`);
      // }

      console.log('Authenticated user:', user_id);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
  }

  // Join room
  // @SubscribeMessage('createRoom')
  // handleCreateRoom(
  //   @MessageBody() data: CreateRoomDto,
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   console.log('createRoom - chats.gateway.ts');
  //   const participants = [...new Set(data.interlocutors)];
  //   // this.chatsService.createRoom([...participants, client.data.user.id]);
  //   // client.join(data.room);
  //   // throw new WsException('Invalid data');
  // }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @MessageBody() data: { room: string; receiver: string },
    @ConnectedSocket() client: Socket,
  ) {
    // console.dir(client.data.user.id, { depth: null });
    const roomId = uuidv4();
    // const roomParticipants = new Map<string, string[]>();
    this.roomParticipants.set(roomId, [client.data.user.id, data.receiver]);

    // console.log()
    client.join(roomId);
    console.log(`${client.id} has joined the room ${roomId}`);

    // const rooms = this.server.sockets.adapter.rooms;
  }

  @SubscribeMessage('sendPersonalMessage')
  async handlePersonalMessage(
    @MessageBody()
    data: {
      receiver: string;
      message: string;
      type: string;
      file_ids: string[];
    },
    @ConnectedSocket() client: Socket,
  ) {
    /* The ID of user extracted from the token */
    const userId: string = client.data.user.id;
    const { receiver, message, type, file_ids } = data;

    /* 
      Yang harus dilakukan berikutnya: 
      1) Replikasi data user dipindah aja saat user register 
      2) Diperlengkap lagi datanya, agar termasuk name, email, dan nomor telepon 
    */
    /* 
        Check whether the replicas of the users data
        exist in the chats-service database. If they don't
        exist, create it
        Note: the following function returns boolean
    */
    const findUserReplicas = await this.userReplicasService.findUserReplicas([
      userId,
      receiver,
    ]);
    if (!findUserReplicas) {
      try {
        const results: UserData[] =
          await this.usersClient.usersGetDetailMultipleIds([userId, receiver]);

        const names = results.map((obj) => {
          return { id: obj.id, name: obj.name };
        });
        await this.userReplicasService.createUserReplicas(names);
      } catch (error) {
        console.error(error);
        return;
      }
    }

    /* 
      - This function returns the room ID
      - The 'sender_id' here would be the ID of a 'RoomParticipants' table instead of the the user_id
    */
    console.log('Find user replicas II');
    console.log(userId);
    console.log(receiver);
    const { room_id } = await this.chatsService.findOrAddPersonalChatRoom(
      userId,
      receiver,
    );

    // if (findRoom) {
    // const { room_id } = findRoom;

    client.join(room_id);
    console.log(`${userId} and ${receiver} has joined the room ${room_id}`);

    const recordMessageBody = {
      room: room_id,
      sender: userId,
      chat: message,
      type,
    };

    this.validationService.validate(ChatValidation.ADDCHAT, {
      ...recordMessageBody,
      file_ids,
    });

    this.server.to(room_id).emit('sendPersonalMessage', message);
    const addChat = await this.chatsService.addChat(recordMessageBody);
    if (type === CHAT_TYPE[1] && file_ids.length) {
      await this.mediaClient.associateFilesWithChats(file_ids, addChat.chat_id);
    }

    // Notify the users about the new messages
    this.server.to(`user:${receiver}`).emit('newNotification', message);
    // }
  }

  @SubscribeMessage('sendMessage')
  handleMessage(@MessageBody() message: sendMessageDto) {
    // console.log('Message received');
    // console.dir(payload, { depth: null });
    // this.chatsService.addPersonalChat(message);
    this.server.emit('sendMessage', message);
  }
}
