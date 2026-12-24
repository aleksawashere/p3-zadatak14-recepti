import { db } from "./index";
import { categories } from "./schema";

await db.insert(categories).values([
    { id: "00000000-0000-0000-0000-000000000301", name: "Paste" },
    { id: "00000000-0000-0000-0000-000000000302", name: "Salate" },
    { id: "00000000-0000-0000-0000-000000000303", name: "Deserti" },
]).onConflictDoNothing();

process.exit(0);
