// Gives an existing account staff access to the admin panel. Usage: npm run admin -- someone@example.com
import { closeDb } from './pool.js';
import * as User from '../models/user.model.js';

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error('Usage: npm run admin -- <email>');
  process.exit(1);
}
const user = await User.findByEmail(email);
if (!user) console.error(`No account uses ${email}. Register on the store first.`);
else {
  await User.setAdmin(user.id, true);
  console.log(`${email} is now an admin.`);
}
await closeDb();
