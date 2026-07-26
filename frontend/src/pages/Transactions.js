import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Sidebar from "../components/Sidebar";
import "./Transactions.css";

function Transactions() {

  const API = "http://localhost/EXPENSE-BACKEND";

  const userId = localStorage.getItem("user_id");

  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const fetchTransactions = useCallback(async () => {

    if (!userId) {
      setMessage("User not logged in");
      return;
    }

    try {

      const res = await axios.get(
        `${API}/transactions/get_transactions.php?user_id=${userId}`
      );

      console.log("Transactions response:", res.data);

      if (
        res.data &&
        res.data.success === true &&
        Array.isArray(res.data.data)
      ) {

        setTransactions(res.data.data);
        setMessage("");

      } else {

        setTransactions([]);

        setMessage(
          res.data?.message || "Unable to load transactions"
        );
      }

    } catch (err) {

      console.error("Transactions error:", err);

      setTransactions([]);
      setMessage("Backend not connected");
    }

  }, [API, userId]);


  useEffect(() => {

    fetchTransactions();

  }, [fetchTransactions]);


  const filteredTransactions = transactions.filter((item) => {

    const matchesFilter =
      filter === "All" ||
      item.type.toLowerCase() === filter.toLowerCase();

    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      item.title.toLowerCase().includes(searchText) ||
      item.type.toLowerCase().includes(searchText) ||
      item.date.includes(searchText) ||
      String(item.amount).includes(searchText);

    return matchesFilter && matchesSearch;
  });


  return (

    <div className="container">

      <Sidebar />

      <div className="main">

        <h2>Transactions</h2>

        <div className="transaction-controls">

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >

            <option value="All">
              All
            </option>

            <option value="Income">
              Income
            </option>

            <option value="Expense">
              Expense
            </option>

          </select>


          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>


        {message && (

          <p className="transaction-message">
            {message}
          </p>

        )}


        {filteredTransactions.length === 0 ? (

          <p>No transactions found</p>

        ) : (

          <div className="transactions-list">

            {filteredTransactions.map((item) => (

              <div
                className="transaction-item"
                key={item.id}
              >

                <div className="transaction-info">

                  <h4>
                    {item.title}
                  </h4>

                  <p>
                    {item.date}
                  </p>

                  <span
                    className={
                      item.type === "Income"
                        ? "type-income"
                        : "type-expense"
                    }
                  >
                    {item.type}
                  </span>

                </div>


                <div
                  className={
                    item.type === "Income"
                      ? "amount-income"
                      : "amount-expense"
                  }
                >

                  {item.type === "Income" ? "+" : "-"} ₹
                  {Number(item.amount).toLocaleString("en-IN")}

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  );
}

export default Transactions;