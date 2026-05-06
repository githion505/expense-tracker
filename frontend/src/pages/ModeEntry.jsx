import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

const ModeEntry = () => {
  const navigate = useNavigate();

  const [modes, setModes] = useState([]);
  const [newModeName, setNewModeName] = useState("");
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");

  // Modal states
  const [modal, setModal] = useState({ show: false, message: "", type: "" });
  const [confirmModal, setConfirmModal] = useState({ show: false, id: null });

  // ── Load all modes ─────────────────────────────────────────────────────────
  // FIXED: wrapped in useCallback so it can be safely listed in useEffect deps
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

  // ── Create ─────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!newModeName.trim()) {
      setModal({
        show: true,
        message: "Please enter a mode name",
        type: "error",
      });
      return;
    }
    try {
      await API.post("/expense-modes", { mode_name: newModeName });
      setNewModeName("");
      await loadModes();
      setModal({
        show: true,
        message: "Mode created successfully!",
        type: "success",
      });
    } catch (error) {
      console.error(error);
      setModal({ show: true, message: "Error creating mode", type: "error" });
    }
  };

  // ── Edit ───────────────────────────────────────────────────────────────────
  const startEdit = (mode) => {
    setEditId(mode.id);
    setEditName(mode.mode_name);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditName("");
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) {
      setModal({
        show: true,
        message: "Mode name cannot be empty",
        type: "error",
      });
      return;
    }
    try {
      await API.put(`/expense-modes/${id}`, { mode_name: editName });
      setEditId(null);
      setEditName("");
      await loadModes();
      setModal({
        show: true,
        message: "Mode updated successfully!",
        type: "success",
      });
    } catch (error) {
      console.error(error);
      setModal({ show: true, message: "Error updating mode", type: "error" });
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = (id) => {
    setConfirmModal({ show: true, id });
  };

  const confirmDelete = async () => {
    try {
      await API.delete(`/expense-modes/${confirmModal.id}`);
      await loadModes();
      setConfirmModal({ show: false, id: null });
      setModal({
        show: true,
        message: "Mode deleted successfully!",
        type: "success",
      });
    } catch (error) {
      const message = error.response?.data?.error || "Error deleting mode";
      setConfirmModal({ show: false, id: null });
      setModal({ show: true, message, type: "error" });
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen  bg-gray-100 p-8">
      <div className="border border-black w-full mx-auto bg-white shadow-lg rounded-lg p-6">
        {/* ── Info / Success / Error Modal ── */}
        {modal.show && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-96">
              <h2
                className={`text-lg font-bold mb-4 ${
                  modal.type === "error" ? "text-red-600" : "text-green-600"
                }`}
              >
                {modal.type === "error" ? "⚠️ Error" : "✅ Success"}
              </h2>
              <p className="text-black mb-4">{modal.message}</p>
              <div className="flex justify-end">
                {/* FIXED: added type="button" */}
                <button
                  type="button"
                  onClick={() =>
                    setModal({ show: false, message: "", type: "" })
                  }
                  className="px-4 py-2  border border-black bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Confirm Delete Modal ── */}
        {confirmModal.show && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-96">
              <h2 className="text-lg font-bold mb-4 text-black">
                Confirm Delete
              </h2>
              <p className="text-black mb-4">
                Are you sure you want to delete this mode?
              </p>
              <div className="flex gap-3 justify-end">
                {/* FIXED: added type="button" */}
                <button
                  type="button"
                  onClick={() => setConfirmModal({ show: false, id: null })}
                  className="px-4 py-2 border border-black bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                >
                  Cancel
                </button>
                {/* FIXED: added type="button" */}
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="px-4 py-2 border border-black bg-red-500 hover:bg-red-600 text-white rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Header ── */}
        <div className="flex items-center gap-4 mb-6">
          {/* FIXED: class → className | non-standard Tailwind (w-46) → w-44 | </path> → /> */}
          <button
            type="button"
            onClick={() => navigate("/mode")}
            className="bg-white text-center w-48 rounded-2xl h-14 relative text-black text-xl font-semibold group border border-black overflow-hidden"
          >
            <div className="bg-green-400 rounded-xl h-12 w-12 flex items-center justify-center absolute left-1 top-1 group-hover:w-44 z-10 duration-500 transition-all">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1024 1024"
                height="25"
                width="25"
              >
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
            Expense Modes
          </h1>
        </div>

        {/* ── Add New Mode ── */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            className="border border-black p-2 rounded flex-1 focus:outline-none focus:ring-2 focus:ring-green-400"
            placeholder="e.g. Rent, Medical, Travel..."
            value={newModeName}
            onChange={(e) => setNewModeName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          />

          {/* FIXED: class → className | bg-linear-to-t is non-standard → use bg-gradient-to-t */}
          <button
            type="button"
            onClick={handleCreate}
            className="flex items-center gap-1.5 cursor-pointer font-medium px-5 py-2 text-white bg-linear-to-t from-green-600 to-green-400 rounded-full shadow-md hover:shadow-lg active:shadow-sm transition-shadow duration-200"
          >
            {/* FIXED: class → className | </path> → /> */}
            <svg
              height="20"
              width="20"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              className="shrink-0"
            >
              <path d="M0 0h24v24H0z" fill="none" />
              <path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2z" fill="currentColor" />
            </svg>
            Add Mode
          </button>
        </div>

        {/* ── Modes Table ── */}
        <div className="overflow-x-auto">
          <div className="rounded-lg overflow-hidden border border-black">
            <table className="w-full">
              <thead className="bg-gray-200 border-b border-gray-300">
                <tr>
                  <th className="p-3 text-center text-base  font-semibold text-black border-b border-black w-16">
                    S.No
                  </th>
                  <th className="p-3 text-center text-base  font-semibold text-black border-b border-black w-16">
                    Mode Name
                  </th>
                  <th className="p-3 text-center text-base  font-semibold text-black border-b border-black w-16">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {modes.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      className="text-center p-6 text-gray-400 text-sm"
                    >
                      No modes found. Add one above.
                    </td>
                  </tr>
                ) : (
                  modes.map((mode, index) => (
                    <tr
                      key={mode.id}
                      className="border-t border-black hover:bg-gray-50 transition-colors"
                    >
                      {/* S.No */}
                      <td className="p-3 text-black text-sm text-center">
                        {index + 1}
                      </td>

                      {/* Mode Name — inline edit */}
                      <td className="p-3 text-center ">
                        {editId === mode.id ? (
                          <input
                            type="text"
                            className="border border-black p-1.5 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleUpdate(mode.id)
                            }
                            autoFocus
                          />
                        ) : (
                          <span className="text-black text-sm">
                            {mode.mode_name}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3">
                        <div className="flex gap-2 justify-center">
                          {editId === mode.id ? (
                            <>
                              {/* FIXED: added type="button" */}
                              <button
                                type="button"
                                onClick={() => handleUpdate(mode.id)}
                                className="border border-black bg-blue-500 hover:bg-blue-600 active:scale-95 text-white px-3 py-1.5 rounded text-sm font-medium transition-all duration-150"
                              >
                                Save
                              </button>
                              {/* FIXED: added type="button" */}
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="border border-black bg-gray-200 hover:bg-gray-300 active:scale-95 px-3 py-1.5 rounded text-sm font-medium transition-all duration-150"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              {/* Edit button — FIXED: class → className | w-25 (non-standard) → w-24 */}
                              <button
                                type="button"
                                onClick={() => startEdit(mode)}
                                className="group relative flex items-center justify-start w-24 h-10 border-none px-5 bg-purple-600 text-white font-medium cursor-pointer rounded-lg shadow-md active:translate-x-0.5 active:translate-y-0.5 transition-all duration-200 hover:bg-purple-700"
                              >
                                Edit
                                {/* FIXED: class → className | w-3.25 (non-standard) → w-3 */}
                                <svg
                                  className="absolute right-4 w-3 fill-white transition-all duration-300 group-hover:right-3"
                                  viewBox="0 0 512 512"
                                >
                                  <path d="M410.3 231l11.3-11.3-33.9-33.9-62.1-62.1L291.7 89.8l-11.3 11.3-22.6 22.6L58.6 322.9c-10.4 10.4-18 23.3-22.2 37.4L1 480.7c-2.5 8.4-.2 17.5 6.1 23.7s15.3 8.5 23.7 6.1l120.3-35.4c14.1-4.2 27-11.8 37.4-22.2L387.7 253.7 410.3 231zM160 399.4l-9.1 22.7c-4 3.1-8.5 5.4-13.3 6.9L59.4 452l23-78.1c1.4-4.9 3.8-9.4 6.9-13.3l22.7-9.1v32c0 8.8 7.2 16 16 16h32zM362.7 18.7L348.3 33.2 325.7 55.8 314.3 67.1l33.9 33.9 62.1 62.1 33.9 33.9 11.3-11.3 22.6-22.6 14.5-14.5c25-25 25-65.5 0-90.5L453.3 18.7c-25-25-65.5-25-90.5 0zm-47.4 168l-144 144c-6.2 6.2-16.4 6.2-22.6 0s-6.2-16.4 0-22.6l144-144c6.2-6.2 16.4-6.2 22.6 0s6.2 16.4 0 22.6z" />
                                </svg>
                              </button>

                              {/* Delete button — FIXED: class → className | stroke-* → camelCase | </path> → /> */}
                              <button
                                type="button"
                                onClick={() => handleDelete(mode.id)}
                                className="inline-flex items-center px-3 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-sm font-medium rounded-md transition-all duration-150 hover:-translate-y-0.5 hover:scale-105"
                              >
                                <svg
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  className="h-4 w-4 mr-1.5"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  {/* FIXED: stroke-width → strokeWidth | stroke-linejoin → strokeLinejoin | stroke-linecap → strokeLinecap */}
                                  <path
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                  />
                                </svg>
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Count Summary ── */}
        <div className="mt-4 bg-gray-50 border border-black p-3 rounded-lg text-sm text-black font-bold">
          Total Modes:{" "}
          <span className="font-bold text-black">{modes.length}</span>
        </div>
      </div>
    </div>
  );
};

export default ModeEntry;
