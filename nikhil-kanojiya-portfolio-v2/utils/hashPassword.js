const bcrypt = require('bcryptjs');
const password = process.argv[2];
if (!password || password.length < 8) {
  console.error('Usage: npm run hash-password -- "YourStrongPassword123!" (min 8 chars)');
  process.exit(1);
}
console.log('\nPaste this into your .env file:\n');
console.log(`ADMIN_PASSWORD_HASH=${bcrypt.hashSync(password, 12)}\n`);
