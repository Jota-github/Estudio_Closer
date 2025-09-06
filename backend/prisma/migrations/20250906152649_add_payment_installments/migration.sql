-- AlterTable
ALTER TABLE "public"."Payment" ADD COLUMN     "installmentNumber" INTEGER,
ADD COLUMN     "isFirstInstallment" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "parentPaymentId" TEXT,
ADD COLUMN     "totalInstallments" INTEGER;

-- CreateIndex
CREATE INDEX "Payment_parentPaymentId_idx" ON "public"."Payment"("parentPaymentId");

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_parentPaymentId_fkey" FOREIGN KEY ("parentPaymentId") REFERENCES "public"."Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
