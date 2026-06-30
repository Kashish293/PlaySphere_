const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all players with user and team info
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT p.player_id, u.name AS player_name, u.email, t.name AS team_name, p.team_id, p.position, p.jersey_number, p.is_injured, p.recovery_time, 
      ps.runs AS runs_scored, ps.wickets AS wickets_taken, ps.stumpings, ps.matches_played, ps.strike_rate, ps.economy, ps.catches
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      LEFT JOIN Teams t ON p.team_id = t.team_id
      LEFT JOIN Player_Statistics ps ON p.player_id = ps.player_id
      ORDER BY p.player_id ASC;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get player stats by ID
router.get('/player-stats/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT runs AS runs_scored, wickets AS wickets_taken, stumpings, matches_played, strike_rate, economy, catches
      FROM Player_Statistics
      WHERE player_id = $1;
    `;
    const { rows } = await pool.query(query, [id]);
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create player
router.post('/', async (req, res) => {
  const { name, email, team_id, position, jersey_number, is_injured, recovery_time } = req.body;
  if (!name || !email) return res.status(400).json({ error: "Name and email are required" });

  try {
    await pool.query('BEGIN');
    // 1. Create User
    const userResult = await pool.query(
      "INSERT INTO Users (name, email, password_hash, role) VALUES ($1, $2, 'default_hash', 'Player') RETURNING user_id",
      [name, email]
    );
    const userId = userResult.rows[0].user_id;

    // 2. Create Player
    const playerResult = await pool.query(
      "INSERT INTO Players (user_id, team_id, position, jersey_number, is_injured, recovery_time) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [userId, team_id || null, position, jersey_number || null, is_injured || false, recovery_time || null]
    );
    const playerId = playerResult.rows[0].player_id;

    // Insert default stats ONLY ONCE
    let runs = 0, wickets = 0;
    const matches_played = Math.floor(Math.random() * 91) + 10;
    const strike_rate = (Math.random() * 50 + 100).toFixed(2);
    const economy = (Math.random() * 4 + 4).toFixed(2);
    const catches = Math.floor(Math.random() * 50);
    let stumpings = 0;

    if (position === 'Batter') {
      runs = Math.floor(Math.random() * 4501) + 500;
    } else if (position === 'Bowler') {
      wickets = Math.floor(Math.random() * 131) + 20;
    } else if (position === 'All Rounder') {
      runs = Math.floor(Math.random() * 1000) + 500;
      wickets = Math.floor(Math.random() * 50) + 20;
    } else if (position === 'Wicket Keeper') {
      runs = Math.floor(Math.random() * 4501) + 500;
      stumpings = Math.floor(Math.random() * 20) + 5;
    }

    await pool.query(
      `INSERT INTO Player_Statistics (player_id, runs, wickets, stumpings, matches_played, strike_rate, economy, catches)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [playerId, runs, wickets, stumpings, matches_played, strike_rate, economy, catches]
    );

    await pool.query('COMMIT');
    res.status(201).json(playerResult.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Update player

// Update player
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { name, email, team_id, position, jersey_number, is_injured, recovery_time, runs_scored, wickets_taken, stumpings, matches_played, strike_rate, economy, catches } = req.body;

  try {
    await pool.query('BEGIN');
    const playerRes = await pool.query("SELECT user_id FROM Players WHERE player_id = $1", [id]);
    if (playerRes.rows.length === 0) throw new Error("Player not found");
    const userId = playerRes.rows[0].user_id;

    if (name || email) {
      await pool.query("UPDATE Users SET name = COALESCE($1, name), email = COALESCE($2, email) WHERE user_id = $3", [name, email, userId]);
    }

    const updatedPlayer = await pool.query(
      `UPDATE Players SET 
        team_id = $1, position = $2, jersey_number = $3, 
        is_injured = $4, recovery_time = $5
      WHERE player_id = $6 RETURNING *`,
      [team_id || null, position, jersey_number || null, is_injured || false, recovery_time || null, id]
    );

    // FIX: Properly parse variables as Integers and Decimals before insertion
    const p_runs = parseInt(runs_scored) || 0;
    const p_wickets = parseInt(wickets_taken) || 0;
    const p_stumpings = parseInt(stumpings) || 0;
    const p_matches = parseInt(matches_played) || 0;
    const p_catches = parseInt(catches) || 0;
    const p_strike = parseFloat(strike_rate) || 0;
    const p_econ = parseFloat(economy) || 0;

    await pool.query(
      `INSERT INTO Player_Statistics (player_id, runs, wickets, stumpings, matches_played, strike_rate, economy, catches)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (player_id) DO UPDATE SET
        runs = EXCLUDED.runs,
        wickets = EXCLUDED.wickets,
        stumpings = EXCLUDED.stumpings,
        matches_played = EXCLUDED.matches_played,
        strike_rate = EXCLUDED.strike_rate,
        economy = EXCLUDED.economy,
        catches = EXCLUDED.catches`,
      [id, p_runs, p_wickets, p_stumpings, p_matches, p_strike, p_econ, p_catches]
    );

    await pool.query('COMMIT');
    res.json(updatedPlayer.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});



// Delete player
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('BEGIN');
    const playerRes = await pool.query("SELECT user_id FROM Players WHERE player_id = $1", [id]);
    if (playerRes.rows.length > 0) {
      const userId = playerRes.rows[0].user_id;
      // ON DELETE CASCADE on Players table (user_id -> Users) will remove the player
      await pool.query("DELETE FROM Users WHERE user_id = $1", [userId]);
    }
    await pool.query('COMMIT');
    res.json({ message: "Player deleted successfully" });
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
