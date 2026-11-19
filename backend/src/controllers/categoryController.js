const Category = require('../models/Category');
const defaultCategories = require('../utils/defaultCategories');

// Helper to seed defaults if collection is empty
const ensureDefaultsExist = async () => {
  const count = await Category.countDocuments({ isDefault: true });
  if (count === 0) {
    await Category.insertMany(defaultCategories);
    console.log('[Categories] Default categories initialized');
  }
};

// @desc    Get all categories for the user (defaults + user custom)
// @route   GET /api/categories
// @access  Private
const getCategories = async (req, res, next) => {
  try {
    await ensureDefaultsExist();

    const { type } = req.query;
    const filter = {
      $or: [{ userId: null }, { userId: req.user._id }],
    };

    if (type) {
      filter.type = type;
    }

    const categories = await Category.find(filter).sort({ isDefault: -1, name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a custom category
// @route   POST /api/categories
// @access  Private
const createCategory = async (req, res, next) => {
  try {
    const { name, type, icon, color } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Name and type (income/expense) are required',
      });
    }

    // Check if category already exists for this user or as a default
    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      type,
      $or: [{ userId: null }, { userId: req.user._id }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A category with this name already exists',
      });
    }

    const category = await Category.create({
      userId: req.user._id,
      name: name.trim(),
      type,
      icon: icon || 'Tag',
      color: color || '#6366F1',
      isDefault: false,
    });

    res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete custom category
// @route   DELETE /api/categories/:id
// @access  Private
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    if (category.isDefault || !category.userId) {
      return res.status(400).json({
        success: false,
        message: 'System default categories cannot be deleted',
      });
    }

    if (category.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this category',
      });
    }

    await category.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
};
