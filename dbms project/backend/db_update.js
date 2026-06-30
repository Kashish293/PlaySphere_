const pool = require('./db');

async function updateDb() {
  try {
    console.log("Starting DB updates...");
    
    // 1. Add injury columns to Players
    await pool.query(`
      ALTER TABLE Players 
      ADD COLUMN IF NOT EXISTS is_injured BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS recovery_time VARCHAR(255);
    `);
    console.log("Added injury columns.");

    // 2. Update existing generic positions to Cricket roles
    await pool.query(`
      UPDATE Players SET position = 'Batter' WHERE position IN ('Forward', 'Guard');
      UPDATE Players SET position = 'Bowler' WHERE position = 'Center';
    `);
    console.log("Updated generic roles to Cricket roles.");

    // 3. Add winner_id to Matches
    await pool.query(`
      ALTER TABLE Matches
      ADD COLUMN IF NOT EXISTS winner_id INT REFERENCES Teams(team_id);
    `);
    console.log("Added winner_id to Matches.");

    // 4. Alter Player_Statistics to ensure DECIMAL types
    await pool.query(`
      ALTER TABLE Player_Statistics
      ALTER COLUMN strike_rate TYPE NUMERIC(5,2) USING strike_rate::NUMERIC(5,2),
      ALTER COLUMN economy TYPE NUMERIC(5,2) USING economy::NUMERIC(5,2);
    `);
    console.log("Altered strike_rate and economy to NUMERIC(5,2).");

    console.log("DB updates completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Error updating DB:", err);
    process.exit(1);
  }
}

updateDb();
