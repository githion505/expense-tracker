import React, { useState, useEffect, useRef } from "react";
import API from "../services/api";
import {
  Chart,
  LineElement,
  PointElement,
  LineController,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

Chart.register(
  LineElement,
  PointElement,
  LineController,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
);

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const GraphPage = () => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const currentYear = new Date().getFullYear();

  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(null); // null = all months
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);

  // ── Fetch on year change ──────────────────────────────────
  useEffect(() => {
    setLoading(true);
    API.get(`/expense/summary/monthly/${year}`)
      .then((res) => setSummary(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [year]);

  // ── Filtered data based on month selector ─────────────────
  const filteredSummary =
    month !== null ? summary.filter((r) => r.month === month + 1) : summary;

  const chartLabels = month !== null ? [`${MONTHS[month]} ${year}`] : MONTHS;
  const incomeData =
    month !== null
      ? [filteredSummary[0]?.income ?? 0]
      : summary.map((r) => r.income);
  const expenseData =
    month !== null
      ? [filteredSummary[0]?.expense ?? 0]
      : summary.map((r) => r.expense);

  // ── Build / rebuild chart ─────────────────────────────────
  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstance.current) chartInstance.current.destroy();

    chartInstance.current = new Chart(chartRef.current, {
      type: "line",
      data: {
        labels: chartLabels,
        datasets: [
          {
            label: "Income",
            data: incomeData,
            borderColor: "#16a34a",
            backgroundColor: "rgba(22,163,74,0.08)",
            pointBackgroundColor: "#16a34a",
            tension: 0.4,
            fill: true,
            pointRadius: 5,
          },
          {
            label: "Expense",
            data: expenseData,
            borderColor: "#dc2626",
            backgroundColor: "rgba(220,38,38,0.08)",
            pointBackgroundColor: "#dc2626",
            tension: 0.4,
            fill: true,
            pointRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ₹ ${ctx.parsed.y.toLocaleString("en-IN")}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: "rgba(0,0,0,0.05)" },
            ticks: { autoSkip: false },
          },
          y: {
            grid: { color: "rgba(0,0,0,0.05)" },
            ticks: {
              callback: (v) =>
                v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`,
            },
          },
        },
      },
    });

    return () => chartInstance.current?.destroy();
  }, [summary, month]);

  // ── Totals for summary cards ──────────────────────────────
  const totalIncome = filteredSummary.reduce((s, r) => s + r.income, 0);
  const totalExpense = filteredSummary.reduce((s, r) => s + r.expense, 0);
  const netBalance = totalIncome - totalExpense;

  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div>
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Monthly Report</h1>
          <p className="text-gray-500 text-sm">Home / Report</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <select
            value={month ?? ""}
            onChange={(e) =>
              setMonth(e.target.value === "" ? null : Number(e.target.value))
            }
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white cursor-pointer"
          >
            <option value="">All Months</option>
            {MONTHS.map((m, i) => (
              <option key={i} value={i}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => {
              setYear(Number(e.target.value));
              setMonth(null);
            }}
            className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white cursor-pointer"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {month !== null && (
            <button
              onClick={() => setMonth(null)}
              className="text-sm text-purple-600 hover:underline cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* ── Summary Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-500 text-sm mb-1">Total Income</p>
          <p className="text-green-600 text-xl font-bold">
            ₹ {totalIncome.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-500 text-sm mb-1">Total Expense</p>
          <p className="text-red-500 text-xl font-bold">
            ₹ {totalExpense.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-gray-500 text-sm mb-1">Net Balance</p>
          <p
            className={`text-xl font-bold ${netBalance >= 0 ? "text-blue-600" : "text-red-600"}`}
          >
            ₹ {netBalance.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* ── Chart ──────────────────────────────────────────── */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        {/* Legend */}
        <div className="flex gap-6 mb-4">
          <span className="flex items-center gap-2 text-sm text-gray-600">
            <span className="w-3 h-3 rounded-sm bg-green-600 inline-block"></span>
            Income
          </span>
          <span className="flex items-center gap-2 text-sm text-gray-600">
            <span className="w-3 h-3 rounded-sm bg-red-600 inline-block"></span>
            Expense
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64 text-gray-400">
            Loading...
          </div>
        ) : (
          <div style={{ position: "relative", height: "350px" }}>
            <canvas ref={chartRef}></canvas>
          </div>
        )}
      </div>

      {/* ── Monthly Breakdown Table ─────────────────────────── */}
      <div className="bg-white rounded-lg shadow">
        <table className="w-full text-sm">
          <thead className="bg-purple-600 text-white">
            <tr>
              <th className="p-3 text-left">Month</th>
              <th className="p-3 text-left">Income</th>
              <th className="p-3 text-left">Expense</th>
              <th className="p-3 text-left">Net Balance</th>
            </tr>
          </thead>
          <tbody>
            {(month !== null
              ? [
                  {
                    month: month + 1,
                    income: filteredSummary[0]?.income ?? 0,
                    expense: filteredSummary[0]?.expense ?? 0,
                  },
                ]
              : summary
            ).map((row) => {
              const net = row.income - row.expense;
              return (
                <tr
                  key={row.month}
                  className={`border-b hover:bg-gray-50 ${
                    month !== null ? "bg-purple-50" : ""
                  }`}
                >
                  <td className="p-3 font-medium">{MONTHS[row.month - 1]}</td>
                  <td className="p-3 text-green-600">
                    ₹ {row.income.toLocaleString("en-IN")}
                  </td>
                  <td className="p-3 text-red-500">
                    ₹ {row.expense.toLocaleString("en-IN")}
                  </td>
                  <td
                    className={`p-3 font-semibold ${net >= 0 ? "text-blue-600" : "text-red-600"}`}
                  >
                    ₹ {net.toLocaleString("en-IN")}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default GraphPage;
