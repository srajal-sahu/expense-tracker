const defaultCategories = [
  // Expenses
  { name: 'Food & Dining', type: 'expense', icon: 'Utensils', color: '#EF4444', isDefault: true },
  { name: 'Travel & Transport', type: 'expense', icon: 'Car', color: '#3B82F6', isDefault: true },
  { name: 'Rent & Housing', type: 'expense', icon: 'Home', color: '#8B5CF6', isDefault: true },
  { name: 'Shopping', type: 'expense', icon: 'ShoppingBag', color: '#EC4899', isDefault: true },
  { name: 'Utilities & Bills', type: 'expense', icon: 'Zap', color: '#F59E0B', isDefault: true },
  { name: 'Entertainment', type: 'expense', icon: 'Film', color: '#10B981', isDefault: true },
  { name: 'Healthcare', type: 'expense', icon: 'HeartPulse', color: '#14B8A6', isDefault: true },
  { name: 'Education', type: 'expense', icon: 'BookOpen', color: '#6366F1', isDefault: true },
  { name: 'Miscellaneous', type: 'expense', icon: 'MoreHorizontal', color: '#94A3B8', isDefault: true },

  // Incomes
  { name: 'Salary', type: 'income', icon: 'Wallet', color: '#22C55E', isDefault: true },
  { name: 'Freelance', type: 'income', icon: 'Laptop', color: '#06B6D4', isDefault: true },
  { name: 'Investments', type: 'income', icon: 'TrendingUp', color: '#84CC16', isDefault: true },
  { name: 'Other Income', type: 'income', icon: 'CircleDollarSign', color: '#64748B', isDefault: true },
];

module.exports = defaultCategories;
