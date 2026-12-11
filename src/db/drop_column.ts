import { db } from "./index";
import { sql } from "drizzle-orm";

async function dropColumn() {
  console.log("Dropping column...");
  try {
    await db.execute(sql`ALTER TABLE books DROP COLUMN IF EXISTS author;`);
    await db.execute(sql`ALTER TABLE books DROP COLUMN IF EXISTS category;`);
    console.log("Columns dropped!");
  } catch (error) {
    console.error("Drop failed:", error);
  }
}

dropColumn();
