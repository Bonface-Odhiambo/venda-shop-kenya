-- CreateEnum
CREATE TYPE "FileType" AS ENUM ('PRODUCT_IMAGE', 'KYC_DOCUMENT', 'DELIVERY_PROOF', 'INVOICE', 'OTHER');

-- AlterTable
ALTER TABLE "File" ADD COLUMN "fileType" "FileType" NOT NULL DEFAULT 'OTHER',
ADD COLUMN "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "uploadedById" TEXT;

-- CreateIndex
CREATE INDEX "File_uploadedById_idx" ON "File"("uploadedById");

-- CreateIndex
CREATE INDEX "File_fileType_idx" ON "File"("fileType");

-- AddForeignKey
ALTER TABLE "File" ADD CONSTRAINT "File_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "user"("id") ON DELETE CASCADE;
