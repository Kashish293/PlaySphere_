const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get matches with teams and scores
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT m.match_id, t1.name AS team1, t2.name AS team2, m.team1_score, m.team2_score, m.status, m.match_date, v.name AS venue_name, m.winner_id
      FROM Matches m
      JOIN Teams t1 ON m.team1_id = t1.team_id
      JOIN Teams t2 ON m.team2_id = t2.team_id
      LEFT JOIN Venues v ON m.venue_id = v.venue_id
      ORDER BY m.match_date DESC;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get match details by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const query = `
      SELECT m.match_id, m.team1_id, m.team2_id, t1.name AS team1, t2.name AS team2, 
             m.team1_score, m.team2_score, m.status, m.match_date, v.name AS venue_name, m.winner_id
      FROM Matches m
      JOIN Teams t1 ON m.team1_id = t1.team_id
      JOIN Teams t2 ON m.team2_id = t2.team_id
      LEFT JOIN Venues v ON m.venue_id = v.venue_id
      WHERE m.match_id = $1;
    `;
    const { rows } = await pool.query(query, [id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Match not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update match (score, status, date)
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { team1_score, team2_score, status, match_date } = req.body;
  try {
    await pool.query('BEGIN');
    
    let winnerId = null;
    if (status === 'Completed') {
      const matchInfo = await pool.query("SELECT team1_id, team2_id FROM Matches WHERE match_id = $1", [id]);
      if (matchInfo.rows.length > 0) {
        const { team1_id, team2_id } = matchInfo.rows[0];
        const s1 = parseInt(team1_score) || 0;
        const s2 = parseInt(team2_score) || 0;
        if (s1 > s2) winnerId = team1_id;
        else if (s2 > s1) winnerId = team2_id;
      }
    }

    const updateMatch = await pool.query(
      'UPDATE Matches SET team1_score = $1, team2_score = $2, status = $3, match_date = $4, winner_id = $5 WHERE match_id = $6 RETURNING *',
      [team1_score, team2_score, status, match_date, winnerId, id]
    );
    if (updateMatch.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Match not found' });
    }
    await pool.query('COMMIT');
    res.json(updateMatch.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Keep backward compatibility for the old score route just in case
router.put('/:id/score', async (req, res) => {
  const { id } = req.params;
  const { team1_score, team2_score, status } = req.body;
  try {
    await pool.query('BEGIN');

    let winnerId = null;
    if (status === 'Completed') {
      const matchInfo = await pool.query("SELECT team1_id, team2_id FROM Matches WHERE match_id = $1", [id]);
      if (matchInfo.rows.length > 0) {
        const { team1_id, team2_id } = matchInfo.rows[0];
        if (team1_score > team2_score) winnerId = team1_id;
        else if (team2_score > team1_score) winnerId = team2_id;
      }
    }

    const updateMatch = await pool.query(
      'UPDATE Matches SET team1_score = $1, team2_score = $2, status = $3, winner_id = $4 WHERE match_id = $5 RETURNING *',
      [team1_score, team2_score, status, winnerId, id]
    );
    await pool.query('COMMIT');
    res.json(updateMatch.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Create match
router.post('/', async (req, res) => {
  const { team1_id, team2_id, venue_name, match_date } = req.body;
  try {
    await pool.query('BEGIN');
    
    // Check if venue exists, if not create it
    let venueId;
    const venueRes = await pool.query('SELECT venue_id FROM Venues WHERE name = $1', [venue_name]);
    if (venueRes.rows.length > 0) {
      venueId = venueRes.rows[0].venue_id;
    } else {
      const newVenue = await pool.query('INSERT INTO Venues (name, location, capacity) VALUES ($1, $2, 50000) RETURNING venue_id', [venue_name, 'Unknown']);
      venueId = newVenue.rows[0].venue_id;
    }

    // Assign to a default tournament (assuming ID 1 exists)
    const newMatch = await pool.query(
      'INSERT INTO Matches (tournament_id, team1_id, team2_id, venue_id, match_date, status, team1_score, team2_score) VALUES (1, $1, $2, $3, $4, $5, 0, 0) RETURNING *',
      [team1_id, team2_id, venueId, match_date, 'Scheduled']
    );

    await pool.query('COMMIT');
    res.status(201).json(newMatch.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
