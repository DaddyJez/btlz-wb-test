import { migrate, seed } from "#postgres/knex.js";
import { scheduler } from "#scheduler.js";

await migrate.latest();
await seed.run();

console.log("All migrations and seeds have been run");

scheduler.start();
