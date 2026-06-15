const dns = require('dns');
const mongoose = require('mongoose');
const config = require('./index');

// Node 22+ / 24+ on Windows can fail mongodb+srv SRV lookups (querySrv ECONNREFUSED)
// while system tools like nslookup still work. Public DNS avoids the broken resolver path.
if (process.platform === 'win32' && config.mongoUri.startsWith('mongodb+srv://')) {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
}

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
