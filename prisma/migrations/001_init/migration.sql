-- CreateTable
CREATE TABLE "Bot" (
    "id" SERIAL NOT NULL PRIMARY KEY,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "mode" TEXT NOT NULL DEFAULT 'deployment'
);
