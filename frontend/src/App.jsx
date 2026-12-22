
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import "./App.css";

const initialTransactions = [
  { id: 1, name: "Monthly Allowance", amount: 10000, type: "Income", category: "Income", date: "2026-12-20" },
  { id: 2, name: "Food & Groceries", amount: 1500, type: "Expense", category: "Food", date: "2026-12-19" },
  { id: 3, name: "College Transport", amount: 800, type: "Expense", category: "Travel", date: "2026-12-18" },
  { id: 4, name: "Freelance Work", amount: 5000, type: "Income", category: "Income", date: "2026-12-17" },
];

const categories = [
  "Food", "Travel", "Shopping", "Education",
  "Entertainment", "Bills", "Other",
];

const chartColors = [
  "#6366f1", "#06b6d4", "#f59e0b", "#ec4899",
  "#14b8a6", "#8b5cf6", "#64748b",
];

function normalizeTransaction(transaction) {
  const isIncome =
    String(transaction.type).toLowerCase() === "income";

  return {
    ...transaction,
    type: isIncome ? "Income" : "Expense",
    amount: Number(transaction.amount) || 0,
    category: isIncome ? "Income" : transaction.category || "Other",
  };
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("smartspend_transactions");
      return saved
        ? JSON.parse(saved).map(normalizeTransaction)
        : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });

  const [budget, setBudget] = useState(() =>
    Number(localStorage.getItem("smartspend_budget")) || 5000
  );

  const [budgetInput, setBudgetInput] = useState(
    String(Number(localStorage.getItem("smartspend_budget")) || 5000)
  );

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Expense");
  const [category, setCategory] = useState("Food");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    localStorage.setItem(
      "smartspend_transactions",
      JSON.stringify(transactions.map(normalizeTransaction))
    );
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("smartspend_budget", String(budget));
  }, [budget]);

  const today = new Date();

  const monthlyTransactions = transactions
    .map(normalizeTransaction)
    .filter((transaction) => {
      const date = new Date(`${transaction.date}T12:00:00`);
      return (
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    });

  const income = monthlyTransactions
    .filter((item) => item.type === "Income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expenses = monthlyTransactions
    .filter((item) => item.type === "Expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expenses;

  const budgetPercentage = budget > 0
    ? Math.min((expenses / budget) * 100, 100)
    : 0;

  const expenseCategories = Object.entries(
    monthlyTransactions
      .filter((item) => item.type === "Expense" && item.amount > 0)
      .reduce((result, item) => {
        const categoryName = item.category || "Other";
        result[categoryName] =
          (result[categoryName] || 0) + item.amount;
        return result;
      }, {})
  ).map(([name, value]) => ({ name, value }));

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      transaction.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const formatMoney = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  function resetForm() {
    setName("");
    setAmount("");
    setCategory("Food");
    setType("Expense");
    setEditingId(null);
    setShowForm(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || !amount || Number(amount) <= 0) {
      alert("Please enter a valid name and amount.");
      return;
    }

    if (editingId !== null) {
      setTransactions((previous) =>
        previous.map((transaction) =>
          String(transaction.id) === String(editingId)
            ? normalizeTransaction({
                ...transaction,
                name: name.trim(),
                amount: Number(amount),
                type,
                category: type === "Income" ? "Income" : category,
              })
            : transaction
        )
      );
    } else {
      const localDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      setTransactions((previous) => [
        normalizeTransaction({
          id: Date.now(),
          name: name.trim(),
          amount: Number(amount),
          type,
          category: type === "Income" ? "Income" : category,
          date: localDate,
        }),
        ...previous,
      ]);
    }

    resetForm();
  }

  function editTransaction(transaction) {
    setName(transaction.name);
    setAmount(String(transaction.amount));
    setType(
      String(transaction.type).toLowerCase() === "income"
        ? "Income"
        : "Expense"
    );
    setCategory(transaction.category || "Other");
    setEditingId(transaction.id);
    setShowForm(true);
  }

  function deleteTransaction(id) {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      setTransactions((previous) =>
        previous.filter(
          (transaction) => String(transaction.id) !== String(id)
        )
      );
    }
  }

  function updateBudget(event) {
    event.preventDefault();
    const value = Number(budgetInput);

    if (value > 0) {
      setBudget(value);
      alert("Monthly budget updated!");
    } else {
      alert("Enter a valid budget amount.");
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>SmartSpend 💰</h1>
          <p>Your Personal Finance Dashboard</p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Close Form" : "+ Add Transaction"}
        </button>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <p>Total Balance</p>
          <h2>{formatMoney(balance)}</h2>
        </div>

        <div className="summary-card">
          <p>Total Income</p>
          <h2 className="income-text">{formatMoney(income)}</h2>
        </div>

        <div className="summary-card">
          <p>Total Expenses</p>
          <h2 className="expense-text">{formatMoney(expenses)}</h2>
        </div>
      </section>

      <section className="budget-panel panel">
        <h2>Monthly Budget 🎯</h2>

        <form onSubmit={updateBudget} className="budget-form">
          <input
            type="number"
            min="1"
            value={budgetInput}
            onChange={(event) => setBudgetInput(event.target.value)}
            placeholder="Enter monthly budget"
          />
          <button className="primary-btn" type="submit">
            Update Budget
          </button>
        </form>

        <p>Spent: {formatMoney(expenses)} / {formatMoney(budget)}</p>

        <div className="budget-track">
          <div
            className="budget-fill"
            style={{ width: `${budgetPercentage}%` }}
          />
        </div>

        <p>
          {expenses > budget
            ? "⚠️ You have exceeded your monthly budget!"
            : `${Math.round(budgetPercentage)}% of your budget used`}
        </p>
      </section>

      {showForm && (
        <section className="panel transaction-form">
          <h2>
            {editingId !== null
              ? "Edit Transaction ✏️"
              : "Add Transaction ➕"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <input
                type="text"
                placeholder="Transaction name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />

              <input
                type="number"
                placeholder="Amount (₹)"
                min="1"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />

              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="Expense">Expense</option>
                <option value="Income">Income</option>
              </select>

              {type === "Expense" && (
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="form-actions">
              <button className="primary-btn" type="submit">
                {editingId !== null ? "Save Changes" : "Add Transaction"}
              </button>

              <button
                className="secondary-btn"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="analytics-grid">
        <div className="panel">
          <h2>Expense Breakdown</h2>

          {expenseCategories.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={expenseCategories}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={85}
                  label
                >
                  {expenseCategories.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={chartColors[index % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p>No expense data available yet.</p>
          )}
        </div>

        <div className="panel">
          <h2>Income vs Expenses</h2>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={[
                { name: "Income", amount: income },
                { name: "Expenses", amount: expenses },
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => formatMoney(value)} />
              <Bar
                dataKey="amount"
                fill="#6366f1"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel history-panel">
        <h2>Recent Transactions</h2>

        <div className="filter-row">
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Income">Income</option>
            {categories.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="transaction-list">
          {filteredTransactions.length === 0 ? (
            <p>No transactions found.</p>
          ) : (
            filteredTransactions.map((transaction) => (
              <div className="transaction-item" key={transaction.id}>
                <div className="transaction-left">
                  <h3>{transaction.name}</h3>
                  <p>{transaction.category} • {transaction.date}</p>
                </div>

                <div className="transaction-right">
                  <strong
                    className={
                      transaction.type === "Income"
                        ? "income-text"
                        : "expense-text"
                    }
                  >
                    {transaction.type === "Income" ? "+" : "-"}
                    {formatMoney(transaction.amount)}
                  </strong>

                  <button
                    type="button"
                    className="edit-btn"
                    onClick={() => editTransaction(transaction)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteTransaction(transaction.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
