import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import ExpenseTable from "../components/ExpenseTable";
import API from "../services/api";

const ExpenseList = () => {
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState([]);
  const [sortOrder, setSortOrder] = useState(null); 

  // 🔹 Delete selected entries
  const handleDelete = async () => {
    if (selectedIds.length === 0) return;

    const confirm = window.confirm(
      `Are you sure you want to delete ${selectedIds.length} entry(s)?`,
    );
    if (!confirm) return;

    try {
      await API.delete("/expense/bulk-delete", {
        data: { ids: selectedIds },
      });
      alert("Deleted Successfully!");
      setSelectedIds([]);
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Error deleting entries");
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Expense</h1>
          <Link
            to="/"
            className="text-gray-500 text-sm hover:text-violet-500 hover:underline transition duration-200"
          >
            Home / Expense
          </Link>
        </div>

        {/* 🔹 Right side buttons */}
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-600 hover:bg-gray-50 transition duration-300">
            Filter
          </button>
          {/* Single Toggle Sort Button */}
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            title={sortOrder === "asc" ? "Ascending" : "Descending"}
            className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-600 hover:bg-gray-50 transition duration-300"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M3 6h18M6 12h12M9 18h6" />
              {sortOrder === "asc" ? (
                <path d="M17 3l3 3-3 3" />
              ) : (
                <path d="M17 21l3-3-3-3" />
              )}
            </svg>
          </button>

          {/* Delete or New Expense Button */}
          {selectedIds.length > 0 ? (
            <button
              onClick={handleDelete}
              className="cursor-pointer bg-red-500 rounded-md text-white font-semibold transition duration-300 ease-in-out hover:bg-red-700 hover:ring-2 hover:ring-red-800 hover:shadow-xl hover:shadow-red-500 px-5 py-2"
            >
              🗑️ Delete ({selectedIds.length})
            </button>
          ) : (
            <button
              onClick={() => navigate("/expenses/new")}
              className="cursor-pointer bg-violet-500 rounded-md text-white font-semibold transition duration-300 ease-in-out hover:bg-violet-700 hover:ring-2 hover:ring-violet-800 hover:shadow-xl hover:shadow-violet-500 px-5 py-2"
            >
              + New Expense
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <ExpenseTable
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        sortOrder={sortOrder}
      />
    </div>
  );
};

export default ExpenseList;
