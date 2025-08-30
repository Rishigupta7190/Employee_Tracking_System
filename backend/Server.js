// backend/server.js
const express = require("express");
const path = require("path");
const app = express();

app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public"))); 
// put employee.html, hr.html, style.css inside /public

app.listen(4000, () => console.log("Server running on port 4000"));
