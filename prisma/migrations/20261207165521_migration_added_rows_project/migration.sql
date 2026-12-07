-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "Tools" TEXT[],
ADD COLUMN     "platform" TEXT NOT NULL DEFAULT 'WEB APP';
