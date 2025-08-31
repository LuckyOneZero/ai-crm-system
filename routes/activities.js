const express = require('express');
const pool = require('../config/database');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, 
             COUNT(ap.member_id) as participant_count
      FROM activities a
      LEFT JOIN activity_participants ap ON a.id = ap.activity_id
      GROUP BY a.id
      ORDER BY a.start_datetime ASC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const activityResult = await pool.query('SELECT * FROM activities WHERE id = $1', [req.params.id]);
    if (activityResult.rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }

    const participantsResult = await pool.query(`
      SELECT m.id, m.name, m.email, ap.status, ap.registered_at
      FROM members m
      JOIN activity_participants ap ON m.id = ap.member_id
      WHERE ap.activity_id = $1
    `, [req.params.id]);

    const activity = activityResult.rows[0];
    activity.participants = participantsResult.rows;
    
    res.json(activity);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  const { title, description, start_datetime, end_datetime, location, activity_type, max_participants } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO activities (title, description, start_datetime, end_datetime, location, activity_type, max_participants)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [title, description, start_datetime, end_datetime, location, activity_type, max_participants]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/register', async (req, res) => {
  const { member_id } = req.body;
  try {
    const result = await pool.query(`
      INSERT INTO activity_participants (activity_id, member_id, status)
      VALUES ($1, $2, 'registered')
      RETURNING *
    `, [req.params.id, member_id]);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      res.status(400).json({ error: 'Member already registered for this activity' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

router.delete('/:id/register/:member_id', async (req, res) => {
  try {
    const result = await pool.query(`
      DELETE FROM activity_participants 
      WHERE activity_id = $1 AND member_id = $2
      RETURNING *
    `, [req.params.id, req.params.member_id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Registration not found' });
    }
    res.json({ message: 'Registration removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  const { title, description, start_datetime, end_datetime, location, activity_type, max_participants } = req.body;
  try {
    const result = await pool.query(`
      UPDATE activities 
      SET title = $1, description = $2, start_datetime = $3, end_datetime = $4, 
          location = $5, activity_type = $6, max_participants = $7
      WHERE id = $8
      RETURNING *
    `, [title, description, start_datetime, end_datetime, location, activity_type, max_participants, req.params.id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM activities WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Activity not found' });
    }
    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;