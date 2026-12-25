/*
  Warnings:

  - Added the required column `email` to the `UserReplicas` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `UserReplicas` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserReplicas" ADD COLUMN     "email" VARCHAR(255) NOT NULL,
ADD COLUMN     "username" VARCHAR(255) NOT NULL;
