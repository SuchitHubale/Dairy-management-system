const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '.env') });

console.log('Loaded MONGODB_URI:', process.env.MONGODB_URI);
console.log('Type of MONGODB_URI:', typeof process.env.MONGODB_URI);
console.log('Length:', process.env.MONGODB_URI.length);
console.log('Starts with quote:', process.env.MONGODB_URI.startsWith('"'));
