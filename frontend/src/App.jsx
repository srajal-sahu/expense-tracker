import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import TransactionModal from './components/TransactionModal';
import BudgetModal from './components/BudgetModal';
import CategoryModal from './components/CategoryModal';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Profile from './pages/Profile';

import { categoryService } from './services/categoryService';
import { transactionService } from './services/transactionService';
import { budgetService } from './services/budgetService';

const MainLayout = () => {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals state
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txToEdit, setTxToEdit] = useState(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

  // Global categories
  const [categories, setCategories] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadCategories = async () => {
    try {
      const res = await categoryService.getCategories();
      if (res.success) setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadCategories();
    }
  }, [isAuthenticated]);

  const handleSaveTransaction = async (data) => {
    if (txToEdit) {
      await transactionService.updateTransaction(txToEdit._id, data);
    } else {
      await transactionService.createTransaction(data);
    }
    setTxToEdit(null);
    setRefreshKey((k) => k + 1);
  };

  const handleEditTransaction = (tx) => {
    setTxToEdit(tx);
    setIsTxModalOpen(true);
  };

  const handleSaveBudget = async (data) => {
    await budgetService.createBudget(data);
    setRefreshKey((k) => k + 1);
  };

  const handleSaveCategory = async (data) => {
    await categoryService.createCategory(data);
    await loadCategories();
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <Navbar
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      <div className="flex flex-1">
        <Sidebar
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
          onOpenTransactionModal={() => {
            setTxToEdit(null);
            setIsTxModalOpen(true);
          }}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  key={`dash-${refreshKey}`}
                  onOpenTransactionModal={() => {
                    setTxToEdit(null);
                    setIsTxModalOpen(true);
                  }}
                />
              }
            />
            <Route
              path="/transactions"
              element={
                <Transactions
                  key={`tx-${refreshKey}`}
                  onOpenTransactionModal={() => {
                    setTxToEdit(null);
                    setIsTxModalOpen(true);
                  }}
                  onEditTransaction={handleEditTransaction}
                />
              }
            />
            <Route
              path="/budgets"
              element={
                <Budgets
                  key={`bud-${refreshKey}`}
                  onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
                />
              }
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setTxToEdit(null);
        }}
        onSave={handleSaveTransaction}
        categories={categories}
        transactionToEdit={txToEdit}
        onOpenCategoryModal={() => setIsCategoryModalOpen(true)}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={handleSaveBudget}
        categories={categories}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
      />
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
