// Creates the database named in DATABASE_URL and its tables. Usage: npm run db:setup
// (npm run db:import does this too, then loads the WordPress catalogue.)
import { setupDatabase } from './createDatabase.js';

setupDatabase().then(console.log, error => { console.error(error.message); process.exit(1); });
