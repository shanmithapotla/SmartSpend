
import { useState } from "react";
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

function App() {
  const [transactions, setTransactions] = useState([
    { id: 1, name: "Monthly Allowance", category: "Income", date: "2026-12-20", amount: 10000, type: "income" },
    { id: 2, name: "Food & Groceries", category: "Food", date: "2026-12-19", amount: 1500, type: "expense" },
    { id: 3, name: "College Transport", category: "Travel", date: "2026-12-18", amount: 800, type: "expense" },
    { id: 4, name: "Freelance Work", category: "Income", date: "2026-12-17", amount: 5000, type: "income" },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [type, setType] = useState("expense");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [budget, setBudget] = useState(10000);
  const [budgetInput, setBudgetInput] = useState("10000");

  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses;

  const now = new Date();

  const monthlyExpenses = transactions
    .filter((t) => {
      const transactionDate = new Date(t.date + "T00:00:00");

      return (
        t.type === "expense" &&
        transactionDate.getMonth() === now.getMonth() &&
        transactionDate.getFullYear() === now.getFullYear()
      );
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const remainingBudget = budget - monthlyExpenses;

  const budgetPercentage = budget > 0
    ? (monthlyExpenses / budget) * 100
    : 0;

  // Prepare expense category chart data
  const categoryTotals = transactions
    .filter((t) => t.type === "expense")
    .reduce((result, t) => {
      result[t.category] = (result[t.category] || 0) + t.amount;
      return result;
    }, {});

  const expenseChartData = Object.entries(categoryTotals).map(
    ([category, total]) => ({
      category,
      amount: total,
    })
  );

  // Prepare income vs expenses chart data
  const comparisonData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
  ];

  const chartColors = [
    "#2563eb",
    "#16a34a",
    "#f59e0b",
    "#9333ea",
    "#ec4899",
    "#0891b2",
  ];

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      `${t.name} ${t.category} ${t.type}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      t.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  function getLocalISODate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function addTransaction(e) {
    e.preventDefault();

    const newTransaction = {
      id: Date.now(),
      name,
      amount: Number(amount),
      category,
      type,
      date: getLocalISODate(),
    };

    setTransactions((previous) => [
      newTransaction,
      ...previous,
    ]);

    setName("");
    setAmount("");
    setCategory("Food");
    setType("expense");
    setShowForm(false);
  }

  function deleteTransaction(id) {
    setTransactions((previous) =>
      previous.filter((t) => t.id !== id)
    );
  }

  function updateBudget(e) {
    e.preventDefault();

    const newBudget = Number(budgetInput);

    if (newBudget > 0) {
      setBudget(newBudget);
    }
  }

  function formatCurrency(value) {
    return `₹${Number(value).toLocaleString("en-IN")}`;
  }

  function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-IN");
  }

  const cardStyle = {
    background: "white",
    padding: "25px",
    borderRadius: "15px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      padding: "40px 20px",
      fontFamily: "Arial, sans-serif",
      color: "#1e293b",
    }}>

      <h1 style={{
        textAlign: "center",
        color: "#2563eb",
      }}>
        SmartSpend 💰
      </h1>

      <p style={{
        textAlign: "center",
        color: "#64748b",
      }}>
        Your Personal Finance Dashboard
      </p>

      {/* Financial Summary */}
      <div style={{
        display: "flex",
        gap: "25px",
        justifyContent: "center",
        flexWrap: "wrap",
        marginTop: "40px",
      }}>
        {[
          ["Total Balance", balance],
          ["Total Income", income],
          ["Total Expenses", expenses],
        ].map(([title, value]) => (
          <div key={title} style={{
            ...cardStyle,
            width: "280px",
          }}>
            <h3 style={{ color: "#64748b" }}>
              {title}
            </h3>

            <h2 style={{
              color: "#2563eb",
              marginTop: "15px",
            }}>
              {formatCurrency(value)}
            </h2>
          </div>
        ))}
      </div>

      {/* Monthly Budget */}
      <div style={{
        ...cardStyle,
        maxWidth: "950px",
        margin: "35px auto",
      }}>
        <h2>Monthly Budget 📊</h2>

        <form onSubmit={updateBudget} style={{
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          marginTop: "20px",
        }}>
          <input
            type="number"
            min="1"
            step="0.01"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            required
            placeholder="Enter monthly budget"
            style={{
              padding: "12px",
              flex: "1",
              minWidth: "180px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
            }}
          />

          <button type="submit" style={{
            background: "#2563eb",
            color: "white",
            padding: "12px 20px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
          }}>
            Set Budget
          </button>
        </form>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "12px",
          marginTop: "25px",
        }}>
          <div>
            <p style={{ color: "#64748b" }}>Monthly Budget</p>
            <h3>{formatCurrency(budget)}</h3>
          </div>

          <div>
            <p style={{ color: "#64748b" }}>Spent This Month</p>
            <h3>{formatCurrency(monthlyExpenses)}</h3>
          </div>

          <div>
            <p style={{ color: "#64748b" }}>
              {remainingBudget >= 0
                ? "Remaining Budget"
                : "Amount Over Budget"}
            </p>

            <h3 style={{
              color: remainingBudget >= 0 ? "#16a34a" : "#dc2626",
            }}>
              {formatCurrency(Math.abs(remainingBudget))}
            </h3>
          </div>
        </div>

        <div style={{
          background: "#e2e8f0",
          height: "14px",
          borderRadius: "10px",
          marginTop: "25px",
          overflow: "hidden",
        }}>
          <div style={{
            width: `${Math.min(budgetPercentage, 100)}%`,
            height: "100%",
            background: budgetPercentage > 100
              ? "#dc2626"
              : budgetPercentage >= 80
              ? "#f59e0b"
              : "#16a34a",
            borderRadius: "10px",
            transition: "width 0.3s",
          }} />
        </div>

        <p style={{
          marginTop: "12px",
          color: "#64748b",
        }}>
          {budgetPercentage.toFixed(1)}% of your monthly budget used
        </p>

        {remainingBudget < 0 && (
          <p style={{
            color: "#dc2626",
            marginTop: "12px",
            fontWeight: "bold",
          }}>
            ⚠️ You have exceeded your monthly budget!
          </p>
        )}

        {remainingBudget >= 0 && budgetPercentage >= 80 && (
          <p style={{
            color: "#d97706",
            marginTop: "12px",
            fontWeight: "bold",
          }}>
            ⚠️ You are getting close to your monthly budget.
          </p>
        )}
      </div>

      {/* Spending Analytics */}
      <div style={{
        maxWidth: "950px",
        margin: "35px auto",
      }}>
        <h2 style={{ marginBottom: "20px" }}>
          Spending Analytics 📈
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}>

          {/* Expense by Category */}
          <div style={cardStyle}>
            <h3>Expenses by Category</h3>

            {expenseChartData.length === 0 ? (
              <p style={{
                color: "#64748b",
                marginTop: "25px",
              }}>
                Add an expense to see your category chart.
              </p>
            ) : (
              <div style={{ width: "100%", height: "300px", marginTop: "15px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseChartData}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="45%"
                      outerRadius={90}
                      label
                    >
                      {expenseChartData.map((entry, index) => (
                        <Cell
                          key={entry.category}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Income vs Expenses */}
          <div style={cardStyle}>
            <h3>Income vs Expenses</h3>

            <div style={{ width: "100%", height: "300px", marginTop: "15px" }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={comparisonData}
                  margin={{ top: 20, right: 10, left: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                  />
                  <Bar
                    dataKey="amount"
                    radius={[6, 6, 0, 0]}
                  >
                    <Cell fill="#16a34a" />
                    <Cell fill="#ef4444" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>

      <div style={{
        maxWidth: "950px",
        margin: "40px auto",
      }}>

        {/* Add Transaction */}
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            background: "#2563eb",
            color: "white",
            padding: "13px 22px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
          }}
        >
          + Add Transaction
        </button>

        {showForm && (
          <form onSubmit={addTransaction} style={{
            ...cardStyle,
            marginTop: "20px",
          }}>
            <h2>Add New Transaction</h2>

            <input
              placeholder="Transaction name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={{
                padding: "12px",
                width: "100%",
                marginTop: "15px",
              }}
            />

            <input
              type="number"
              placeholder="Amount in ₹"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="0.01"
              step="0.01"
              required
              style={{
                padding: "12px",
                width: "100%",
                marginTop: "12px",
              }}
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{
                padding: "12px",
                width: "100%",
                marginTop: "12px",
              }}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                padding: "12px",
                width: "100%",
                marginTop: "12px",
              }}
            >
              <option>Food</option>
              <option>Travel</option>
              <option>Shopping</option>
              <option>Education</option>
              <option>Entertainment</option>
              <option>Income</option>
            </select>

            <button type="submit" style={{
              background: "#16a34a",
              color: "white",
              padding: "12px 20px",
              border: "none",
              borderRadius: "8px",
              marginTop: "15px",
              cursor: "pointer",
            }}>
              Save Transaction
            </button>
          </form>
        )}

        {/* Transaction History */}
        <div style={{
          ...cardStyle,
          marginTop: "30px",
        }}>
          <h2>Recent Transactions</h2>

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: "13px",
              width: "100%",
              marginTop: "20px",
              marginBottom: "12px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              fontSize: "15px",
            }}
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{
              padding: "13px",
              width: "100%",
              marginBottom: "15px",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              fontSize: "15px",
              background: "white",
            }}
          >
            <option value="All">All Categories</option>
            <option value="Food">Food</option>
            <option value="Travel">Travel</option>
            <option value="Shopping">Shopping</option>
            <option value="Education">Education</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Income">Income</option>
          </select>

          {filteredTransactions.length === 0 ? (
            <p style={{
              color: "#64748b",
              marginTop: "20px",
            }}>
              No matching transactions found.
            </p>
          ) : (
            filteredTransactions.map((t) => (
              <div key={t.id} style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "15px",
                padding: "18px 0",
                borderBottom: "1px solid #e2e8f0",
                flexWrap: "wrap",
              }}>
                <div>
                  <strong>{t.name}</strong>

                  <p style={{
                    color: "#64748b",
                    marginTop: "5px",
                  }}>
                    {t.category} • {formatDate(t.date)}
                  </p>
                </div>

                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "18px",
                }}>
                  <strong style={{
                    color: t.type === "income" ? "#16a34a" : "#dc2626",
                  }}>
                    {t.type === "income" ? "+" : "-"}
                    {formatCurrency(t.amount)}
                  </strong>

                  <button
                    onClick={() => deleteTransaction(t.id)}
                    style={{
                      background: "#fee2e2",
                      color: "#dc2626",
                      border: "none",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
