# Finova — Finance Dashboard

A clean, modern finance dashboard built with React, featuring role-based UI, interactive charts, and full transaction management.

## Features

### Dashboard Overview
- Summary Cards — Total Balance, Income, Expenses with savings rate
- Area chart: monthly income vs expenses trend
- Donut chart: spending breakdown by category

### Transactions
- Search by description or category
- Filter by category and type
- Sort by date or amount (asc/desc)
- CSV export

### Role-Based UI
- **Viewer** — read-only
- **Admin** — full CRUD via modal (add, edit, delete)
- Switcher in sidebar with visual dot indicator

### Insights
- Highest spending category
- Savings rate with feedback
- Average monthly expense
- Best savings month
- Monthly comparison bar chart
- Ranked category progress bars

### Extra
- Dark / Light mode toggle
- localStorage persistence (transactions, role, theme)
- Responsive layout (collapses sidebar on mobile)
- Fade-in animations

## Tech Stack
- React 18 + Vite
- Recharts (area, bar, pie charts)
- Lucide React (icons)
- Context API + useReducer (state)
- CSS Variables (theming)
- localStorage (persistence)

## Setup

```bash
npm install
npm run dev      # development
npm run build    # production build
```

Requires Node.js 18+

## State Management

All state in a single AppContext using useReducer:

```
AppState {
  transactions[]  — financial records
  role            — 'viewer' | 'admin'
  darkMode        — boolean
  filters         — search, category, type
  sort            — field + direction
  activeTab       — current page
}
```

Derived data (totals, chart data, filtered lists) is computed with useMemo in each component, keeping the store minimal and actions predictable.

## Folder Structure

```
src/
  context/AppContext.jsx     # Store + mock data + reducer
  components/
    Sidebar.jsx              # Nav + role + dark toggle
    Dashboard.jsx            # Cards + charts
    Transactions.jsx         # Table + filters
    TransactionModal.jsx     # Add/edit form
    Insights.jsx             # Stats + charts
  App.jsx / main.jsx / index.css
```
