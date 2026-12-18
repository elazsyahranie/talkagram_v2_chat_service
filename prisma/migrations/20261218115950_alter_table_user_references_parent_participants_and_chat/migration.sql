-- AddForeignKey
ALTER TABLE "RoomParticipants" ADD CONSTRAINT "RoomParticipants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "UserReplicas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chats" ADD CONSTRAINT "Chats_sender_fkey" FOREIGN KEY ("sender") REFERENCES "UserReplicas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
