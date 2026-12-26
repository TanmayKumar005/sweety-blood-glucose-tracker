
require("dotenv").config();
const pool = require("./config/db");
const bcrypt = require("bcryptjs");

async function seed() {
  try {
    const name = "Demo User";
    const email = "demo@sweety.com";
    const password = "test123456";

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await pool.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [name, email, hashedPassword]
    );

    const userId = userResult.rows[0].id;

    const readings = [
      ["2026-12-26", "Morning (fasting)", 110],
      ["2026-12-26", "After breakfast", 145],
      ["2026-12-26", "After lunch", 135],
      ["2026-12-26", "After dinner", 120]
    ];

    for (const [date, slot, value] of readings) {
      await pool.query(
        `INSERT INTO readings
         (user_id, reading_date, time_slot, glucose_value)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (user_id, reading_date, time_slot)
         DO NOTHING`,
        [userId, date, slot, value]
      );
    }

    console.log("Seed completed successfully!");
    console.log("Email:", email);
    console.log("Password:", password);
  } catch (error) {
    console.error("Seed error:", error);
  } finally {
    await pool.end();
  }
}

seed();
