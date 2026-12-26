
const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const {
  addReading,
  getReadings,
  updateReading,
  deleteReading
} = require("../controllers/readingController");

router.use(auth);

router.post("/", addReading);
router.get("/", getReadings);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);

module.exports = router;
