-- CreateEnum
CREATE TYPE "Role" AS ENUM ('user', 'admin');

-- Map existing string roles onto the new enum values
UPDATE "user"
SET "role" = CASE
  WHEN "role" = 'admin' THEN 'admin'
  ELSE 'user'
END;

-- AlterTable
ALTER TABLE "user" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "role" SET DATA TYPE "Role" USING ("role"::"Role");
ALTER TABLE "user" ALTER COLUMN "role" SET DEFAULT 'user';
ALTER TABLE "user" ALTER COLUMN "role" SET NOT NULL;
