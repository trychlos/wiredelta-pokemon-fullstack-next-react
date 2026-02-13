/*
  Warnings:

  - A unique constraint covering the columns `[id]` on the table `Pokemons` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Pokemons" ADD COLUMN "id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Pokemons_id_key" ON "Pokemons"("id");
