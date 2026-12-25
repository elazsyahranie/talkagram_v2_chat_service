/*
  Warnings:

  - Added the required column `phone` to the `UserReplicas` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserReplicas" ADD COLUMN     "phone" VARCHAR(255) NOT NULL;
