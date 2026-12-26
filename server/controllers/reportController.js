
const pool = require("../config/db");

exports.getReport = async (req, res) => {
  try {
    const { type } = req.params;
    const selectedDate = req.query.date;

    const date = selectedDate || (
      await pool.query("SELECT CURRENT_DATE::text AS today")
    ).rows[0].today;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: "Invalid report date." });
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({ message: "Invalid report date." });
    }

    let startDate;
    let endDate;

    if (type === "daily") {
      startDate = date;
      endDate = new Date(parsedDate.getTime() + 86400000)
        .toISOString().slice(0, 10);
    } else if (type === "mtd") {
      startDate = `${date.slice(0, 7)}-01`;
      endDate = new Date(parsedDate.getTime() + 86400000)
        .toISOString().slice(0, 10);
    } else if (type === "monthly") {
      const year = Number(date.slice(0, 4));
      const month = Number(date.slice(5, 7));

      startDate = new Date(Date.UTC(year, month - 2, 1))
        .toISOString().slice(0, 10);

      endDate = new Date(Date.UTC(year, month - 1, 1))
        .toISOString().slice(0, 10);
    } else {
      return res.status(400).json({
        message: "Invalid report type. Use daily, mtd or monthly."
      });
    }

    const statsResult = await pool.query(
      `SELECT
         MAX(glucose_value) AS highest,
         MIN(glucose_value) AS lowest,
         ROUND(AVG(glucose_value)::numeric, 1) AS average,
         COUNT(*)::int AS count
       FROM readings
       WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date < $3`,
      [req.user.id, startDate, endDate]
    );

    const readingsResult = await pool.query(
      `SELECT id, reading_date, time_slot, glucose_value
       FROM readings
       WHERE user_id = $1
       AND reading_date >= $2
       AND reading_date < $3
       ORDER BY reading_date ASC,
       CASE time_slot
         WHEN 'Morning (fasting)' THEN 1
         WHEN 'After breakfast' THEN 2
         WHEN 'After lunch' THEN 3
         WHEN 'After dinner' THEN 4
       END`,
      [req.user.id, startDate, endDate]
    );

    res.json({
      reportType: type,
      startDate,
      endDate: new Date(
        new Date(`${endDate}T00:00:00Z`).getTime() - 86400000
      ).toISOString().slice(0, 10),
      stats: statsResult.rows[0],
      readings: readingsResult.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not generate report." });
  }
};
