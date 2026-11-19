const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Category = require('../models/Category');
const defaultCategories = require('./defaultCategories');

dotenv.config({ path: require('path').resolve(__dirname, '../../.env') });

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[Seed] Connected to MongoDB');

    // Remove existing default categories and re-seed
    await Category.deleteMany({ isDefault: true });
    await Category.insertMany(defaultCategories);

    console.log('[Seed] Default categories seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error]: ${error.message}`);
    process.exit(1);
  }
};

seed();
