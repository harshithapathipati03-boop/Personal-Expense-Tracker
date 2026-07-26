import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";
import "./Expense.css";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function Expense() {

  const API = "http://localhost/EXPENSE-BACKEND";
  const userId = localStorage.getItem("user_id");

  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    category: "",
    amount: "",
    date: ""
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(
        `${API}/expense/get_expense.php?user_id=${userId}`
      );

      let formatted = [];

      if (Array.isArray(res.data)) {
        formatted = res.data;
      } else if (res.data && Array.isArray(res.data.data)) {
        formatted = res.data.data;
      }

      formatted = formatted
        .map((item) => ({
          ...item,
          amount: Number(item.amount)
        }))
        .filter(
          (item) =>
            item.amount > 0 &&
            item.category
        );

      setData(formatted);
      setMessage("");

    } catch (err) {
      console.error("Get expense error:", err);
      setMessage("❌ Backend not connected");
    }
  }, [API, userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = async () => {

    if (!form.category || !form.amount || !form.date) {
      setMessage("⚠️ Fill all fields");
      return;
    }

    if (Number(form.amount) <= 0) {
      setMessage("⚠️ Enter a valid amount");
      return;
    }

    try {

      const res = await axios.post(
        `${API}/expense/add_expense.php`,
        new URLSearchParams({
          user_id: userId,
          category: form.category,
          amount: form.amount,
          date: form.date
        })
      );

      console.log("Add expense response:", res.data);

      if (res.data.success === true) {

        setShowModal(false);

        setMessage("✅ Expense added successfully");

        setForm({
          category: "",
          amount: "",
          date: ""
        });

        await fetchData();

        window.dispatchEvent(
          new Event("updateDashboard")
        );

        setTimeout(() => {
          setMessage("");
        }, 2000);

      } else {

        setMessage(
          res.data.message || "❌ Failed to add expense"
        );
      }

    } catch (err) {

      console.error("Add expense error:", err);

      setMessage("❌ Failed to add expense");
    }
  };

  const handleDelete = async () => {

    try {

      const res = await axios.post(
        `${API}/expense/delete_expense.php`,
        new URLSearchParams({
          id: selectedId,
          user_id: userId
        })
      );

      console.log("Delete expense response:", res.data);

      if (res.data.success === true) {

        setShowDelete(false);
        setSelectedId(null);

        setMessage(
          "🗑 Expense deleted successfully"
        );

        await fetchData();

        window.dispatchEvent(
          new Event("updateDashboard")
        );

        setTimeout(() => {
          setMessage("");
        }, 2000);

      } else {

        setMessage(
          res.data.message || "❌ Delete failed"
        );
      }

    } catch (err) {

      console.error("Delete expense error:", err);

      setMessage("❌ Delete failed");
    }
  };

  return (
    <div className="container">

      <Sidebar />

      <div className="main">

        {message && (
          <div className="toast">
            {message}
          </div>
        )}

        <div className="header">

          <h2>Expense Overview</h2>

          <button
            onClick={() => setShowModal(true)}
          >
            + Add Expense
          </button>

        </div>

        <div className="chart-box">

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <LineChart data={data}>

              <XAxis dataKey="date" />

              <YAxis />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="amount"
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

        <div className="list">

          <h3>All Expenses</h3>

          {data.length === 0 && (
            <p>No expense data</p>
          )}

          {data.map((item) => (

            <div
              className="item"
              key={item.id}
            >

              <div>

                <h4>{item.category}</h4>

                <p>{item.date}</p>

              </div>

              <div className="right">

                <span>
                  - ₹{item.amount}
                </span>

                <button
                  onClick={() => {
                    setSelectedId(item.id);
                    setShowDelete(true);
                  }}
                >
                  🗑
                </button>

              </div>

            </div>

          ))}

        </div>

        {showModal && (

          <div className="modal">

            <div className="modal-box">

              <h2>Add Expense</h2>

              <input
                type="text"
                placeholder="Category"
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value
                  })
                }
              />

              <input
                type="number"
                placeholder="Amount"
                value={form.amount}
                min="0"
                step="0.01"
                onChange={(e) =>
                  setForm({
                    ...form,
                    amount: e.target.value
                  })
                }
              />

              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    date: e.target.value
                  })
                }
              />

              <button onClick={handleAdd}>
                Add Expense
              </button>

              <button
                onClick={() => {
                  setShowModal(false);

                  setForm({
                    category: "",
                    amount: "",
                    date: ""
                  });
                }}
              >
                Cancel
              </button>

            </div>

          </div>

        )}

        {showDelete && (

          <div className="modal">

            <div className="modal-box">

              <h3>Delete Expense?</h3>

              <p>Are you sure?</p>

              <button onClick={handleDelete}>
                Delete
              </button>

              <button
                onClick={() => {
                  setShowDelete(false);
                  setSelectedId(null);
                }}
              >
                Cancel
              </button>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}

export default Expense;