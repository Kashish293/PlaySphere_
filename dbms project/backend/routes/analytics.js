const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get top players view
router.get('/top-players', async (req, res) => {
  try {
    const query = `SELECT * FROM Top_Players_View LIMIT 10;`;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get player rating
router.get('/player-rating/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const query = `SELECT calculate_player_rating($1) AS rating;`;
    const { rows } = await pool.query(query, [id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Generate match summary
router.get('/match-summary/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Calling PL/pgSQL procedure with INOUT parameter
    const query = `CALL generate_match_summary($1, null);`;
    const { rows } = await pool.query(query, [id]);
    res.json({ summary: rows[0].summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
