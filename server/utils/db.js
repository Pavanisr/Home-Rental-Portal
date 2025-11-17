import pkg from 'pg';
const { Pool } = pkg;

// ✅ Create a connection pool
const pool = new Pool({
  host: "localhost",
  user: "postgres",       // your PostgreSQL username
  password: "12345", // replace with your actual PostgreSQL password
  database: "homehub", // your database name
  port: 5432               // default PostgreSQL port
});

// ✅ Test the connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Connection error:", err.stack);
  } else {
    console.log("✅ Connected to PostgreSQL Database");
    release();
  }
});

export default pool;
