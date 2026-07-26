import React, { useEffect, useState, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import axios from "axios";
import "./Income.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function Income() {

  const API = "http://localhost/EXPENSE-BACKEND";

  const userId = localStorage.getItem("user_id");

  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    source: "",
    amount: "",
    date: ""
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await axios.get(
        `${API}/income/get_income.php?user_id=${userId}`
      );

      let formatted = [];

      if (Array.isArray(res.data)) {
        formatted = res.data;
      } else if (res.data && Array.isArray(res.data.data)) {
        formatted = res.data.data;
      }

      formatted = formatted
        .map(item => ({
          ...item,
          amount: Number(item.amount)
        }))
        .filter(item => item.amount > 0 && item.source);

      setData(formatted);
      setMessage("");

    } catch (err) {
      console.error(err);
      setMessage("❌ Backend not connected");
    }
  }, [API, userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ✅ ADD INCOME (UPDATED)
  const handleAdd = async () => {
    if (!form.source || !form.amount || !form.date) {
      setMessage("⚠️ Fill all fields");
      return;
    }

    try {
      await axios.post(
        `${API}/income/add_income.php`,
        new URLSearchParams({
          user_id: userId,
          source: form.source,
          amount: form.amount,
          date: form.date
        })
      );

      setShowModal(false);
      setMessage("✅ Income added successfully");

      await fetchData();

      // ✅ IMPORTANT LINE (ADDED)
      window.dispatchEvent(new Event("updateDashboard"));

      setForm({ source: "", amount: "", date: "" });

      setTimeout(() => setMessage(""), 2000);

    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to add income");
    }
  };

  // ✅ DELETE INCOME (UPDATED)
  const handleDelete = async () => {
    try {
      await axios.post(
        `${API}/income/delete_income.php`,
        new URLSearchParams({
          id: selectedId,
          user_id: userId
        })
      );

      setShowDelete(false);
      setMessage("🗑 Income deleted successfully");

      await fetchData();

      // ✅ IMPORTANT LINE (ADDED)
      window.dispatchEvent(new Event("updateDashboard"));

      setTimeout(() => setMessage(""), 2000);

    } catch (err) {
      console.error(err);
      setMessage("❌ Delete failed");
    }
  };

  return (
    <div className="container">
      <Sidebar />

      <div className="main">

        {message && <div className="toast">{message}</div>}

        <div className="header">
          <h2>Income Overview</h2>
          <button onClick={() => setShowModal(true)}>+ Add Income</button>
        </div>

        <div className="chart-box">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="amount" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="list">
          <h3>Income Sources</h3>

          {data.length === 0 && <p>No income data</p>}

          {data.map((item) => (
            <div className="item" key={item.id}>
              <div>
                <h4>{item.source}</h4>
                <p>{item.date}</p>
              </div>

              <div className="right">
                <span>₹{item.amount}</span>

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
              <h2>Add Income</h2>

              <input
                placeholder="Source"
                value={form.source}
                onChange={(e) =>
                  setForm({ ...form, source: e.target.value })
                }
              />

              <input
                placeholder="Amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
              />

              <input
                type="date"
                value={form.date}
                onChange={(e) =>
                  setForm({ ...form, date: e.target.value })
                }
              />

              <button onClick={handleAdd}>Add Income</button>
              <button onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        )}

        {showDelete && (
          <div className="modal">
            <div className="modal-box">
              <h3>Delete Income?</h3>
              <p>Are you sure?</p>

              <button onClick={handleDelete}>Delete</button>
              <button onClick={() => setShowDelete(false)}>Cancel</button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default Income;