const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// @desc    Get all budgets for a specific month/year with real-time spending progress
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1; // 1-12
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    const budgets = await Budget.find({
      userId: req.user._id,
      month,
      year,
    });

    // Calculate start and end of the specified month
    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    // Aggregate monthly expenses grouped by category
    const spendingAgg = await Transaction.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user._id),
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          totalSpent: { $sum: '$amount' },
        },
      },
    ]);

    // Map spending to dictionary for quick lookup
    const spendingMap = {};
    let totalMonthlyExpense = 0;
    spendingAgg.forEach((item) => {
      spendingMap[item._id] = item.totalSpent;
      totalMonthlyExpense += item.totalSpent;
    });

    // Combine budget limits with actual spending
    const budgetList = budgets.map((b) => {
      const spent = b.category === 'Overall' ? totalMonthlyExpense : (spendingMap[b.category] || 0);
      const remaining = Math.max(0, b.limit - spent);
      const percentage = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;

      let status = 'safe'; // green
      if (percentage >= 100) {
        status = 'exceeded'; // red
      } else if (percentage >= 80) {
        status = 'warning'; // amber
      }

      return {
        _id: b._id,
        category: b.category,
        limit: b.limit,
        month: b.month,
        year: b.year,
        spent: Number(spent.toFixed(2)),
        remaining: Number(remaining.toFixed(2)),
        percentage,
        status,
        createdAt: b.createdAt,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        month,
        year,
        budgets: budgetList,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or upsert a budget
// @route   POST /api/budgets
// @access  Private
const createBudget = async (req, res, next) => {
  try {
    const { category, limit, month, year } = req.body;

    if (!category || limit === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Category and limit are required',
      });
    }

    if (Number(limit) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Limit must be greater than 0',
      });
    }

    const now = new Date();
    const budgetMonth = parseInt(month, 10) || now.getMonth() + 1;
    const budgetYear = parseInt(year, 10) || now.getFullYear();

    // Upsert budget: update if already exists for this category/month/year, or insert
    const budget = await Budget.findOneAndUpdate(
      {
        userId: req.user._id,
        category: category.trim(),
        month: budgetMonth,
        year: budgetYear,
      },
      {
        limit: Number(limit),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(201).json({
      success: true,
      data: budget,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a budget
// @route   PUT /api/budgets/:id
// @access  Private
const updateBudget = async (req, res, next) => {
  try {
    let budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    if (budget.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this budget',
      });
    }

    const { limit, category } = req.body;
    if (limit !== undefined) {
      if (Number(limit) <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Limit must be greater than 0',
        });
      }
      budget.limit = Number(limit);
    }
    if (category) budget.category = category.trim();

    const updated = await budget.save();

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findById(req.params.id);

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    if (budget.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this budget',
      });
    }

    await budget.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
};
