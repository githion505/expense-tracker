const express = require("express");
const router = express.Router();
const expenseController = require("../controllers/expenseController");

// GET by date
router.get("/", expenseController.getAllExpenses);
router.get("/by-date/:date", expenseController.getExpenseByDate);
router.post("/save", expenseController.saveExpenseEntry);
// DELETE
router.delete("/item/:id", expenseController.deleteExpenseItem);
router.delete("/bulk-delete", expenseController.bulkDeleteExpenses);

// UPDATE
router.put("/entry/:id", expenseController.updateExpenseEntry);
router.get("/summary/monthly/:year", expenseController.getMonthlySummary);

module.exports = router;
