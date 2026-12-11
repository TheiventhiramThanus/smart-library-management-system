import { db } from "./index";
import { authors, categories } from "./schema";

async function checkData() {
  console.log("Checking data...");
  try {
    const auth = await db.select().from(authors);
    const cat = await db.select().from(categories);
    console.log("Authors:", auth);
    console.log("Categories:", cat);
  } catch (error) {
    console.error("Check failed:", error);
  }
}

checkData();
