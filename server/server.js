
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/readings", require("./routes/readingRoutes"));

app.use("/api/reports", require("./routes/reportRoutes"));

app.get("/", (req, res) => {
  res.json({ message: "Sweety API is running!" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
