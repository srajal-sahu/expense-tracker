import React, { useState, useEffect } from 'react';
import { X, Target, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BudgetModal = ({
  isOpen,
  onClose,
  onSave,
  categories = [],
  budgetToEdit = null,
  currentMonth,
  currentYear,
}) => {
  const { currency } = useAuth();
  const [category, setCategory] = useState('Overall');
  const [limit, setLimit] = useState('');
  const [month, setMonth] = useState(currentMonth || new Date().getMonth() + 1);
  const [year, setYear] = useState(currentYear || new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const expenseCategories = ['Overall', ...categories.filter((c) => c.type === 'expense').map((c) => c.name)];

  useEffect(() => {
    if (budgetToEdit) {
      setCategory(budgetToEdit.category || 'Overall');
      setLimit(budgetToEdit.limit ? budgetToEdit.limit.toString() : '');
      setMonth(budgetToEdit.month || currentMonth || new Date().getMonth() + 1);
      setYear(budgetToEdit.year || currentYear || new Date().getFullYear());
    } else {
      setCategory('Overall');
      setLimit('');
      setMonth(currentMonth || new Date().getMonth() + 1);
      setYear(currentYear || new Date().getFullYear());
      setError('');
    }
  }, [budgetToEdit, isOpen, currentMonth, currentYear]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numLimit = parseFloat(limit);
    if (isNaN(numLimit) || numLimit <= 0) {
      setError('Please enter a valid budget limit greater than 0');
      return;
    }

    try {
      setLoading(true);
      await onSave({
        category,
        limit: numLimit,
        month: parseInt(month, 10),
        year: parseInt(year, 10),
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to set budget');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-400">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {budgetToEdit ? 'Update Budget' : 'Set Monthly Budget'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Track spending limits and avoid overspending
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600 dark:border-red-900/30 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={!!budgetToEdit}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-70"
            >
              {expenseCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'Overall' ? '🎯 Overall Monthly Budget' : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Budget Limit ({currency}) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 15000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:text-white font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Month
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(parseInt(e.target.value, 10))}
                disabled={!!budgetToEdit}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white disabled:opacity-70"
              >
                {monthNames.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Year
              </label>
              <input
                type="number"
                min="2020"
                max="2035"
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                disabled={!!budgetToEdit}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:text-white disabled:opacity-70"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-violet-500/20 hover:bg-violet-700 disabled:opacity-50 transition-all"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{budgetToEdit ? 'Update Budget' : 'Save Budget'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetModal;
