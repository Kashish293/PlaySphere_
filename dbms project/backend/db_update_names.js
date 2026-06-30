const pool = require('./db');

async function updateNames() {
  try {
    const specificPlayers = [
      { name: 'Rohit Sharma', position: 'Batter' },
      { name: 'Virat Kohli', position: 'Batter' },
      { name: 'KL Rahul', position: 'Batter' },
      { name: 'Jasprit Bumrah', position: 'Bowler' },
      { name: 'Mohammed Shami', position: 'Bowler' },
      { name: 'Kuldeep Yadav', position: 'Bowler' },
      { name: 'Ravindra Jadeja', position: 'All Rounder' },
      { name: 'Hardik Pandya', position: 'All Rounder' },
      { name: 'MS Dhoni', position: 'Wicket Keeper' }
    ];

    const extraNames = [
      'Shubman Gill', 'Suryakumar Yadav', 'Mohammed Siraj', 'Ravichandran Ashwin',
      'Yuzvendra Chahal', 'Rishabh Pant', 'Ishan Kishan', 'Axar Patel',
      'Shreyas Iyer', 'Arshdeep Singh', 'Washington Sundar', 'Bhuvneshwar Kumar',
      'Umran Malik', 'Sanju Samson', 'Deepak Chahar'
    ];

    const playersQuery = `
      SELECT p.player_id, u.user_id, u.name 
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      WHERE u.role = 'Player'
    `;
    const { rows: players } = await pool.query(playersQuery);

    console.log(`Found ${players.length} players to update.`);

    await pool.query('BEGIN');

    let specificIdx = 0;
    let extraIdx = 0;
    let bowlersCount = 0;

    for (let p of players) {
      let newName = '';
      let newPosition = '';

      if (specificIdx < specificPlayers.length) {
        newName = specificPlayers[specificIdx].name;
        newPosition = specificPlayers[specificIdx].position;
        specificIdx++;
      } else {
        if (extraIdx < extraNames.length) {
          newName = extraNames[extraIdx];
          extraIdx++;
        } else {
          newName = `Player ${p.player_id}`; // fallback
        }
        
        // Ensure at least 30-40% bowlers
        const totalBowlersNeeded = Math.ceil(players.length * 0.35);
        if (bowlersCount < totalBowlersNeeded) {
          newPosition = 'Bowler';
        } else {
          const positions = ['Batter', 'All Rounder'];
          newPosition = positions[Math.floor(Math.random() * positions.length)];
        }
      }

      if (newPosition === 'Bowler') {
        bowlersCount++;
      }

      // Update User name
      await pool.query('UPDATE Users SET name = $1 WHERE user_id = $2', [newName, p.user_id]);
      
      // Update Player position
      await pool.query('UPDATE Players SET position = $1 WHERE player_id = $2', [newPosition, p.player_id]);
    }

    await pool.query('COMMIT');
    console.log('Update complete.');
  } catch (error) {
    console.error('Error updating:', error);
    await pool.query('ROLLBACK');
  } finally {
    pool.end();
  }
}

updateNames();
