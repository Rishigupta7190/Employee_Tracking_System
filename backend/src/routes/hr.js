const express = require("express");
const router = express.Router();

// Get list of employees (stub)
router.get("/employees", (req, res) => {
  res.json([
    { id: 1, name: "Alice", status: "active" },
    { id: 2, name: "Bob", status: "idle" }
  ]);
});

// Get employee by ID (stub)
router.get("/employees/:id", (req, res) => {
  const { id } = req.params;
  res.json({ id, name: "Stub Employee", status: "active" });
});

module.exports = router;
