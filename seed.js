require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function runSeed() {
  try {
    // Add image url to events
    await pool.query('ALTER TABLE events ADD COLUMN IF NOT EXISTS image_url TEXT;');

    // Clear existing data to avoid duplicates
    await pool.query('DELETE FROM registrations;');
    await pool.query('DELETE FROM events;');
    await pool.query('DELETE FROM users WHERE email = $1;', ['surya@gmail.com']);

    // Create Dummy User
    const userRes = await pool.query(`
      INSERT INTO users (student_id, name, email, password) 
      VALUES ('SEC23CB51', 'Surya', 'surya@gmail.com', 'password')
      RETURNING id;
    `);
    const userId = userRes.rows[0].id;

    const events = [
      {
        name: 'AI & Machine Learning Workshop',
        desc: 'Join us for an intensive workshop on the latest in AI and ML technologies.',
        date: '2026-04-10', time: '10:00:00', venue: 'Main Auditorium', org: 'Tech Club',
        img: 'https://ai.sairam.edu.in/wp-content/uploads/sites/10/2025/04/hacktronix-poster_page-0001-1.jpg'
      },
      {
        name: 'Global CodeSprint Hackathon',
        desc: '48 hours of non-stop coding, building, and innovating. Prizes up to $5000!',
        date: '2026-04-15', time: '09:00:00', venue: 'Innovation Hub', org: 'CS Department',
        img: 'https://cse.sairamit.edu.in/wp-content/uploads/sites/5/2024/01/hackathon191.jpg'
      },
      {
        name: 'Tech Talk: Future of Web3',
        desc: 'A seminar discussing the practical applications of blockchain and web3 frameworks.',
        date: '2026-04-20', time: '14:00:00', venue: 'Virtual (Zoom)', org: 'Web3 Society',
        img: 'https://sairam.edu.in/wp-content/uploads/2023/10/nexaverse2k22.jpeg'
      },
      {
        name: 'Competitive Coding Contest',
        desc: 'Test your algorithmic skills against the best programmers in the university.',
        date: '2026-05-05', time: '13:00:00', venue: 'Lab 4 & 5', org: 'Programming Cell',
        img: 'https://sairam.edu.in/wp-content/uploads/2023/11/IMG-20231106-WA0005-1.jpg'
      }
    ];

    const eventIds = [];
    for (let e of events) {
      const res = await pool.query(`
        INSERT INTO events (event_name, description, date, time, venue, organizer, image_url)
        VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING event_id;
      `, [e.name, e.desc, e.date, e.time, e.venue, e.org, e.img]);
      eventIds.push(res.rows[0].event_id);
    }

    for (let i = 0; i < 2; i++) {
      await pool.query(`
            INSERT INTO registrations (user_id, event_id, student_id, name, department, section, year, email, mobile)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [
        userId, eventIds[i], 'SEC23CB51', 'Surya', 'CSBS', 'A', '3rd Year', 'surya@gmail.com', '9876543210'
      ]);
    }

    console.log("Database seeded successfully!");
  } catch (e) {
    console.error("Seeding failed:", e);
  } finally {
    pool.end();
  }
}

runSeed();
