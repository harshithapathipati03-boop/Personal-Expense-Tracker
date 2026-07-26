import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function ChartComponent() {
  const income = JSON.parse(localStorage.getItem("income")) || [];
  const expense = JSON.parse(localStorage.getItem("expense")) || [];

  const totalIncome = income.reduce((a, b) => a + Number(b.amount || 0), 0);
  const totalExpense = expense.reduce((a, b) => a + Number(b.amount || 0), 0);

  const data = {
    labels: ["Income", "Expense"],
    datasets: [
      {
        data: [totalIncome, totalExpense],
        backgroundColor: ["#4caf50", "#f44336"],
      },
    ],
  };

  return <Pie data={data} />;
}

export default ChartComponent;