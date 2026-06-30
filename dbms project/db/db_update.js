const pool = require('./db');

async function updateSchema() {
    try {
        console.log("Running DB migration...");

        await pool.query(`
      ALTER TABLE player_statistics
      ALTER COLUMN strike_rate TYPE NUMERIC(5,2) USING strike_rate::NUMERIC(5,2),
      ALTER COLUMN economy TYPE NUMERIC(5,2) USING economy::NUMERIC(5,2);
    `);

        console.log("✅ Schema updated successfully");
    } catch (err) {
        console.log("⚠️ Migration skipped or error:", err.message);
    } finally {
        process.exit();
    }
}

updateSchema();