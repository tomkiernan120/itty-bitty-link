-- Each link now carries its own alias; the LinkAlias table is removed.
-- Already applied to the production database on 2026-10-06, so this file is
-- only for building a fresh database from the repo.

ALTER TABLE "Link" ADD COLUMN "alias" TEXT;

UPDATE "Link" SET "alias" = la."alias"
FROM "LinkAlias" la
WHERE la."id" = "Link"."linkAliasId";

ALTER TABLE "Link" ALTER COLUMN "alias" SET NOT NULL;

CREATE UNIQUE INDEX "Link_alias_key" ON "Link"("alias");

ALTER TABLE "Link" DROP CONSTRAINT "Link_linkAliasId_fkey";
ALTER TABLE "Link" DROP COLUMN "linkAliasId";

DROP TABLE "LinkAlias";
