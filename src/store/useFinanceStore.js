import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'

export const useFinanceStore = create(
  persist(
    (set, get) => ({
      transactions: [],
      debtors: [],
      hasInitializedFinance: false,
      incomeCategories: ['Mesada', 'RedCumbre', 'RedGrange', 'Clase Externa', 'Otro'],
      expenseCategories: ['Comida', 'Transporte', 'Salidas', 'Deporte', 'Ropa', 'Tecnología', 'Regalos', 'Viajes', 'Otro'],
      
      // Initialize with fixed defaults if empty
      initDefaults: () => {
        const { hasInitializedFinance } = get();
        if (!hasInitializedFinance) {
          const today = new Date().toISOString();
          set({
            transactions: [
              {
                id: '1',
                type: 'income',
                amount: 40000,
                category: 'Mesada',
                note: 'Mensual',
                date: today
              },
              {
                id: '2',
                type: 'expense',
                amount: 22000,
                category: 'Tecnología',
                note: 'Suscripción Claude',
                date: today
              }
            ],
            hasInitializedFinance: true
          })
        }
      },

      addTransaction: (transaction) => {
        const newTx = { ...transaction, id: Date.now().toString() };
        
        set((state) => {
          const newTransactions = [newTx, ...state.transactions];
          
          // Logic for Debtors: RedCumbre, RedGrange, Clase Externa
          let newDebtors = [...state.debtors];
          const debtorCategories = ['RedCumbre', 'RedGrange', 'Clase Externa'];
          
          if (newTx.type === 'income' && debtorCategories.includes(newTx.category)) {
            newDebtors = [{
              id: Date.now().toString(),
              transactionId: newTx.id,
              amount: newTx.amount,
              category: newTx.category,
              note: newTx.note,
              date: newTx.date,
              paid: false
            }, ...newDebtors];
          }

          return { transactions: newTransactions, debtors: newDebtors };
        })
      },

      deleteTransaction: (id) => {
        set((state) => {
          // Si era un deudor, también debemos eliminarlo o marcarlo?
          // Simplifiquemos eliminando solo la transacción (y su deudor asociado si existe)
          const newTransactions = state.transactions.filter(tx => tx.id !== id);
          const newDebtors = state.debtors.filter(d => d.transactionId !== id);
          return { transactions: newTransactions, debtors: newDebtors };
        })
      },

      markDebtorPaid: (id) => {
        set((state) => ({
          debtors: state.debtors.map(d => 
            d.id === id ? { ...d, paid: true } : d
          )
        }))
      },

      addCategory: (type, categoryName) => {
        set((state) => {
          const key = type === 'income' ? 'incomeCategories' : 'expenseCategories'
          if (!state[key].includes(categoryName)) {
            return { [key]: [...state[key], categoryName] }
          }
          return {}
        })
      },

      deleteCategory: (type, categoryName) => {
        set((state) => {
          const key = type === 'income' ? 'incomeCategories' : 'expenseCategories'
          return { [key]: state[key].filter(c => c !== categoryName) }
        })
      },

      // Helpers
      getCurrentMonthSummary: () => {
        const { transactions } = get();
        const now = new Date();
        const start = startOfMonth(now);
        const end = endOfMonth(now);

        const currentMonthTxs = transactions.filter(tx => {
          const txDate = new Date(tx.date);
          return isWithinInterval(txDate, { start, end });
        });

        const incomes = currentMonthTxs
          .filter(tx => tx.type === 'income')
          .reduce((sum, tx) => sum + tx.amount, 0);
          
        const expenses = currentMonthTxs
          .filter(tx => tx.type === 'expense')
          .reduce((sum, tx) => sum + tx.amount, 0);

        return {
          incomes,
          expenses,
          balance: incomes - expenses,
          recent: currentMonthTxs.slice(0, 5) // top 5 recent
        };
      }
    }),
    {
      name: 'mivida-finance-storage',
    }
  )
)
