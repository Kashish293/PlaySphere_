-- PlaySphere Complex Queries & Views

-- 1. View: Top Players
CREATE OR REPLACE VIEW Top_Players_View AS
SELECT 
    p.player_id, 
    u.name AS player_name, 
    t.name AS team_name,
    COUNT(ps.match_id) AS matches_played,
    SUM(ps.points_scored) AS total_points,
    SUM(ps.assists) AS total_assists
FROM Players p
JOIN Users u ON p.user_id = u.user_id
LEFT JOIN Teams t ON p.team_id = t.team_id
LEFT JOIN Player_Statistics ps ON p.player_id = ps.player_id
GROUP BY p.player_id, u.name, t.name
ORDER BY total_points DESC;

-- 2. Subquery: Players who have more points than average
SELECT player_id, u.name, total_points
FROM (
    SELECT p.player_id, u.name, SUM(ps.points_scored) as total_points
    FROM Players p
    JOIN Users u ON p.user_id = u.user_id
    JOIN Player_Statistics ps ON p.player_id = ps.player_id
    GROUP BY p.player_id, u.name
) AS player_totals
WHERE total_points > (
    SELECT AVG(points_scored) * COUNT(DISTINCT match_id) FROM Player_Statistics
);

-- 3. Complex JOIN: Match Details with Referees and Venues
SELECT 
    m.match_date,
    v.name AS venue_name,
    t1.name AS team1_name,
    t2.name AS team2_name,
    m.team1_score,
    m.team2_score,
    r.name AS referee_name
FROM Matches m
JOIN Venues v ON m.venue_id = v.venue_id
JOIN Teams t1 ON m.team1_id = t1.team_id
JOIN Teams t2 ON m.team2_id = t2.team_id
LEFT JOIN Users r ON m.referee_id = r.user_id;
