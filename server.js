const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const memberRoutes = require('./routes/members');
const activityRoutes = require('./routes/activities');
const emailRoutes = require('./routes/email');
const authRoutes = require('./routes/auth');
const { authenticateToken } = require('./middleware/auth');

app.use('/api/auth', authRoutes);
app.use('/api/members', authenticateToken, memberRoutes);
app.use('/api/activities', authenticateToken, activityRoutes);
app.use('/api/email', authenticateToken, emailRoutes);

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});