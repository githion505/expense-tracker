import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const ExpenseTable = ({ selectedIds, setSelectedIds, sortOrder }) => {
  const [data, setData] = useState([]);
  const [limit, setLimit] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();

  const openExpense = (date) => {
    const formattedDate = formatDate(date);
    navigate(`/expenses/${formattedDate}`);
  };

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString("en-CA");
  };

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/expense")
      .then((res) => setData(res.data))
      .catch((err) => console.error(err));
  }, []);

  // ✅ Replace with this simpler function
  const getSortedData = () => {
    if (!sortOrder) return data;
    return [...data].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  };

  const sortedData = getSortedData();
  const totalPages = Math.ceil(sortedData.length / limit);
  const startIndex = (currentPage - 1) * limit;
  const paginatedData = sortedData.slice(startIndex, startIndex + limit);

  // 🔹 Toggle single checkbox
  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleSelectAll = () => {
    const currentPageIds = paginatedData.map((item) => item.id);

    const allSelected = currentPageIds.every((id) => selectedIds.includes(id));

    if (allSelected) {
      // Unselect only current page items
      setSelectedIds((prev) =>
        prev.filter((id) => !currentPageIds.includes(id)),
      );
    } else {
      // Add current page items (avoid duplicates)
      setSelectedIds((prev) => [...new Set([...prev, ...currentPageIds])]);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [sortOrder, limit]);

  return (
    <div className="border border-black bg-white rounded-lg shadow">
      <table className=" w-full ">
        <thead className="bg-purple-600 text-white rounded-lg">
          <tr>
            <th className="p-3 w-10 rounded-tl-lg">
              <input
                type="checkbox"
                checked={
                  paginatedData.length > 0 &&
                  paginatedData.every((item) => selectedIds.includes(item.id))
                }
                onChange={toggleSelectAll}
                className="cursor-pointer w-4 h-4"
              />
            </th>
            <th className="p-3 text-left">Date</th>
            <th className="p-3 text-left">Total Income</th>
            <th className="p-3 text-left">Total Expense</th>
            <th className="p-3 text-left rounded-tr-lg">Net Balance</th>
          </tr>
        </thead>

        <tbody>
          {paginatedData.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center p-4">
                No Expense Data Found
              </td>
            </tr>
          ) : (
            paginatedData.map((item) => (
              <tr
                key={item.id}
                className={`border-b cursor-pointer hover:bg-gray-100 ${
                  selectedIds.includes(item.id) ? "bg-purple-50" : ""
                }`}
              >
                <td
                  className="p-3 text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    className="cursor-pointer w-4 h-4"
                  />
                </td>
                <td className="p-3" onClick={() => openExpense(item.date)}>
                  {formatDate(item.date)}
                </td>
                <td
                  className="p-3 text-green-600"
                  onClick={() => openExpense(item.date)}
                >
                  ₹ {item.total_income}
                </td>
                <td
                  className="p-3 text-red-600"
                  onClick={() => openExpense(item.date)}
                >
                  ₹ {item.total_expense}
                </td>
                <td
                  className="p-3 font-semibold"
                  onClick={() => openExpense(item.date)}
                >
                  ₹ {item.net_balance}
                </td>
              </tr>
            ))
          )}
        </tbody>

        {/* 🔹 Footer with limit dropdown */}
        <tfoot>
          <tr>
            <td colSpan="5" className="px-4 py-3 border-t">
              <div className="flex items-center justify-between text-base text-black">
                {/* Left: Limit selector */}
                <div className="flex items-center gap-2">
                  <span>Limit</span>
                  <select
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="border border-black rounded px-2 py-1 text-base cursor-pointer focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white"
                  >
                    {[10, 20, 100, 2500].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <span>entries of {sortedData.length}</span>
                </div>

                {/* Right: Pagination controls */}
                <div className="flex items-center gap-1">
                  {/* First Page */}
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100 cursor-pointer"
                  >
                    &#171;
                  </button>

                  {/* Previous Page */}
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100 cursor-pointer"
                  >
                    &#8249;
                  </button>

                  {/* Page Number Buttons */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => {
                      // Show pages near current page to avoid overflow
                      return (
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - currentPage) <= 1
                      );
                    })
                    .reduce((acc, page, idx, arr) => {
                      // Insert "..." gap between non-consecutive pages
                      if (idx > 0 && page - arr[idx - 1] > 1) {
                        acc.push("...");
                      }
                      acc.push(page);
                      return acc;
                    }, [])
                    .map((page, idx) =>
                      page === "..." ? (
                        <span
                          key={`dots-${idx}`}
                          className="px-2 py-1 text-gray-400"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 py-1 rounded border cursor-pointer ${
                            currentPage === page
                              ? "bg-purple-600 text-white border-purple-600"
                              : "border-gray-300 hover:bg-gray-100"
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}

                  {/* Next Page */}
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(p + 1, totalPages))
                    }
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100 cursor-pointer"
                  >
                    &#8250;
                  </button>

                  {/* Last Page */}
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-2 py-1 rounded border border-gray-300 disabled:opacity-40 hover:bg-gray-100 cursor-pointer"
                  >
                    &#187;
                  </button>
                </div>
              </div>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default ExpenseTable;

{
  /* <span className="ml-auto text-gray-400">
  Showing {paginatedData.length} of {sortedData.length} entries
</span>; */
}
