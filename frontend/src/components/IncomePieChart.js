import React from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement } from "chart.js";

ChartJS.register(ArcElement);

function IncomePieChart() {
  const income = JSON.parse(localStorage.getItem("income")) || [];

  const data = {
    labels: income.map((i) => i.source || "Source"),
    datasets: [
      {
        data: income.map((i) => Number(i.amount || 0)),
      },
    ],
  };

  return <Doughnut data={data} />;
}

export default IncomePieChart;