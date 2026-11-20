const mongoose = require('mongoose');
const dns = require('dns');

// Automatically configure public DNS servers (Google & Cloudflare) to prevent Windows / ISP querySrv ECONNREFUSED errors
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch (dnsErr) {
  // Fallback to default system DNS if custom servers fail
}

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('\n⚠️  [MongoDB Warning]: MONGO_URI is not defined in backend/.env!');
      return;
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✅ [MongoDB] Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n❌ [MongoDB Connection Error]: ${error.message}`);
    if (error.message.includes('ECONNREFUSED')) {
      console.error('👉 If this is a querySrv error, Google DNS fallback is already in place.');
      console.error('👉 Ensure your IP is whitelisted in MongoDB Atlas (Network Access -> 0.0.0.0/0).');
    }
  }
};

module.exports = connectDB;
