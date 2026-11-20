import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { budgetService } from '../services/budgetService';
import EmptyState from '../components/EmptyState';
import {
  Target,
  PlusCircle,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Trash2,
  Calendar,
  Loader2,
} from 'lucide-react';

const Budgets = ({ onOpenBudgetModal }) => {
  const { currency } = useAuth();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoadingId, setDeleteLoadingId] = useState(null);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await budgetService.getBudgets(selectedMonth, selectedYear);
      if (res.success && res.data) {
        setBudgets(res.data.budgets || []);
      }
    } catch (err) {
      console.error('Failed to fetch budgets:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget?')) return;
    try {
      setDeleteLoadingId(id);
      await budgetService.deleteBudget(id);
      fetchBudgets();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete budget');
    } finally {
      setDeleteLoadingId(null);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Monthly Budgets
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Set spending limits by category and track threshold warnings (80% & 100%)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month selector */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
              className="bg-transparent px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              {monthNames.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="2020"
              max="2035"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
              className="w-16 bg-transparent px-2 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none border-l border-slate-200 dark:border-slate-800"
            />
          </div>

          <button
            onClick={onOpenBudgetModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-500/20 hover:bg-violet-700 transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Set Budget</span>
          </button>
        </div>
      </div>

      {/* Budgets Grid */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No budgets configured for this month"
          description={`Set your monthly limit for ${monthNames[selectedMonth - 1]} ${selectedYear} to prevent overspending and receive smart alerts.`}
          actionLabel="Create Budget"
          onAction={onOpenBudgetModal}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {budgets.map((b) => {
            const isExceeded = b.percentage >= 100;
            const isWarning = b.percentage >= 80 && b.percentage < 100;

            let statusColor = 'bg-emerald-500';
            let badgeBg = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-200/50';
            let StatusIcon = CheckCircle2;
            let statusText = 'On Track';

            if (isExceeded) {
              statusColor = 'bg-rose-500';
              badgeBg = 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border-rose-200/50';
              StatusIcon = AlertOctagon;
              statusText = 'Budget Exceeded!';
            } else if (isWarning) {
              statusColor = 'bg-amber-500';
              badgeBg = 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400 border-amber-200/50';
              StatusIcon = AlertTriangle;
              statusText = 'Warning (>80%)';
            }

            return (
              <div
                key={b._id}
                className={`relative overflow-hidden rounded-2xl border p-5 shadow-xs transition-all hover:shadow-md bg-white dark:bg-slate-900 ${
                  isExceeded
                    ? 'border-rose-300 dark:border-rose-900/60 ring-1 ring-rose-500/20'
                    : isWarning
                    ? 'border-amber-300 dark:border-amber-900/60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {b.category === 'Overall' ? 'Monthly Cap' : 'Category Limit'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {b.category === 'Overall' ? '🎯 Overall Spending' : b.category}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badgeBg}`}>
                      <StatusIcon className="h-3 w-3" />
                      <span>{statusText}</span>
                    </span>
                    <button
                      onClick={() => handleDelete(b._id)}
                      disabled={deleteLoadingId === b._id}
                      className="rounded-lg p-1 text-slate-400 hover:text-red-600 transition-colors"
                      title="Delete budget"
                    >
                      {deleteLoadingId === b._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-600 dark:text-slate-300">
                      Spent: <span className="font-bold text-slate-900 dark:text-white">{currency} {b.spent.toLocaleString('en-IN')}</span>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {b.percentage}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${statusColor}`}
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>
                </div>

                {/* Details Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <div className="text-slate-500 dark:text-slate-400">
                    Limit: <span className="font-semibold text-slate-800 dark:text-slate-200">{currency} {b.limit.toLocaleString('en-IN')}</span>
                  </div>
                  <div className={`font-semibold ${
                    b.remaining === 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-600 dark:text-slate-300'
                  }`}>
                    {b.remaining > 0 ? (
                      `Remaining: ${currency} ${b.remaining.toLocaleString('en-IN')}`
                    ) : (
                      `Over by: ${currency} ${(b.spent - b.limit).toLocaleString('en-IN')}`
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Budgets;
