import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip } from "recharts";
import API from "../services/api";

const MONTH_NAMES = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const COLORS = {
  expense: ["#ef4444", "#fca5a5"],
  income: ["#22c55e", "#86efac"],
};

// ── MiniPie ────────────────────────────────────────────────────────────────
const MiniPie = ({ value, total, colors, label }) => {
  const filled = total > 0 ? value : 0;
  const empty = total > 0 ? Math.max(total - value, 0) : 1;

  const data = [
    { name: label, value: filled },
    { name: "Rest", value: empty },
  ];

  return (
    <div className="flex flex-col items-center">
      <PieChart width={80} height={80}>
        <Pie
          data={data}
          cx={35}
          cy={35}
          innerRadius={18}
          outerRadius={32}
          dataKey="value"
          startAngle={90}
          endAngle={-270}
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={i === 0 ? colors[0] : "#e5e7eb"}
              stroke="none"
            />
          ))}
        </Pie>
        <Tooltip
          formatter={(val) => `₹${val}`}
          contentStyle={{ fontSize: "10px" }}
        />
      </PieChart>
      <span className="text-xs font-semibold text-gray-500 -mt-1">{label}</span>
      <span className="text-xs font-bold text-gray-700">
        ₹{value.toLocaleString()}
      </span>
    </div>
  );
};

// ── SummaryCards ───────────────────────────────────────────────────────────
const SummaryCards = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // ADDED: spinning state for the Refresh button one-shot animation
  const [spinning, setSpinning] = useState(false);

  // ── Data loader ────────────────────────────────────────────────────────
  const loadSummary = async (yr) => {
    setLoading(true);
    try {
      const res = await API.get(`/expense/summary/monthly/${yr}`);
      setData(res.data);
    } catch (error) {
      console.error("Error loading summary:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadSummary(year);
  }, [year]);

  // ── Refresh handlers ───────────────────────────────────────────────────
  // ADDED: double rAF forces DOM repaint so animation always restarts
  const handleRefreshClick = () => {
    setSpinning(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setSpinning(true));
    });
    void loadSummary(year);
  };

  // ADDED: resets spinning after the 0.5s animation completes
  const handleAnimationEnd = () => {
    setSpinning(false);
  };

  // ── Computed totals ────────────────────────────────────────────────────
  const totalIncome = data.reduce((s, d) => s + d.income, 0);
  const totalExpense = data.reduce((s, d) => s + d.expense, 0);
  const netBalance = totalIncome - totalExpense;

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* ── Header ── */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <h1 className="text-2xl font-bold text-gray-700">Monthly Summary</h1>

          <div className="flex items-center gap-3 flex-wrap">
            {/* ── Refresh Button ── */}
            <button
              type="button"
              onClick={handleRefreshClick}
              className="inline-flex items-center px-2 py-2 bg-[#222] hover:bg-[#333] text-white  text-sm rounded-lg cursor-pointer border-none transition-colors duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="currentColor" 
                viewBox="0 0 16 16"
                onAnimationEnd={handleAnimationEnd}
                className={`w-5 h-5  text-white ${spinning ? "animate-spin-once" : ""}`}
              >
                <path d="M11.534 7h3.932a.25.25 0 0 1 .192.41l-1.966 2.36a.25.25 0 0 1-.384 0l-1.966-2.36a.25.25 0 0 1 .192-.41zm-11 2h3.932a.25.25 0 0 0 .192-.41L2.692 6.23a.25.25 0 0 0-.384 0L.342 8.59A.25.25 0 0 0 .534 9z" />
                <path
                  fillRule="evenodd"
                  d="M8 3c-1.552 0-2.94.707-3.857 1.818a.5.5 0 1 1-.771-.636A6.002 6.002 0 0 1 13.917 7H12.9A5.002 5.002 0 0 0 8 3zM3.1 9a5.002 5.002 0 0 0 8.757 2.182.5.5 0 1 1 .771.636A6.002 6.002 0 0 1 2.083 9H3.1z"
                />
              </svg>
            </button>

            {/* ── Year Navigator ── */}
            <button
              type="button"
              onClick={() => setYear((y) => y - 1)}
              className="bg-gray-200 hover:bg-gray-300 active:scale-95 px-3 py-1.5 rounded transition-all"
            >
              ◀
            </button>
            <span className="font-bold text-lg text-gray-700 min-w-12 text-center">
              {year}
            </span>
            <button
              type="button"
              onClick={() => setYear((y) => y + 1)}
              className="bg-gray-200 hover:bg-gray-300 active:scale-95 px-3 py-1.5 rounded transition-all"
            >
              ▶
            </button>
          </div>
        </div>

        {/* ── Year Total Summary Bar ── */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 flex gap-6 flex-wrap">
          <div className="text-sm text-gray-600">
            Total Income:{" "}
            <span className="font-bold text-green-600">
              ₹{totalIncome.toLocaleString()}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Total Expense:{" "}
            <span className="font-bold text-red-500">
              ₹{totalExpense.toLocaleString()}
            </span>
          </div>
          <div className="text-sm text-gray-600">
            Net Balance:{" "}
            <span
              className={`font-bold ${
                netBalance >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              ₹{netBalance.toLocaleString()}
            </span>
          </div>
        </div>

        {/* ── Monthly Cards Grid ── */}
        {loading ? (
          <div className="text-center text-gray-400 py-20">Loading...</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {data.map((item) => {
              const total = item.income + item.expense;
              const hasData = total > 0;

              return (
                <div
                  key={item.month}
                  className={`bg-white rounded-xl shadow p-4 flex flex-col items-center gap-2 border-t-4 ${
                    hasData ? "border-blue-400" : "border-gray-200"
                  }`}
                >
                  <h2 className="text-sm font-bold text-gray-600 tracking-widest">
                    {MONTH_NAMES[item.month - 1]}
                  </h2>

                  {hasData ? (
                    <div className="flex gap-2">
                      <MiniPie
                        value={item.expense}
                        total={total}
                        colors={COLORS.expense}
                        label="EXP"
                      />
                      <MiniPie
                        value={item.income}
                        total={total}
                        colors={COLORS.income}
                        label="INC"
                      />
                    </div>
                  ) : (
                    <div className="h-24 flex items-center justify-center text-xs text-gray-300">
                      No Data
                    </div>
                  )}

                  {hasData && (
                    <div
                      className={`text-xs font-bold mt-1 ${
                        item.income - item.expense >= 0
                          ? "text-green-600"
                          : "text-red-500"
                      }`}
                    >
                      Net: ₹{(item.income - item.expense).toLocaleString()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SummaryCards;
