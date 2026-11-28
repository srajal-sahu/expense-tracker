const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

const seedDemoData = async () => {
  try {
    const demoEmail = 'demo@fintrack.io';
    let demoUser = await User.findOne({ email: demoEmail });

    if (!demoUser) {
      console.log('[Demo Seed] Creating demo user: demo@fintrack.io ...');
      demoUser = await User.create({
        name: 'Demo User',
        email: demoEmail,
        password: 'demo123456',
        currency: '₹',
      });
      console.log('[Demo Seed] Demo user created successfully!');
    }

    // Check if demo user already has transactions
    const txCount = await Transaction.countDocuments({ userId: demoUser._id });
    if (txCount === 0) {
      console.log('[Demo Seed] Populating realistic demo transactions and budgets...');

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth(); // 0-indexed

      // Generate dates for current and previous 2 months
      const d = (monthOffset, day) => {
        const date = new Date(currentYear, currentMonth + monthOffset, day);
        return date;
      };

      const sampleTransactions = [
        // Current Month
        { userId: demoUser._id, title: 'Monthly Salary', amount: 75000, type: 'income', category: 'Salary', date: d(0, 1), note: 'Monthly corporate salary deposit' },
        { userId: demoUser._id, title: 'Freelance Web Design', amount: 24000, type: 'income', category: 'Freelance', date: d(0, 10), note: 'Landing page client payout' },
        { userId: demoUser._id, title: 'Apartment Rent', amount: 20000, type: 'expense', category: 'Rent & Housing', date: d(0, 2), note: 'Monthly rent transfer' },
        { userId: demoUser._id, title: 'Supermarket Groceries', amount: 8200, type: 'expense', category: 'Food & Dining', date: d(0, 5), note: 'Monthly supplies and pantry' },
        { userId: demoUser._id, title: 'Electricity & Wi-Fi Bill', amount: 3150, type: 'expense', category: 'Utilities & Bills', date: d(0, 7), note: 'Fiber broadband & power bill' },
        { userId: demoUser._id, title: 'Dining Out with Friends', amount: 3400, type: 'expense', category: 'Food & Dining', date: d(0, 12), note: 'Italian bistro dinner' },
        { userId: demoUser._id, title: 'Fuel & Cab Rides', amount: 4200, type: 'expense', category: 'Travel & Transport', date: d(0, 15), note: 'Commute and metro card top-up' },
        { userId: demoUser._id, title: 'Electronics & Gadgets', amount: 6800, type: 'expense', category: 'Shopping', date: d(0, 18), note: 'Mechanical keyboard and mousepad' },
        { userId: demoUser._id, title: 'Movie Night & Snacks', amount: 1600, type: 'expense', category: 'Entertainment', date: d(0, 20), note: 'IMAX weekend show' },

        // Previous Month (-1)
        { userId: demoUser._id, title: 'Monthly Salary', amount: 75000, type: 'income', category: 'Salary', date: d(-1, 1), note: 'Direct deposit' },
        { userId: demoUser._id, title: 'Stock Dividends', amount: 5500, type: 'income', category: 'Investments', date: d(-1, 14), note: 'Quarterly dividend payout' },
        { userId: demoUser._id, title: 'Apartment Rent', amount: 20000, type: 'expense', category: 'Rent & Housing', date: d(-1, 2), note: 'Rent transfer' },
        { userId: demoUser._id, title: 'Groceries', amount: 7800, type: 'expense', category: 'Food & Dining', date: d(-1, 6), note: 'Pantry restocking' },
        { userId: demoUser._id, title: 'Winter Wardrobe', amount: 8900, type: 'expense', category: 'Shopping', date: d(-1, 11), note: 'Jacket and shoes' },
        { userId: demoUser._id, title: 'Car Servicing & Fuel', amount: 6200, type: 'expense', category: 'Travel & Transport', date: d(-1, 18), note: 'Routine service' },
        { userId: demoUser._id, title: 'Utility Bills', amount: 2900, type: 'expense', category: 'Utilities & Bills', date: d(-1, 22), note: 'Power and water bill' },

        // 2 Months Ago (-2)
        { userId: demoUser._id, title: 'Monthly Salary', amount: 75000, type: 'income', category: 'Salary', date: d(-2, 1), note: 'Direct deposit' },
        { userId: demoUser._id, title: 'Consulting Gig', amount: 18000, type: 'income', category: 'Freelance', date: d(-2, 12), note: 'Code audit' },
        { userId: demoUser._id, title: 'Apartment Rent', amount: 20000, type: 'expense', category: 'Rent & Housing', date: d(-2, 2), note: 'Rent payment' },
        { userId: demoUser._id, title: 'Groceries & Household', amount: 7200, type: 'expense', category: 'Food & Dining', date: d(-2, 8), note: 'Weekly groceries' },
        { userId: demoUser._id, title: 'Weekend Roadtrip', amount: 9500, type: 'expense', category: 'Travel & Transport', date: d(-2, 16), note: 'Hotel & fuel' },
        { userId: demoUser._id, title: 'Online Course Subscription', amount: 3999, type: 'expense', category: 'Education', date: d(-2, 21), note: 'Cloud architecture certification' },
      ];

      await Transaction.insertMany(sampleTransactions);

      // Create Sample Budgets for Current Month
      const sampleBudgets = [
        { userId: demoUser._id, category: 'Overall', limit: 55000, month: currentMonth + 1, year: currentYear },
        { userId: demoUser._id, category: 'Food & Dining', limit: 15000, month: currentMonth + 1, year: currentYear },
        { userId: demoUser._id, category: 'Shopping', limit: 10000, month: currentMonth + 1, year: currentYear },
        { userId: demoUser._id, category: 'Travel & Transport', limit: 6000, month: currentMonth + 1, year: currentYear },
      ];

      for (const b of sampleBudgets) {
        await Budget.findOneAndUpdate(
          { userId: b.userId, category: b.category, month: b.month, year: b.year },
          { limit: b.limit },
          { upsert: true }
        );
      }

      console.log('[Demo Seed] Demo transactions and budgets created successfully!');
    }
  } catch (error) {
    console.error('[Demo Seed Error]:', error.message);
  }
};

module.exports = seedDemoData;
