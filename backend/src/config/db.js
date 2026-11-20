const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('\n⚠️  [MongoDB Warning]: MONGO_URI is not defined in backend/.env!');
      console.error('👉 Please add your MongoDB Atlas URI: MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/expense_tracker\n');
      return;
    }

    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ [MongoDB] Connected successfully: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n❌ [MongoDB Connection Error]: ${error.message}`);
    if (error.message.includes('ECONNREFUSED')) {
      console.error('👉 Local MongoDB is not running on 127.0.0.1:27017.');
      console.error('👉 If using MongoDB Atlas, update MONGO_URI in backend/.env with your Atlas connection string:');
      console.error('   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense_tracker\n');
    }
  }
};

module.exports = connectDB;
