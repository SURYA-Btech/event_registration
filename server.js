const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

pool.connect()
  .then(() => console.log("✅ PostgreSQL Connected"))
  .catch(err => console.error("❌ DB Error:", err.message));

app.post("/register", async (req, res) => {
  const { student_id, name, email, password } = req.body;

  try {
    await pool.query(
      "INSERT INTO users (student_id, name, email, password) VALUES ($1, $2, $3, $4)",
      [student_id, name, email, password]
    );

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1 AND password=$2",
      [email, password]
    );

    if (result.rows.length > 0) {
      res.json({ success: true, user: result.rows[0] });
    } else {
      res.json({ success: false });
    }
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});
app.get("/events", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM events");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/user-registrations/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const result = await pool.query(
      "SELECT e.*, r.user_id, r.student_id, r.name, r.department, r.section, r.year, r.email, r.mobile, r.timestamp FROM events e JOIN registrations r ON e.event_id = r.event_id WHERE r.email = $1",
      [email]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/register-event", async (req, res) => {
  const { user_id, event_id, student_id, name, department, section, year, email, mobile } = req.body;

  try {
    await pool.query(
      `INSERT INTO registrations 
       (user_id, event_id, student_id, name, department, section, year, email, mobile) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [user_id, event_id, student_id, name, department, section, year, email, mobile]
    );

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});