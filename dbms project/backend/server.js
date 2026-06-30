const express = require('express');
const cors = require('cors');
require('dotenv').config();
const initializeDatabase = require('./initDb');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
const usersRoute = require('./routes/users');
const teamsRoute = require('./routes/teams');
const matchesRoute = require('./routes/matches');
const analyticsRoute = require('./routes/analytics');
const playersRoute = require('./routes/players');
const leaderboardRoute = require('./routes/leaderboard');

app.use('/api/users', usersRoute);
app.use('/api/teams', teamsRoute);
app.use('/api/matches', matchesRoute);
app.use('/api/analytics', analyticsRoute);
app.use('/api/players', playersRoute);
app.use('/api/leaderboard', leaderboardRoute);

app.get('/', (req, res) => {
  res.send('PlaySphere API is running');
});

// Run setup then start server
initializeDatabase().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
});
