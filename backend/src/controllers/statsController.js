const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// @desc    Get summary statistics (total balance, total income, total expense, savings rate)
// @route   GET /api/stats/summary
// @access  Private
const getSummaryStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    // MongoDB Aggregation Pipeline: Calculate lifetime totals
    const lifetimeStats = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    let totalCount = 0;

    lifetimeStats.forEach((stat) => {
      if (stat._id === 'income') {
        totalIncome = stat.total;
      } else if (stat._id === 'expense') {
        totalExpenses = stat.total;
      }
      totalCount += stat.count;
    });

    const netBalance = totalIncome - totalExpenses;
    const savingsRate =
      totalIncome > 0
        ? Math.max(0, Math.round(((totalIncome - totalExpenses) / totalIncome) * 100))
        : 0;

    // Current month calculations
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const currentMonthStats = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let thisMonthIncome = 0;
    let thisMonthExpenses = 0;

    currentMonthStats.forEach((stat) => {
      if (stat._id === 'income') {
        thisMonthIncome = stat.total;
      } else if (stat._id === 'expense') {
        thisMonthExpenses = stat.total;
      }
    });

    // Recent 5 transactions
    const recentTransactions = await Transaction.find({ userId })
      .sort({ date: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        totalBalance: Number(netBalance.toFixed(2)),
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        savingsRate,
        totalTransactions: totalCount,
        thisMonth: {
          income: Number(thisMonthIncome.toFixed(2)),
          expenses: Number(thisMonthExpenses.toFixed(2)),
          balance: Number((thisMonthIncome - thisMonthExpenses).toFixed(2)),
        },
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get spending breakdown by category (MongoDB Aggregation)
// @route   GET /api/stats/by-category
// @access  Private
const getCategoryStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const { type = 'expense', startDate, endDate, month, year } = req.query;

    const matchQuery = {
      userId,
      type: type.toLowerCase(),
    };

    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) matchQuery.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        matchQuery.date.$lte = end;
      }
    } else if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      matchQuery.date = {
        $gte: new Date(y, m - 1, 1),
        $lte: new Date(y, m, 0, 23, 59, 59, 999),
      };
    }

    // Aggregation pipeline: Match -> Group by category -> Project and Sort
    const categoryData = await Transaction.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    const totalSpent = categoryData.reduce((acc, curr) => acc + curr.totalAmount, 0);

    const formattedData = categoryData.map((item) => ({
      category: item._id,
      amount: Number(item.totalAmount.toFixed(2)),
      count: item.count,
      percentage: totalSpent > 0 ? Number(((item.totalAmount / totalSpent) * 100).toFixed(1)) : 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        type,
        total: Number(totalSpent.toFixed(2)),
        breakdown: formattedData,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly income vs expense trends for the last 6-12 months (MongoDB Aggregation)
// @route   GET /api/stats/monthly
// @access  Private
const getMonthlyStats = async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const monthsBack = parseInt(req.query.months, 10) || 6;

    const now = new Date();
    const fromDate = new Date(now.getFullYear(), now.getMonth() - monthsBack + 1, 1);

    // MongoDB Aggregation Pipeline: Match last N months -> Group by year, month & type
    const monthlyData = await Transaction.aggregate([
      {
        $match: {
          userId,
          date: { $gte: fromDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1,
        },
      },
    ]);

    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    // Build timeline map
    const timeline = [];
    for (let i = monthsBack - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mNum = d.getMonth() + 1;
      const yNum = d.getFullYear();
      const label = `${monthNames[mNum - 1]} ${yNum.toString().slice(-2)}`;

      timeline.push({
        key: `${yNum}-${mNum}`,
        monthNumber: mNum,
        year: yNum,
        name: label,
        income: 0,
        expense: 0,
        savings: 0,
      });
    }

    // Populate aggregated values
    const lookup = {};
    timeline.forEach((item) => {
      lookup[item.key] = item;
    });

    monthlyData.forEach((row) => {
      const key = `${row._id.year}-${row._id.month}`;
      if (lookup[key]) {
        if (row._id.type === 'income') {
          lookup[key].income = Number(row.total.toFixed(2));
        } else if (row._id.type === 'expense') {
          lookup[key].expense = Number(row.total.toFixed(2));
        }
      }
    });

    // Compute net savings for each month
    timeline.forEach((item) => {
      item.savings = Number((item.income - item.expense).toFixed(2));
    });

    res.status(200).json({
      success: true,
      data: timeline,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSummaryStats,
  getCategoryStats,
  getMonthlyStats,
};
