import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

const ExpenseEntry = () => {
  const { date } = useParams();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(date || "");
  const [items, setItems] = useState([]);
  const [entryId, setEntryId] = useState(null);
  const [modes, setModes] = useState([]);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [newModeName, setNewModeName] = useState("");
  const [activeRowIndex, setActiveRowIndex] = useState(null);

  // ── Fetch expense modes ────────────────────────────────────────────────────
  const loadModes = useCallback(async () => {
    try {
      const res = await API.get("/expense-modes");
      setModes(res.data);
    } catch (error) {
      console.error("Error loading modes:", error);
    }
  }, []);

  useEffect(() => {
    void loadModes();
  }, [loadModes]);

  // ── Load existing expense by date ──────────────────────────────────────────
  useEffect(() => {
    const loadExpense = async () => {
      if (!date) return;
      try {
        const res = await API.get(`/expense/by-date/${date}`);
        if (res?.data?.exists) {
          setEntryId(res.data.data.id);
          setItems(res.data.data.items);
        } else {
          setItems([]);
        }
      } catch (error) {
        console.error("Error loading expense:", error);
      }
    };
    loadExpense();
  }, [date]);

  // ── Row handlers ───────────────────────────────────────────────────────────
  const addRow = () => {
    setItems((prev) => [
      ...prev,
      {
        name: "",
        amount: "",
        payment_method: "Cash",
        type: "Expense",
        expense_mode_id: "",
      },
    ]);
  };

  // FIXED: use functional update + spread to avoid mutating state directly
  const handleChange = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)),
    );
  };

  const removeRow = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // ── Mode dropdown ──────────────────────────────────────────────────────────
  const handleModeChange = (index, value) => {
    if (value === "__create__") {
      setActiveRowIndex(index);
      setShowModal(true);
    } else {
      handleChange(index, "expense_mode_id", value);
    }
  };

  const handleCreateMode = async () => {
    if (!newModeName.trim()) {
      alert("Please enter a mode name");
      return;
    }
    try {
      const res = await API.post("/expense-modes", { mode_name: newModeName });
      await loadModes();
      handleChange(activeRowIndex, "expense_mode_id", res.data.id);
      setShowModal(false);
      setNewModeName("");
      setActiveRowIndex(null);
    } catch (error) {
      console.error(error);
      alert("Error creating mode");
    }
  };

  // FIXED: also resets activeRowIndex on cancel
  const handleModalCancel = () => {
    setShowModal(false);
    setNewModeName("");
    setActiveRowIndex(null);
  };

  // ── Computed totals ────────────────────────────────────────────────────────
  const totalIncome = items.reduce(
    (sum, item) =>
      item.type === "Income" ? sum + (Number(item.amount) || 0) : sum,
    0,
  );
  const totalExpense = items.reduce(
    (sum, item) =>
      item.type === "Expense" ? sum + (Number(item.amount) || 0) : sum,
    0,
  );
  const netBalance = totalIncome - totalExpense;

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!selectedDate || items.length === 0) {
      alert("Please select a date and add at least one item");
      return;
    }
    try {
      let response;
      if (entryId) {
        response = await API.put(`/expense/entry/${entryId}`, {
          date: selectedDate,
          items,
        });
      } else {
        response = await API.post("/expense/save", {
          date: selectedDate,
          items,
        });
      }
      alert("Saved Successfully!");
      console.log(response.data);
    } catch (error) {
      console.error(error);
      alert("Error saving data");
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className=" border border-black max-w-6xl mx-auto bg-white shadow-lg rounded-lg p-6 ">
        {/* ── Create Mode Modal ── */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-96">
              <h2 className="text-lg font-bold mb-4 text-black">
                Create New Mode
              </h2>

              <label className="block mb-1 font-medium text-black">
                Mode Name
              </label>
              <input
                type="text"
                className="border border-black p-2 rounded w-full mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="e.g. Rent, Medical, Travel..."
                value={newModeName}
                onChange={(e) => setNewModeName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateMode()}
                autoFocus
              />

              <div className="flex gap-3 justify-end">
                {/* FIXED: added type="button" */}
                <button
                  type="button"
                  onClick={handleModalCancel}
                  className="border border-black px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                >
                  Cancel
                </button>
                {/* FIXED: added type="button" */}
                <button
                  type="button"
                  onClick={handleCreateMode}
                  className=" border border-black px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
                >
                  Save Mode
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Header ── */}
        <div className="flex items-center gap-4 mb-6">
          {/* FIXED: class → className | non-standard Tailwind classes replaced */}
          <button
            type="button"
            onClick={() => navigate("/expenses")}
            className="bg-white text-center w-48 rounded-2xl h-14 relative text-black text-xl font-semibold group border border-black overflow-hidden"
          >
            <div className="bg-green-400 rounded-xl h-12 w-12 flex items-center justify-center absolute left-1 top-1 group-hover:w-44 z-10 duration-500 transition-all">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1024 1024"
                height="25"
                width="25"
              >
                {/* FIXED: </path> → self-closing /> */}
                <path
                  d="M224 480h640a32 32 0 1 1 0 64H224a32 32 0 0 1 0-64z"
                  fill="#000000"
                />
                <path
                  d="m237.248 512 265.408 265.344a32 32 0 0 1-45.312 45.312l-288-288a32 32 0 0 1 0-45.312l288-288a32 32 0 1 1 45.312 45.312L237.248 512z"
                  fill="#000000"
                />
              </svg>
            </div>
            <p className="translate-x-4 relative z-0">Go Back</p>
          </button>

          <h1 className="text-2xl font-bold text-gray-700 pl-50">
            Expense Entry
          </h1>
        </div>

        {/* ── Date Picker ── */}
        <div className="mb-6">
          <label className="block mb-2 font-medium text-gray-700">
            Select Date
          </label>
          {/* FIXED: disabled={date} → disabled={!!date} (always a boolean) */}
          <input
            type="date"
            className="border border-black p-2 rounded w-60 focus:outline-none focus:ring-2 focus:ring-green-400"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            disabled={!!date}
          />
        </div>

        {/* ── Table ── */}
        <div className="overflow-x-auto">
          <div className="rounded-lg overflow-hidden border border-black">
            <table className="w-full">
              <thead className="bg-gray-200 border-b border-gray-300">
                <tr>
                  {[
                    "Name",
                    "Amount (₹)",
                    "Payment",
                    "Type",
                    "Mode",
                    "Action",
                  ].map((col) => (
                    <th
                      key={col}
                      className="p-3 text-sm font-semibold text-black text-center border-b border-black"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-6 text-center text-gray-400 text-sm"
                    >
                      No items yet. Click "Add Row" to get started.
                    </td>
                  </tr>
                ) : (
                  items.map((item, index) => (
                    <tr
                      key={index}
                      className="text-center border-t border-black hover:bg-gray-50 transition-colors "
                    >
                      {/* Name */}
                      <td className="p-2">
                        <input
                          type="text"
                          className="border border-black p-1.5 rounded w-36 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                          placeholder="Description"
                          value={item.name}
                          onChange={(e) =>
                            handleChange(index, "name", e.target.value)
                          }
                        />
                      </td>

                      {/* Amount — FIXED: added min="0" */}
                      <td className="p-2">
                        <input
                          type="number"
                          min="0"
                          className="border border-black p-1.5 rounded w-28 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                          placeholder="0.00"
                          value={item.amount}
                          onChange={(e) =>
                            handleChange(index, "amount", e.target.value)
                          }
                        />
                      </td>

                      {/* Payment Method */}
                      <td className="p-2">
                        <select
                          className="border border-black p-1.5 rounded w-24 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                          value={item.payment_method}
                          onChange={(e) =>
                            handleChange(
                              index,
                              "payment_method",
                              e.target.value,
                            )
                          }
                        >
                          <option value="Cash">Cash</option>
                          <option value="GPay">GPay</option>
                        </select>
                      </td>

                      {/* Type */}
                      <td className="p-2">
                        <select
                          className="border border-black p-1.5 rounded w-28 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                          value={item.type}
                          onChange={(e) =>
                            handleChange(index, "type", e.target.value)
                          }
                        >
                          <option value="Expense">Expense</option>
                          <option value="Income">Income</option>
                        </select>
                      </td>

                      {/* Mode */}
                      <td className="p-2">
                        <select
                          className="border border-black p-1.5 rounded w-36 focus:outline-none focus:ring-2 focus:ring-green-400 text-sm"
                          value={item.expense_mode_id}
                          onChange={(e) =>
                            handleModeChange(index, e.target.value)
                          }
                        >
                          <option value="">-- Select Mode --</option>
                          {modes.map((mode) => (
                            <option key={mode.id} value={mode.id}>
                              {mode.mode_name}
                            </option>
                          ))}
                          <option value="__create__">➕ Create New Mode</option>
                        </select>
                      </td>

                      {/* Delete — FIXED: class → className | stroke-* → camelCase */}
                      <td className="p-2">
                        <button
                          type="button"
                          onClick={() => removeRow(index)}
                          className="inline-flex items-center px-3 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-sm font-medium rounded-md transition-all duration-150 hover:-translate-y-0.5 hover:scale-105"
                        >
                          <svg
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-4 w-4 mr-1.5"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            {/* FIXED: stroke-width → strokeWidth | stroke-linejoin → strokeLinejoin | stroke-linecap → strokeLinecap | </path> → /> */}
                            <path
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              strokeWidth="2"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                          </svg>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Add Row — FIXED: class → className | non-standard Tailwind removed | type="button" added | strokeWidth camelCase ── */}
        <div className="mt-4">
          <button
            type="button"
            onClick={addRow}
            className="group flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 active:scale-95 text-white font-semibold rounded-md transition-all duration-200 border border-green-700"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              stroke="#fff"
              fill="none"
            >
              {/* FIXED: </line> → self-closing /> */}
              <line y2="19" y1="5" x2="12" x1="12" />
              <line y2="12" y1="12" x2="19" x1="5" />
            </svg>
            Add Row
          </button>
        </div>

        {/* ── Summary — FIXED: .toFixed(2) prevents floating point display bugs ── */}
        <div className="mt-6 bg-gray-50 border border-black p-4 rounded-lg">
          <div className="grid grid-cols-3 text-center font-bold">
            <div>
              <p className="text-xs text-black uppercase tracking-wide mb-1">
                Total Income
              </p>
              <p className="text-lg font-semibold text-green-600">
                ₹ {totalIncome.toFixed(2)}
              </p>
            </div>

            <div>
              <p className="text-xs text-black uppercase tracking-wide mb-1">
                Total Expense
              </p>
              <p className="text-lg font-semibold text-red-500">
                ₹ {totalExpense.toFixed(2)}
              </p>
            </div>

            <div>
              <p className="text-xs text-black uppercase tracking-wide mb-1">
                Net Balance
              </p>
              <p
                className={`text-lg font-bold ${
                  netBalance < 0 ? "text-red-600" : "text-green-600"
                }`}
              >
                ₹ {netBalance.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* ── Save — FIXED: added type="button" ── */}
        <div className="mt-6">
          <button
            type="button"
            onClick={handleSave}
            className="bg-green-600 hover:bg-green-700 active:scale-95 text-white px-6 py-2 rounded-md font-semibold transition-all duration-150"
          >
            Save Entry
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpenseEntry;
