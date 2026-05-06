const db = require("../config/db");

exports.createMode = (req, res) => {
  const { mode_name } = req.body;

  if (!mode_name) {
    return res.status(400).json({ error: "Mode name is required" });
  }

  db.query(
    "INSERT INTO expense_modes (mode_name) VALUES (?)",
    [mode_name],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      // 🔹 Return the new mode id so frontend can auto-select it
      res.json({ id: result.insertId, mode_name });
    },
  );
};

// 🔹 Get all expense modes
exports.getAllModes = (req, res) => {
  db.query("SELECT * FROM expense_modes", (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(result);
  });
};

// 🔹 Bulk Delete modes
exports.bulkDeleteModes = (req, res) => {
  const { ids } = req.body;

  if (!ids || ids.length === 0) {
    return res.status(400).json({ error: "No IDs provided" });
  }

  db.query(
    "DELETE FROM expense_modes WHERE id IN (?)",
    [ids],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        message: "Deleted successfully",
        affectedRows: result.affectedRows,
      });
    },
  );
};

// UPDATE mode by id
exports.updateMode = (req, res) => {
  const { id } = req.params;
  const { mode_name } = req.body;

  if (!mode_name) {
    return res.status(400).json({ error: "Mode name is required" });
  }

  db.query(
    "UPDATE expense_modes SET mode_name = ? WHERE id = ?",
    [mode_name, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Mode updated successfully" });
    },
  );
};

// ✅ Delete mode by id
// exports.deleteMode = (req, res) => {
//   const { id } = req.params;

//   db.query("DELETE FROM expense_modes WHERE id = ?", [id], (err, result) => {
//     if (err) return res.status(500).json({ error: err.message });
//     res.json({ message: "Mode deleted successfully" });
//   });
// };

exports.deleteMode = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM expense_modes WHERE id = ?", [id], (err, result) => {
    if (err) {
      // 🔹 Foreign key constraint error code
      if (err.errno === 1451) {
        return res.status(400).json({
          error:
            "This mode is linked to existing expense entries. Please remove those entries first before deleting this mode.",
        });
      }
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: "Mode deleted successfully" });
  });
};
