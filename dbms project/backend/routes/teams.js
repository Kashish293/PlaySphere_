const express = require('express');
const router = express.Router();
const pool = require('../db');

// ... existing GET routes ...
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT t.team_id, t.name AS team_name, t.points, t.logo_url, s.name AS sport_name, u.name AS coach_name
      FROM Teams t
      JOIN Sports s ON t.sport_id = s.sport_id
      LEFT JOIN Coaches c ON t.coach_id = c.coach_id
      LEFT JOIN Users u ON c.user_id = u.user_id
      ORDER BY t.points DESC, t.name ASC;
    `;
    const { rows } = await pool.query(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const teamQuery = `
      SELECT t.team_id, t.name AS team_name, t.points, t.logo_url, s.name AS sport_name, u.name AS coach_name, t.coach_id
      FROM Teams t
      JOIN Sports s ON t.sport_id = s.sport_id
      LEFT JOIN Coaches c ON t.coach_id = c.coach_id
      LEFT JOIN Users u ON c.user_id = u.user_id
      WHERE t.team_id = $1;
    `;
    const teamRes = await pool.query(teamQuery, [id]);
    if (teamRes.rows.length === 0) return res.status(404).json({ error: 'Team not found' });

    const playersQuery = `
      SELECT p.player_id, u.name AS player_name, p.position, p.jersey_number
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      WHERE p.team_id = $1;
    `;
    const playersRes = await pool.query(playersQuery, [id]);

    res.json({
      ...teamRes.rows[0],
      players: playersRes.rows
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/coach', async (req, res) => {
  const { id } = req.params;
  const { coach_id } = req.body;
  try {
    const updateTeam = await pool.query(
      'UPDATE Teams SET coach_id = $1 WHERE team_id = $2 RETURNING *',
      [coach_id || null, id]
    );
    if (updateTeam.rows.length === 0) return res.status(404).json({ error: 'Team not found' });
    res.json(updateTeam.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create team
router.post('/', async (req, res) => {
  const { name, coach_id, player_ids } = req.body;
  try {
    await pool.query('BEGIN');

    // Ensure sport exists to prevent foreign key constraint violation
    await pool.query("INSERT INTO Sports (sport_id, name, type) VALUES (1, 'Cricket', 'Team') ON CONFLICT DO NOTHING;");

    const validCoachId = coach_id ? parseInt(coach_id) : null;
    let finalCoachId = validCoachId;

    // Validate coach_id if provided
    if (validCoachId) {
      const coachCheck = await pool.query('SELECT coach_id FROM Coaches WHERE coach_id = $1', [validCoachId]);
      if (coachCheck.rows.length === 0) {
        finalCoachId = null;
      }
    }

    const teamRes = await pool.query(
      'INSERT INTO Teams (name, sport_id, coach_id, points) VALUES ($1, 1, $2, 0) RETURNING *',
      [name, finalCoachId]
    );
    const newTeamId = teamRes.rows[0].team_id;

    // Player Transfer Logic
    if (player_ids && player_ids.length > 0) {
      await pool.query(
        'UPDATE Players SET team_id = $1 WHERE player_id = ANY($2::int[])',
        [newTeamId, player_ids]
      );
    }

    await pool.query('COMMIT');
    res.status(201).json(teamRes.rows[0]);
  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Delete team
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM Teams WHERE team_id = $1', [id]);
    res.json({ message: 'Team deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
