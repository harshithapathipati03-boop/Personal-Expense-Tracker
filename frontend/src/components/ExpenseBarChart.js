import React from "react";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement);

function ExpenseBarChart() {
  const expense = JSON.parse(localStorage.getItem("expense")) || [];

  const data = {
    labels: expense.map((e) => e.category || "Item"),
    datasets: [
      {
        label: "Expenses",
        data: expense.map((e) => Number(e.amount || 0)),
      },
    ],
  };

  return <Bar data={data} />;
}

export default ExpenseBarChart;