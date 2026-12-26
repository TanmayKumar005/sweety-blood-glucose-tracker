
const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const { getReport } = require("../controllers/reportController");

router.use(auth);

router.get("/:type", getReport);

module.exports = router;
