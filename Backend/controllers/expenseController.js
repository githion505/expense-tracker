const db = require("../config/db");

// GET expense by date
exports.getExpenseByDate = (req, res) => {
  const { date } = req.params;

  // 1️⃣ Check if parent record exists
  const parentQuery = "SELECT * FROM expense_entry WHERE date = ?";

  db.query(parentQuery, [date], (err, parentResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    // If no record found
    if (parentResult.length === 0) {
      return res.json({
        exists: false,
        message: "No entry found for this date",
        data: {
          date,
          total_income: 0,
          total_expense: 0,
          net_balance: 0,
          items: [],
        },
      });
    }

    const parent = parentResult[0];

    // 2️⃣ Get child items
    const childQuery = `
      SELECT ei.*, em.mode_name 
      FROM expense_items ei
      LEFT JOIN expense_modes em 
      ON ei.expense_mode_id = em.id
      WHERE ei.expense_entry_id = ?
    `;

    db.query(childQuery, [parent.id], (err, childResult) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      return res.json({
        exists: true,
        data: {
          ...parent,
          items: childResult,
        },
      });
    });
  });
};

// GET all the expense
exports.getAllExpenses = (req, res) => {
  const query = "SELECT * FROM expense_entry ORDER BY date DESC";

  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(result);
  });
};

// SAVE expense entry
exports.saveExpenseEntry = (req, res) => {
  const { date, items } = req.body;

  if (!date || !items || items.length === 0) {
    return res.status(400).json({ message: "Date and items are required" });
  }

  // 1️⃣ Check if parent exists
  const checkParentQuery = "SELECT * FROM expense_entry WHERE date = ?";

  db.query(checkParentQuery, [date], (err, parentResult) => {
    if (err) return res.status(500).json({ error: err.message });

    const processItems = (parentId) => {
      // 2️⃣ Insert child items
      const insertQuery = `
        INSERT INTO expense_items
        (expense_entry_id, name, amount, payment_method, type, expense_mode_id)
        VALUES ?
      `;

      const values = items.map((item) => [
        parentId,
        item.name,
        item.amount,
        item.payment_method,
        item.type,
        item.expense_mode_id,
      ]);

      db.query(insertQuery, [values], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // 3️⃣ Recalculate totals
        const totalQuery = `
          SELECT 
            SUM(CASE WHEN type = 'Income' THEN amount ELSE 0 END) AS total_income,
            SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) AS total_expense
          FROM expense_items
          WHERE expense_entry_id = ?
        `;

        db.query(totalQuery, [parentId], (err, totalResult) => {
          if (err) return res.status(500).json({ error: err.message });

          const totalIncome = totalResult[0].total_income || 0;
          const totalExpense = totalResult[0].total_expense || 0;
          const netBalance = totalIncome - totalExpense;

          // 4️⃣ Update parent totals
          const updateQuery = `
            UPDATE expense_entry
            SET total_income = ?, total_expense = ?, net_balance = ?
            WHERE id = ?
          `;

          db.query(
            updateQuery,
            [totalIncome, totalExpense, netBalance, parentId],
            (err) => {
              if (err) return res.status(500).json({ error: err.message });

              return res.json({
                message: "Expense saved successfully",
                total_income: totalIncome,
                total_expense: totalExpense,
                net_balance: netBalance,
              });
            },
          );
        });
      });
    };

    // If parent exists
    if (parentResult.length > 0) {
      processItems(parentResult[0].id);
    } else {
      // Insert parent first
      const insertParentQuery = `
        INSERT INTO expense_entry (date)
        VALUES (?)
      `;

      db.query(insertParentQuery, [date], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });

        processItems(result.insertId);
      });
    }
  });
};

// DELETE expense item
exports.deleteExpenseItem = (req, res) => {
  const { id } = req.params;

  // 1️⃣ Get parent id first
  const getItemQuery =
    "SELECT expense_entry_id FROM expense_items WHERE id = ?";

  db.query(getItemQuery, [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });

    if (result.length === 0) {
      return res.status(404).json({ message: "Item not found" });
    }

    const parentId = result[0].expense_entry_id;

    // 2️⃣ Delete item
    db.query("DELETE FROM expense_items WHERE id = ?", [id], (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // 3️⃣ Recalculate totals
      recalculateTotals(parentId, res);
    });
  });
};

exports.bulkDeleteExpenses = (req, res) => {
  const { ids } = req.body;

  if (!ids || ids.length === 0) {
    return res.status(400).json({ error: "No IDs provided" });
  }

  // 🔹 Delete items first (foreign key), then entries
  db.query(
    "DELETE FROM expense_items WHERE expense_entry_id IN (?)",
    [ids],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      db.query("DELETE FROM expense_entry WHERE id IN (?)", [ids], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Deleted successfully" });
      });
    },
  );
};

// UPDATE expense item
// exports.updateExpenseItem = (req, res) => {
//   const { id } = req.params;
//   const { name, amount, payment_method, type, expense_mode_id } = req.body;

//   const updateQuery = `
//     UPDATE expense_items
//     SET name = ?, amount = ?, payment_method = ?, type = ?, expense_mode_id = ?
//     WHERE id = ?
//   `;

//   db.query(
//     updateQuery,
//     [name, amount, payment_method, type, expense_mode_id, id],
//     (err) => {
//       if (err) return res.status(500).json({ error: err.message });

//       // Get parent ID
//       db.query(
//         "SELECT expense_entry_id FROM expense_items WHERE id = ?",
//         [id],
//         (err, result) => {
//           if (err) return res.status(500).json({ error: err.message });

//           const parentId = result[0].expense_entry_id;

//           recalculateTotals(parentId, res);
//         },
//       );
//     },
//   );
// };

exports.updateExpenseEntry = (req, res) => {
  const { id } = req.params; // entry id
  const { date, items } = req.body;

  // 🔹 Step 1: Delete ALL existing items for this entry
  db.query(
    "DELETE FROM expense_items WHERE expense_entry_id = ?",
    [id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });

      // 🔹 Step 2: Re-insert the current items (only the ones not deleted)
      if (items.length === 0) {
        return res.json({ message: "All items deleted successfully" });
      }

      const insertQuery = `
        INSERT INTO expense_items (expense_entry_id, name, amount, payment_method, type, expense_mode_id)
        VALUES ?
      `;

      const values = items.map((item) => [
        id,
        item.name,
        item.amount,
        item.payment_method,
        item.type,
        item.expense_mode_id || null,
      ]);

      db.query(insertQuery, [values], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        recalculateTotals(id, res);
      });
    },
  );
};

exports.getMonthlySummary = (req, res) => {
  const { year } = req.params;

  db.query(
    `SELECT 
      MONTH(e.date) AS month,
      ei.type,
      SUM(ei.amount) AS total
     FROM expense_entry e
     JOIN expense_items ei ON e.id = ei.expense_entry_id
     WHERE YEAR(e.date) = ?
     GROUP BY MONTH(e.date), ei.type
     ORDER BY month ASC`,
    [year],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });

      // Build structured response for all 12 months
      const months = Array.from({ length: 12 }, (_, i) => ({
        month: i + 1,
        income: 0,
        expense: 0,
      }));

      result.forEach((row) => {
        const idx = row.month - 1;
        if (row.type === "Income") months[idx].income = Number(row.total);
        if (row.type === "Expense") months[idx].expense = Number(row.total);
      });

      res.json(months);
    }
  );
};



const recalculateTotals = (parentId, res) => {
  const totalQuery = `
    SELECT 
      SUM(CASE WHEN type = 'Income' THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type = 'Expense' THEN amount ELSE 0 END) AS total_expense
    FROM expense_items
    WHERE expense_entry_id = ?
  `;

  db.query(totalQuery, [parentId], (err, totalResult) => {
    if (err) return res.status(500).json({ error: err.message });

    const totalIncome = totalResult[0].total_income || 0;
    const totalExpense = totalResult[0].total_expense || 0;
    const netBalance = totalIncome - totalExpense;

    const updateQuery = `
      UPDATE expense_entry
      SET total_income = ?, total_expense = ?, net_balance = ?
      WHERE id = ?
    `;

    db.query(
      updateQuery,
      [totalIncome, totalExpense, netBalance, parentId],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });

        return res.json({
          message: "Operation successful",
          total_income: totalIncome,
          total_expense: totalExpense,
          net_balance: netBalance,
        });
      },
    );
  });
};
