import { createContext, useContext, useReducer, useEffect } from 'react';

const MOCK_TRANSACTIONS = [
  { id: 1, date: '2024-01-05', description: 'Salary', amount: 85000, category: 'Income', type: 'income' },
  { id: 2, date: '2024-01-08', description: 'Rent Payment', amount: 22000, category: 'Housing', type: 'expense' },
  { id: 3, date: '2024-01-12', description: 'Grocery Store', amount: 3400, category: 'Food', type: 'expense' },
  { id: 4, date: '2024-01-15', description: 'Netflix', amount: 649, category: 'Entertainment', type: 'expense' },
  { id: 5, date: '2024-01-18', description: 'Freelance Project', amount: 25000, category: 'Income', type: 'income' },
  { id: 6, date: '2024-01-20', description: 'Electric Bill', amount: 1800, category: 'Utilities', type: 'expense' },
  { id: 7, date: '2024-01-22', description: 'Restaurant', amount: 2100, category: 'Food', type: 'expense' },
  { id: 8, date: '2024-01-25', description: 'Gym Membership', amount: 1500, category: 'Health', type: 'expense' },
  { id: 9, date: '2024-02-05', description: 'Salary', amount: 85000, category: 'Income', type: 'income' },
  { id: 10, date: '2024-02-08', description: 'Rent Payment', amount: 22000, category: 'Housing', type: 'expense' },
  { id: 11, date: '2024-02-10', description: 'Online Course', amount: 4999, category: 'Education', type: 'expense' },
  { id: 12, date: '2024-02-14', description: 'Dividend Income', amount: 8500, category: 'Income', type: 'income' },
  { id: 13, date: '2024-02-18', description: 'Grocery Store', amount: 4100, category: 'Food', type: 'expense' },
  { id: 14, date: '2024-02-20', description: 'Spotify', amount: 199, category: 'Entertainment', type: 'expense' },
  { id: 15, date: '2024-02-22', description: 'Petrol', amount: 2800, category: 'Transport', type: 'expense' },
  { id: 16, date: '2024-02-25', description: 'Medical Checkup', amount: 1200, category: 'Health', type: 'expense' },
  { id: 17, date: '2024-03-05', description: 'Salary', amount: 85000, category: 'Income', type: 'income' },
  { id: 18, date: '2024-03-07', description: 'Rent Payment', amount: 22000, category: 'Housing', type: 'expense' },
  { id: 19, date: '2024-03-10', description: 'Shopping', amount: 8500, category: 'Shopping', type: 'expense' },
  { id: 20, date: '2024-03-12', description: 'Freelance Project', amount: 32000, category: 'Income', type: 'income' },
  { id: 21, date: '2024-03-15', description: 'Restaurant', amount: 3200, category: 'Food', type: 'expense' },
  { id: 22, date: '2024-03-18', description: 'Water Bill', amount: 600, category: 'Utilities', type: 'expense' },
  { id: 23, date: '2024-03-22', description: 'Cab Fare', amount: 1400, category: 'Transport', type: 'expense' },
  { id: 24, date: '2024-03-28', description: 'Investment Return', amount: 12000, category: 'Income', type: 'income' },
  { id: 25, date: '2024-04-05', description: 'Salary', amount: 85000, category: 'Income', type: 'income' },
  { id: 26, date: '2024-04-08', description: 'Rent Payment', amount: 22000, category: 'Housing', type: 'expense' },
  { id: 27, date: '2024-04-12', description: 'Grocery Store', amount: 3800, category: 'Food', type: 'expense' },
  { id: 28, date: '2024-04-15', description: 'Internet Bill', amount: 999, category: 'Utilities', type: 'expense' },
  { id: 29, date: '2024-04-18', description: 'Amazon Shopping', amount: 6700, category: 'Shopping', type: 'expense' },
  { id: 30, date: '2024-04-22', description: 'Movie Tickets', amount: 800, category: 'Entertainment', type: 'expense' },
];

const initialState = {
  transactions: JSON.parse(localStorage.getItem('transactions') || JSON.stringify(MOCK_TRANSACTIONS)),
  role: localStorage.getItem('role') || 'viewer',
  darkMode: localStorage.getItem('darkMode') === 'true',
  filters: { search: '', category: 'all', type: 'all' },
  sort: { field: 'date', direction: 'desc' },
  activeTab: 'dashboard',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE': return { ...state, role: action.payload };
    case 'TOGGLE_DARK': return { ...state, darkMode: !state.darkMode };
    case 'SET_TAB': return { ...state, activeTab: action.payload };
    case 'SET_FILTER': return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_SORT': return { ...state, sort: action.payload };
    case 'ADD_TRANSACTION': return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'EDIT_TRANSACTION':
      return { ...state, transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    default: return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(state.transactions));
    localStorage.setItem('role', state.role);
    localStorage.setItem('darkMode', state.darkMode);
  }, [state.transactions, state.role, state.darkMode]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
