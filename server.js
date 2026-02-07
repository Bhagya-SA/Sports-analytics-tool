const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
const port = 3000;

// MongoDB URI and connection setup
const MONGOURI = "mongodb://localhost:27017/sports-analysis";

// Connect to MongoDB
mongoose.connect(MONGOURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });

// Schema and Model for Player Data
const playerSchema = new mongoose.Schema({
  team: String,
  name: String,
  position: String,
  kills: Number,
  digs: Number,
  aces: Number,
  blocks: Number,
  errors: Number,
  attackAttempts: Number,
});

const Player = mongoose.model('Player', playerSchema);

// Middleware to parse incoming JSON data
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files (like the HTML file)
app.use(express.static(path.join(__dirname, 'public')));

// POST route to handle player data submission
app.post('/player-entry', (req, res) => {
  const playerData = req.body.players;  // Access the players object sent from the client
  
  // Save Team A Players
  const teamAPlayers = playerData.teamA.map(player => new Player(player));
  const teamBPlayers = playerData.teamB.map(player => new Player(player));

  // Insert into MongoDB
  Player.insertMany([...teamAPlayers, ...teamBPlayers])
    .then(() => {
      res.json({ message: 'Player data saved to the database successfully' });
    })
    .catch(err => {
      console.error('Error saving player data:', err);
      res.status(500).json({ message: 'Error saving player data' });
    });
});

// Serve the HTML file for entry page when requested
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
