const express = require('express');
const router = express.Router();
const pool = require('../db');

router.get('/', async (req, res) => {
  try {

    const battersQuery = `
      SELECT 
        p.player_id, 
        u.name AS player_name, 
        t.name AS team_name, 
        p.position, 
        COALESCE(SUM(ps.runs), 0) AS score
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      LEFT JOIN Teams t ON p.team_id = t.team_id
      LEFT JOIN Player_Statistics ps ON p.player_id = ps.player_id
      WHERE p.position IN ('Batter', 'All Rounder', 'Wicket Keeper')
      GROUP BY p.player_id, u.name, t.name, p.position
      ORDER BY score DESC
      LIMIT 10;
    `;

    const bowlersQuery = `
      SELECT 
        p.player_id, 
        u.name AS player_name, 
        t.name AS team_name, 
        p.position, 
        COALESCE(SUM(ps.wickets), 0) AS score
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      LEFT JOIN Teams t ON p.team_id = t.team_id
      LEFT JOIN Player_Statistics ps ON p.player_id = ps.player_id
      WHERE p.position IN ('Bowler', 'All Rounder')
      GROUP BY p.player_id, u.name, t.name, p.position
      ORDER BY score DESC
      LIMIT 10;
    `;

    const batters = await pool.query(battersQuery);
    const bowlers = await pool.query(bowlersQuery);

    res.json({
      batters: batters.rows,
      bowlers: bowlers.rows
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;