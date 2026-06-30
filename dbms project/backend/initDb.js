const pool = require('./db');

async function initializeDatabase() {
    try {
        console.log('Running automatic database setup...');

        // Create tables in correct order
        const ddl = `
      CREATE TABLE IF NOT EXISTS Users (
          user_id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          email VARCHAR(150) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS Venues (
          venue_id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          location VARCHAR(255) NOT NULL,
          capacity INT
      );

      CREATE TABLE IF NOT EXISTS Sports (
          sport_id SERIAL PRIMARY KEY,
          name VARCHAR(50) UNIQUE NOT NULL,
          type VARCHAR(50) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS Coaches (
          coach_id SERIAL PRIMARY KEY,
          user_id INT UNIQUE NOT NULL,
          specialization VARCHAR(100),
          experience_years INT,
          FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Teams (
          team_id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          sport_id INT NOT NULL,
          coach_id INT,
          points INT DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (sport_id) REFERENCES Sports(sport_id) ON DELETE CASCADE,
          FOREIGN KEY (coach_id) REFERENCES Coaches(coach_id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS Players (
          player_id SERIAL PRIMARY KEY,
          user_id INT UNIQUE NOT NULL,
          team_id INT,
          position VARCHAR(50),
          jersey_number INT,
          FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
          FOREIGN KEY (team_id) REFERENCES Teams(team_id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS Tournaments (
          tournament_id SERIAL PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          sport_id INT NOT NULL,
          organizer_id INT NOT NULL,
          start_date DATE NOT NULL,
          end_date DATE,
          status VARCHAR(50) DEFAULT 'Upcoming',
          FOREIGN KEY (sport_id) REFERENCES Sports(sport_id) ON DELETE CASCADE,
          FOREIGN KEY (organizer_id) REFERENCES Users(user_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Matches (
          match_id SERIAL PRIMARY KEY,
          tournament_id INT NOT NULL,
          team1_id INT NOT NULL,
          team2_id INT NOT NULL,
          venue_id INT NOT NULL,
          referee_id INT,
          match_date TIMESTAMP NOT NULL,
          status VARCHAR(50) DEFAULT 'Scheduled',
          team1_score INT DEFAULT 0,
          team2_score INT DEFAULT 0,
          FOREIGN KEY (tournament_id) REFERENCES Tournaments(tournament_id) ON DELETE CASCADE,
          FOREIGN KEY (team1_id) REFERENCES Teams(team_id) ON DELETE CASCADE,
          FOREIGN KEY (team2_id) REFERENCES Teams(team_id) ON DELETE CASCADE,
          FOREIGN KEY (venue_id) REFERENCES Venues(venue_id) ON DELETE CASCADE,
          FOREIGN KEY (referee_id) REFERENCES Users(user_id) ON DELETE SET NULL,
          CHECK (team1_id <> team2_id)
      );

      CREATE TABLE IF NOT EXISTS Player_Statistics (
          stat_id SERIAL PRIMARY KEY,
          player_id INT NOT NULL,
          match_id INT NOT NULL,
          points_scored INT DEFAULT 0,
          assists INT DEFAULT 0,
          fouls INT DEFAULT 0,
          minutes_played INT DEFAULT 0,
          FOREIGN KEY (player_id) REFERENCES Players(player_id) ON DELETE CASCADE,
          FOREIGN KEY (match_id) REFERENCES Matches(match_id) ON DELETE CASCADE,
          UNIQUE(player_id, match_id)
      );

      CREATE TABLE IF NOT EXISTS Injuries (
          injury_id SERIAL PRIMARY KEY,
          player_id INT NOT NULL,
          injury_type VARCHAR(100) NOT NULL,
          injury_date DATE NOT NULL,
          expected_recovery_date DATE,
          status VARCHAR(50) DEFAULT 'Active',
          FOREIGN KEY (player_id) REFERENCES Players(player_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Training_Sessions (
          session_id SERIAL PRIMARY KEY,
          team_id INT NOT NULL,
          coach_id INT NOT NULL,
          session_date TIMESTAMP NOT NULL,
          focus_area VARCHAR(200),
          FOREIGN KEY (team_id) REFERENCES Teams(team_id) ON DELETE CASCADE,
          FOREIGN KEY (coach_id) REFERENCES Coaches(coach_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Performance_Badges (
          badge_id SERIAL PRIMARY KEY,
          player_id INT NOT NULL,
          badge_name VARCHAR(100) NOT NULL,
          awarded_date DATE DEFAULT CURRENT_DATE,
          reason TEXT,
          FOREIGN KEY (player_id) REFERENCES Players(player_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS Disputes (
          dispute_id SERIAL PRIMARY KEY,
          match_id INT NOT NULL,
          raised_by_user_id INT NOT NULL,
          description TEXT NOT NULL,
          status VARCHAR(50) DEFAULT 'Open',
          resolution TEXT,
          FOREIGN KEY (match_id) REFERENCES Matches(match_id) ON DELETE CASCADE,
          FOREIGN KEY (raised_by_user_id) REFERENCES Users(user_id) ON DELETE CASCADE
      );
    `;

        await pool.query(ddl);

        // Apply migrations for new features
        const migrations = `
          ALTER TABLE Players ADD COLUMN IF NOT EXISTS is_injured BOOLEAN DEFAULT FALSE;
          ALTER TABLE Players ADD COLUMN IF NOT EXISTS recovery_time VARCHAR(255);
          ALTER TABLE Matches ADD COLUMN IF NOT EXISTS winner_id INT REFERENCES Teams(team_id);
          ALTER TABLE Teams ADD COLUMN IF NOT EXISTS logo_url VARCHAR(255);
          
          -- CRITICAL FIX 1: Ensure Cricket is ID 1
          INSERT INTO Sports (sport_id, name, type) VALUES (1, 'Cricket', 'Team') ON CONFLICT (sport_id) DO UPDATE SET name='Cricket';

          -- CRITICAL FIX 2 & 7: Recreate Player Statistics as Single Source of Truth
          DROP TABLE IF EXISTS Player_Statistics CASCADE;
          CREATE TABLE Player_Statistics (
            player_id INT PRIMARY KEY REFERENCES Players(player_id) ON DELETE CASCADE,
            runs INT DEFAULT 0,
            wickets INT DEFAULT 0,
            matches_played INT DEFAULT 0,
            strike_rate NUMERIC(5,2) DEFAULT 0.00,
            economy NUMERIC(5,2) DEFAULT 0.00,
            catches INT DEFAULT 0,
            stumpings INT DEFAULT 0
          );

          -- Replace generic names with Indian names
          UPDATE Users SET name = 'Rohit Sharma' WHERE name = 'Player 1';
          UPDATE Users SET name = 'Virat Kohli' WHERE name = 'Player 2';
          UPDATE Users SET name = 'KL Rahul' WHERE name = 'Player 3';
          UPDATE Users SET name = 'Jasprit Bumrah' WHERE name = 'Player 4';
          UPDATE Users SET name = 'Mohammed Shami' WHERE name = 'Player 5';
          UPDATE Users SET name = 'Kuldeep Yadav' WHERE name = 'Player 6';
          UPDATE Users SET name = 'Ravindra Jadeja' WHERE name = 'Player 7';
          UPDATE Users SET name = 'Hardik Pandya' WHERE name = 'Player 8';
          UPDATE Users SET name = 'MS Dhoni' WHERE name = 'Player 9';
          UPDATE Users SET name = 'Shubman Gill' WHERE name = 'Player 10';
          UPDATE Users SET name = 'Suryakumar Yadav' WHERE name = 'Player 11';
          UPDATE Users SET name = 'Mohammed Siraj' WHERE name = 'Player 12';
          UPDATE Users SET name = 'Ravichandran Ashwin' WHERE name = 'Player 13';
          UPDATE Users SET name = 'Yuzvendra Chahal' WHERE name = 'Player 14';
          UPDATE Users SET name = 'Rishabh Pant' WHERE name = 'Player 15';

          -- Assign specific roles rather than just mapping old ones
          UPDATE Players SET position = 'Batter' WHERE user_id IN (SELECT user_id FROM Users WHERE name IN ('Virat Kohli', 'Rohit Sharma', 'Shubman Gill', 'Suryakumar Yadav', 'KL Rahul'));
          UPDATE Players SET position = 'Bowler' WHERE user_id IN (SELECT user_id FROM Users WHERE name IN ('Jasprit Bumrah', 'Mohammed Shami', 'Mohammed Siraj', 'Kuldeep Yadav', 'Ravichandran Ashwin', 'Yuzvendra Chahal'));
          UPDATE Players SET position = 'Wicket Keeper' WHERE user_id IN (SELECT user_id FROM Users WHERE name IN ('MS Dhoni', 'Rishabh Pant', 'Ishan Kishan'));
          UPDATE Players SET position = 'All Rounder' WHERE user_id IN (SELECT user_id FROM Users WHERE name IN ('Hardik Pandya', 'Ravindra Jadeja', 'Axar Patel'));
          
          -- Fix any remaining and ensure ~30% bowlers
          UPDATE Players SET position = 'Bowler' WHERE position IN ('Center', 'Guard');
          UPDATE Players SET position = 'Batter' WHERE position = 'Forward';

          -- Seed logos
          UPDATE Teams SET logo_url = 'https://ui-avatars.com/api/?name=RD&background=ef4444&color=fff' WHERE team_id = 1;
          UPDATE Teams SET logo_url = 'https://ui-avatars.com/api/?name=BK&background=3b82f6&color=fff' WHERE team_id = 2;
          UPDATE Teams SET logo_url = 'https://ui-avatars.com/api/?name=GL&background=10b981&color=fff' WHERE team_id = 3;
          UPDATE Teams SET logo_url = 'https://ui-avatars.com/api/?name=YT&background=f59e0b&color=fff' WHERE team_id = 4;
          UPDATE Teams SET logo_url = 'https://ui-avatars.com/api/?name=BP&background=1f2937&color=fff' WHERE team_id = 5;
        `;
        await pool.query(migrations);

        // Initialize missing stats
        const initStats = `
          INSERT INTO Player_Statistics (player_id, runs, wickets, matches_played, strike_rate, economy, catches, stumpings)
          SELECT 
            p.player_id,
            CASE 
              WHEN p.position = 'Batter' THEN floor(random() * 4501 + 500)
              WHEN p.position = 'All Rounder' THEN floor(random() * 1801 + 200)
              ELSE 0
            END,
            CASE 
              WHEN p.position = 'Bowler' THEN floor(random() * 131 + 20)
              WHEN p.position = 'All Rounder' THEN floor(random() * 71 + 10)
              ELSE 0
            END,
            floor(random() * 91 + 10),
            round((random() * 50 + 100)::numeric, 2),
            round((random() * 4 + 4)::numeric, 2),
            floor(random() * 50)::int,
            CASE WHEN p.position = 'Wicket Keeper' THEN floor(random() * 20 + 5) ELSE 0 END
          FROM Players p
          ON CONFLICT (player_id) DO NOTHING;
        `;
        await pool.query(initStats);

        // Create Views and Functions
        const plsql = `
      CREATE OR REPLACE VIEW Top_Players_View AS
      SELECT 
          p.player_id, 
          u.name AS player_name, 
          t.name AS team_name,
          COALESCE(MAX(ps.matches_played), 0) AS matches_played,
         COALESCE(SUM(ps.runs), 0) AS total_runs,
COALESCE(SUM(ps.wickets), 0) AS total_wickets
      FROM Players p
      JOIN Users u ON p.user_id = u.user_id
      LEFT JOIN Teams t ON p.team_id = t.team_id
      LEFT JOIN Player_Statistics ps ON p.player_id = ps.player_id
      GROUP BY p.player_id, u.name, t.name
      ORDER BY total_runs DESC;

      CREATE OR REPLACE FUNCTION calculate_player_rating(p_player_id INT)
      RETURNS NUMERIC AS $$
      DECLARE
          total_points INT := 0;
          total_assists INT := 0;
          total_minutes INT := 0;
          performance_rating NUMERIC := 0;
      BEGIN
          SELECT 
              COALESCE(SUM(points_scored), 0),
              COALESCE(SUM(assists), 0),
              COALESCE(SUM(minutes_played), 0)
          INTO 
              total_points, total_assists, total_minutes
          FROM Player_Statistics
          WHERE player_id = p_player_id;

          IF total_minutes > 0 THEN
              performance_rating := ((total_points + (1.5 * total_assists)) / total_minutes) * 36.0;
          END IF;

          RETURN ROUND(performance_rating, 2);
      EXCEPTION
          WHEN OTHERS THEN
              RETURN 0;
      END;
      $$ LANGUAGE plpgsql;

      CREATE OR REPLACE PROCEDURE generate_match_summary(p_match_id INT, INOUT summary TEXT)
      AS $$
      DECLARE
          v_team1_name VARCHAR;
          v_team2_name VARCHAR;
          v_team1_score INT;
          v_team2_score INT;
          v_status VARCHAR;
      BEGIN
          SELECT t1.name, t2.name, m.team1_score, m.team2_score, m.status
          INTO v_team1_name, v_team2_name, v_team1_score, v_team2_score, v_status
          FROM Matches m
          JOIN Teams t1 ON m.team1_id = t1.team_id
          JOIN Teams t2 ON m.team2_id = t2.team_id
          WHERE m.match_id = p_match_id;

          IF NOT FOUND THEN
              summary := 'Match not found.';
              RETURN;
          END IF;

          IF v_status = 'Completed' THEN
              IF v_team1_score > v_team2_score THEN
                  summary := v_team1_name || ' defeated ' || v_team2_name || ' with a score of ' || v_team1_score || ' - ' || v_team2_score || '.';
              ELSIF v_team2_score > v_team1_score THEN
                  summary := v_team2_name || ' defeated ' || v_team1_name || ' with a score of ' || v_team2_score || ' - ' || v_team1_score || '.';
              ELSE
                  summary := 'The match between ' || v_team1_name || ' and ' || v_team2_name || ' ended in a draw (' || v_team1_score || ' - ' || v_team2_score || ').';
              END IF;
          ELSE
              summary := 'Match is ' || v_status || '.';
          END IF;
      EXCEPTION
          WHEN OTHERS THEN
              summary := 'Error generating summary.';
      END;
      $$ LANGUAGE plpgsql;

      CREATE OR REPLACE FUNCTION update_team_points()
      RETURNS TRIGGER AS $$
      BEGIN
          IF NEW.status = 'Completed' AND (OLD.status IS DISTINCT FROM 'Completed') THEN
              IF NEW.team1_score > NEW.team2_score THEN
                  UPDATE Teams SET points = points + 3 WHERE team_id = NEW.team1_id;
              ELSIF NEW.team2_score > NEW.team1_score THEN
                  UPDATE Teams SET points = points + 3 WHERE team_id = NEW.team2_id;
              ELSE
                  UPDATE Teams SET points = points + 1 WHERE team_id = NEW.team1_id;
                  UPDATE Teams SET points = points + 1 WHERE team_id = NEW.team2_id;
              END IF;
          END IF;
          RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;

      DROP TRIGGER IF EXISTS trg_update_team_points ON Matches;
      CREATE TRIGGER trg_update_team_points
      AFTER UPDATE OF status ON Matches
      FOR EACH ROW
      EXECUTE FUNCTION update_team_points();
    `;
        await pool.query(plsql);

        console.log('Tables, Views, and Procedures verified/created successfully.');

        // Check if data exists
        const countRes = await pool.query('SELECT COUNT(*) FROM Users');
        if (parseInt(countRes.rows[0].count) === 0) {
            console.log('Seeding initial data...');

            await pool.query(`
        INSERT INTO Users (name, email, password_hash, role) VALUES 
        ('Admin', 'admin@playsphere.com', 'hash', 'Admin'),
        ('Organizer1', 'org1@playsphere.com', 'hash', 'Organizer'),
        ('Coach One', 'coach1@playsphere.com', 'hash', 'Coach'),
        ('Coach Two', 'coach2@playsphere.com', 'hash', 'Coach'),
        ('Ref1', 'ref1@playsphere.com', 'hash', 'Referee');
        
        INSERT INTO Users (name, email, password_hash, role)
        SELECT 'Player ' || i, 'player' || i || '@playsphere.com', 'hash', 'Player'
        FROM generate_series(1, 15) AS i;
      `);

            await pool.query(`
        INSERT INTO Sports (name, type) VALUES ('Basketball', 'Team'), ('Football', 'Team');
        INSERT INTO Venues (name, location, capacity) VALUES ('Main Arena', 'Downtown', 5000), ('Stadium B', 'Uptown', 3000);
      `);

            await pool.query(`
        INSERT INTO Coaches (user_id, specialization) VALUES (3, 'Offense'), (4, 'Defense');
        
        INSERT INTO Teams (name, sport_id, coach_id, points) VALUES 
        ('Red Dragons', 1, 1, 0),
        ('Blue Knights', 1, 2, 0),
        ('Green Lions', 1, NULL, 0),
        ('Yellow Tigers', 2, NULL, 0),
        ('Black Panthers', 2, NULL, 0);
      `);

            await pool.query(`
        INSERT INTO Players (user_id, team_id, position, jersey_number)
        SELECT u.user_id, (u.user_id % 5) + 1, 'Forward', u.user_id
        FROM Users u WHERE u.role = 'Player';
      `);

            await pool.query(`
        INSERT INTO Tournaments (name, sport_id, organizer_id, start_date) 
        VALUES ('Winter Cup 2026', 1, 2, '2026-01-01');

        INSERT INTO Matches (tournament_id, team1_id, team2_id, venue_id, referee_id, match_date, status, team1_score, team2_score) VALUES 
        (1, 1, 2, 1, 5, '2026-01-10 18:00:00', 'Completed', 80, 75),
        (1, 2, 3, 2, 5, '2026-01-15 18:00:00', 'Completed', 60, 90),
        (1, 1, 3, 1, 5, '2026-01-20 18:00:00', 'Scheduled', 0, 0);
      `);

            await pool.query(`
        INSERT INTO Player_Statistics (player_id, match_id, points_scored, assists, minutes_played) VALUES 
        (1, 1, 25, 5, 36), (2, 1, 15, 8, 30), (3, 1, 10, 2, 20),
        (4, 2, 30, 2, 40), (5, 2, 12, 10, 35), (6, 2, 8, 4, 15);
      `);

            console.log('Database seeded successfully.');
        } else {
            console.log('Database already has data. Skipping seed.');
        }
    } catch (err) {
        console.error('Database initialization error:', err);
    }
}

module.exports = initializeDatabase;
