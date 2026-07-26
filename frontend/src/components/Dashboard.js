import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";
import "./Dashboard.css";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer
} from "recharts";

function Dashboard() {

  const API = "http://localhost/expense-backend";

  const userId = localStorage.getItem("user_id");

  const [data, setData] = useState({
    balance: 0,
    total_income: 0,
    total_expense: 0,
    transactions: [],
    expenseChart: [],
    incomeChart: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {

    if (!userId) {
      setError("User not logged in");
      setLoading(false);
      return;
    }

    try {

      setLoading(true);
      setError("");

      const res = await axios.get(
        `${API}/dashboard/get_dashboard.php?user_id=${userId}`
      );

      console.log("Dashboard response:", res.data);

      if (res.data.success === true) {

        setData({
          balance: Number(res.data.balance || 0),
          total_income: Number(res.data.total_income || 0),
          total_expense: Number(res.data.total_expense || 0),

          transactions: Array.isArray(res.data.transactions)
            ? res.data.transactions
            : [],

          expenseChart: Array.isArray(res.data.expenseChart)
            ? res.data.expenseChart
            : [],

          incomeChart: Array.isArray(res.data.incomeChart)
            ? res.data.incomeChart
            : []
        });

      } else {

        setError(
          res.data.message || "Unable to load dashboard"
        );

      }

    } catch (err) {

      console.error("Dashboard error:", err);

      setError("Unable to connect to dashboard backend");

    } finally {

      setLoading(false);

    }

  }, [userId]);


  useEffect(() => {

    fetchDashboard();

    const updateDashboard = () => {
      fetchDashboard();
    };

    window.addEventListener(
      "updateDashboard",
      updateDashboard
    );

    return () => {
      window.removeEventListener(
        "updateDashboard",
        updateDashboard
      );
    };

  }, [fetchDashboard]);


  const COLORS = [
    "#7C3AED",
    "#F97316",
    "#EF4444",
    "#10B981",
    "#3B82F6",
    "#EAB308"
  ];


  const expenses = data.transactions.filter(
    transaction => transaction.type === "expense"
  );


  const incomes = data.transactions.filter(
    transaction => transaction.type === "income"
  );


  if (loading) {

    return (
      <div className="dashboard-container">

        <Sidebar />

        <div className="dashboard-content">
          <h2>Dashboard</h2>
          <p>Loading dashboard...</p>
        </div>

      </div>
    );

  }


  return (

    <div className="dashboard-container">

      <Sidebar />

      <div className="dashboard-content">

        <h2>Dashboard</h2>


        {/* ERROR */}

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}


        {/* ================================================= */}
        {/* SUMMARY CARDS */}
        {/* ================================================= */}

        <div className="cards">

          <div className="card">

            <h4>Total Balance</h4>

            <h2>
              ₹{data.balance.toLocaleString("en-IN")}
            </h2>

          </div>


          <div className="card orange">

            <h4>Total Income</h4>

            <h2>
              ₹{data.total_income.toLocaleString("en-IN")}
            </h2>

          </div>


          <div className="card red">

            <h4>Total Expense</h4>

            <h2>
              ₹{data.total_expense.toLocaleString("en-IN")}
            </h2>

          </div>

        </div>


        {/* ================================================= */}
        {/* RECENT TRANSACTIONS */}
        {/* ================================================= */}

        <div className="box">

          <h3>Recent Transactions</h3>

          {data.transactions.length === 0 ? (

            <p>No transactions</p>

          ) : (

            data.transactions
              .slice(0, 5)
              .map((transaction, index) => (

                <div
                  key={`${transaction.type}-${transaction.id}-${index}`}
                  className="transaction"
                >

                  <div>

                    <strong>
                      {transaction.title}
                    </strong>

                    <div>
                      <small>
                        {transaction.date}
                      </small>
                    </div>

                  </div>


                  <span
                    className={
                      transaction.type === "income"
                        ? "green"
                        : "red"
                    }
                  >

                    {transaction.type === "income"
                      ? "+"
                      : "-"}

                    ₹{Number(
                      transaction.amount
                    ).toLocaleString("en-IN")}

                  </span>

                </div>

              ))

          )}

        </div>


        {/* ================================================= */}
        {/* EXPENSE SECTION */}
        {/* ================================================= */}

        <div className="row">


          {/* EXPENSE LIST */}

          <div className="box">

            <h3>Expenses</h3>

            {expenses.length === 0 ? (

              <p>No expenses</p>

            ) : (

              expenses
                .slice(0, 5)
                .map((transaction, index) => (

                  <div
                    key={`expense-${transaction.id}-${index}`}
                    className="transaction"
                  >

                    <div>

                      <strong>
                        {transaction.title}
                      </strong>

                      <div>
                        <small>
                          {transaction.date}
                        </small>
                      </div>

                    </div>


                    <span className="red">

                      - ₹{Number(
                        transaction.amount
                      ).toLocaleString("en-IN")}

                    </span>

                  </div>

                ))

            )}

          </div>


          {/* LAST 30 DAYS EXPENSE CHART */}

          <div className="box">

            <h3>Last 30 Days Expenses</h3>

            {data.expenseChart.length === 0 ? (

              <p>No expense data for the last 30 days</p>

            ) : (

              <ResponsiveContainer
                width="100%"
                height={250}
              >

                <BarChart
                  data={data.expenseChart}
                >

                  <XAxis
                    dataKey="date"
                  />

                  <YAxis />

                  <Tooltip
                    formatter={(value) => [
                      `₹${Number(value).toLocaleString("en-IN")}`,
                      "Expense"
                    ]}
                  />

                  <Bar
                    dataKey="total"
                    fill="#7C3AED"
                  />

                </BarChart>

              </ResponsiveContainer>

            )}


            <div className="legend">

              <span>

                <span className="dot purple"></span>

                Expenses

              </span>

            </div>

          </div>

        </div>


        {/* ================================================= */}
        {/* INCOME SECTION */}
        {/* ================================================= */}

        <div className="row">


          {/* LAST 60 DAYS INCOME */}

          <div className="box center">

            <h3>Last 60 Days Income</h3>

            {data.incomeChart.length === 0 ? (

              <p>No income data for the last 60 days</p>

            ) : (

              <>

                <PieChart
                  width={300}
                  height={250}
                >

                  <Pie
                    data={data.incomeChart}
                    dataKey="total"
                    nameKey="source"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >

                    {data.incomeChart.map(
                      (item, index) => (

                        <Cell
                          key={`income-cell-${index}`}
                          fill={
                            COLORS[
                              index % COLORS.length
                            ]
                          }
                        />

                      )
                    )}

                  </Pie>

                  <Tooltip
                    formatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                  />

                </PieChart>


                <div className="legend">

                  {data.incomeChart.map(
                    (item, index) => (

                      <div
                        key={`legend-${index}`}
                        className="legend-item"
                      >

                        <span
                          className="dot"
                          style={{
                            background:
                              COLORS[
                                index % COLORS.length
                              ]
                          }}
                        ></span>

                        <span className="legend-text">

                          {item.source} - ₹
                          {Number(
                            item.total
                          ).toLocaleString("en-IN")}

                        </span>

                      </div>

                    )
                  )}

                </div>

              </>

            )}

          </div>


          {/* INCOME LIST */}

          <div className="box">

            <h3>Income</h3>

            {incomes.length === 0 ? (

              <p>No income</p>

            ) : (

              incomes
                .slice(0, 5)
                .map((transaction, index) => (

                  <div
                    key={`income-${transaction.id}-${index}`}
                    className="transaction"
                  >

                    <div>

                      <strong>
                        {transaction.title}
                      </strong>

                      <div>
                        <small>
                          {transaction.date}
                        </small>
                      </div>

                    </div>


                    <span className="green">

                      + ₹{Number(
                        transaction.amount
                      ).toLocaleString("en-IN")}

                    </span>

                  </div>

                ))

            )}

          </div>

        </div>

      </div>

    </div>

  );

}

export default Dashboard;