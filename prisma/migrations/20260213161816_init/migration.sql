-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Pokemons" (
    "name" TEXT NOT NULL PRIMARY KEY,
    "url" TEXT NOT NULL,
    "id" INTEGER,
    "weight" INTEGER,
    "height" INTEGER,
    "createdAt" DATETIME DEFAULT CURRENT_TIMESTAMP,
    "image" BLOB
);
INSERT INTO "new_Pokemons" ("createdAt", "height", "id", "image", "name", "url", "weight") SELECT "createdAt", "height", "id", "image", "name", "url", "weight" FROM "Pokemons";
DROP TABLE "Pokemons";
ALTER TABLE "new_Pokemons" RENAME TO "Pokemons";
CREATE UNIQUE INDEX "Pokemons_id_key" ON "Pokemons"("id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
