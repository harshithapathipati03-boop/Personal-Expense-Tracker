import React from "react";
import { Link } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  return (
    <div className="sidebar">
      <h2>Expense Tracker</h2>

      <nav>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/income">Income</Link>
        <Link to="/expense">Expense</Link>
        <Link to="/transactions">Transactions</Link>
        <Link to="/">Logout</Link>
      </nav>
    </div>
  );
}

export default Sidebar;