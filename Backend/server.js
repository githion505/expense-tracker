const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db"); // 👈 ADD THIS
const expenseRoutes = require("./routes/expenseRoutes");
const expenseModeRoutes = require("./routes/expenseModeRoutes"); // 🔹 ADD

const app = express();

app.use(cors());
app.use(express.json());

// 🔹 Test Route
app.get("/", (req, res) => {
  res.send("Expense Tracker API Running");
});

// Routes
app.use("/api/expense", expenseRoutes);
app.use("/api/expense-modes", expenseModeRoutes); // 🔹 ADD THIS

// 🔹 Test Database Connection
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Database connected successfully");
    connection.release();
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
