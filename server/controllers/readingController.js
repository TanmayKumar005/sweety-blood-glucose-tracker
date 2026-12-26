
const pool = require("../config/db");

const VALID_SLOTS = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner"
];

function validateReading({ reading_date, time_slot, glucose_value }) {
  if (
  glucose_value === undefined ||
  glucose_value === null ||
  glucose_value === ""
) {
  return "Please enter a glucose value.";
}

if (!reading_date || !time_slot) {
  return "All fields are required.";
}

  if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
    return "Please provide a valid date.";
  }

  const date = new Date(`${reading_date}T00:00:00Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== reading_date
  ) {
    return "Please provide a valid date.";
  }

  if (!VALID_SLOTS.includes(time_slot)) {
    return "Please select a valid time slot.";
  }

  const value = Number(glucose_value);

  if (!Number.isInteger(value) || value < 40 || value > 600) {
    return "Value must be between 40 and 600 mg/dl.";
  }

  return null;
}

async function isFutureDate(date) {
  const result = await pool.query(
    "SELECT $1::date > CURRENT_DATE AS is_future",
    [date]
  );
  return result.rows[0].is_future;
}

// ADD READING
exports.addReading = async (req, res) => {
  try {
    const { reading_date, time_slot, glucose_value } = req.body;

    const validationError = validateReading(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (await isFutureDate(reading_date)) {
      return res.status(400).json({ message: "Date cannot be in the future." });
    }

    const duplicate = await pool.query(
      `SELECT id FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3`,
      [req.user.id, reading_date, time_slot]
    );

    if (duplicate.rows.length) {
      return res.status(409).json({
        message: `You already have an ${time_slot} reading for this date.`
      });
    }

    const count = await pool.query(
      `SELECT COUNT(*)::int AS total FROM readings
       WHERE user_id = $1 AND reading_date = $2`,
      [req.user.id, reading_date]
    );

    if (count.rows[0].total >= 4) {
      return res.status(400).json({
        message: "You can add only 4 readings per day."
      });
    }

    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, glucose_value)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [req.user.id, reading_date, time_slot, Number(glucose_value)]
    );

    res.status(201).json({
      message: "Reading added successfully.",
      reading: result.rows[0]
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date."
      });
    }

    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

// GET ALL READINGS FOR LOGGED-IN USER
exports.getReadings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC,
       CASE time_slot
         WHEN 'Morning (fasting)' THEN 1
         WHEN 'After breakfast' THEN 2
         WHEN 'After lunch' THEN 3
         WHEN 'After dinner' THEN 4
       END`,
      [req.user.id]
    );

    res.json({ readings: result.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

// UPDATE READING
exports.updateReading = async (req, res) => {
  try {
    const { id } = req.params;
    const { reading_date, time_slot, glucose_value } = req.body;

    const validationError = validateReading(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (await isFutureDate(reading_date)) {
      return res.status(400).json({ message: "Date cannot be in the future." });
    }

    const existing = await pool.query(
      "SELECT id FROM readings WHERE id = $1 AND user_id = $2",
      [id, req.user.id]
    );

    if (!existing.rows.length) {
      return res.status(404).json({ message: "Reading not found." });
    }

    const duplicate = await pool.query(
      `SELECT id FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND time_slot = $3
       AND id <> $4`,
      [req.user.id, reading_date, time_slot, id]
    );

    if (duplicate.rows.length) {
      return res.status(409).json({
        message: `You already have an ${time_slot} reading for this date.`
      });
    }

    const count = await pool.query(
      `SELECT COUNT(*)::int AS total FROM readings
       WHERE user_id = $1 AND reading_date = $2 AND id <> $3`,
      [req.user.id, reading_date, id]
    );

    if (count.rows[0].total >= 4) {
      return res.status(400).json({
        message: "You can add only 4 readings per day."
      });
    }

    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1, time_slot = $2, glucose_value = $3
       WHERE id = $4 AND user_id = $5
       RETURNING *`,
      [reading_date, time_slot, Number(glucose_value), id, req.user.id]
    );

    res.json({
      message: "Reading updated successfully.",
      reading: result.rows[0]
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "A reading already exists for this time slot and date."
      });
    }

    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};

// DELETE READING
exports.deleteReading = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM readings
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: "Reading not found." });
    }

    res.json({ message: "Reading deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error." });
  }
};
