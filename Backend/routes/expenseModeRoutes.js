const express = require("express");
const router = express.Router();
const expenseModeController = require("../controllers/expenseModeController");

router.get("/", expenseModeController.getAllModes);
router.post("/", expenseModeController.createMode);
router.delete("/bulk-delete", expenseModeController.bulkDeleteModes);
router.put("/:id", expenseModeController.updateMode); // ✅ Add this
router.delete("/:id", expenseModeController.deleteMode); // ✅ Add this

module.exports = router;
