const express = require('express');
const nodemailer = require('nodemailer');
const pool = require('../config/database');
const router = express.Router();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

router.post('/send', async (req, res) => {
  const { member_ids, subject, content, email_type = 'general' } = req.body;
  
  try {
    const membersResult = await pool.query(`
      SELECT * FROM members 
      WHERE id = ANY($1) AND status = 'active'
    `, [member_ids]);

    const emailPromises = membersResult.rows.map(async (member) => {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: member.email,
        subject: subject,
        html: `
          <h2>親愛的 ${member.name}，</h2>
          <div>${content}</div>
          <br>
          <p>AI私董會團隊</p>
        `
      };

      try {
        await transporter.sendMail(mailOptions);
        
        await pool.query(`
          INSERT INTO email_notifications (member_id, subject, content, email_type)
          VALUES ($1, $2, $3, $4)
        `, [member.id, subject, content, email_type]);
        
        return { success: true, member_id: member.id, email: member.email };
      } catch (error) {
        return { success: false, member_id: member.id, email: member.email, error: error.message };
      }
    });

    const results = await Promise.all(emailPromises);
    res.json({
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      details: results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/send-activity-notification', async (req, res) => {
  const { activity_id, subject, content } = req.body;
  
  try {
    const participantsResult = await pool.query(`
      SELECT m.* FROM members m
      JOIN activity_participants ap ON m.id = ap.member_id
      WHERE ap.activity_id = $1 AND m.status = 'active'
    `, [activity_id]);

    if (participantsResult.rows.length === 0) {
      return res.status(404).json({ error: 'No participants found for this activity' });
    }

    const member_ids = participantsResult.rows.map(m => m.id);
    
    const emailPromises = participantsResult.rows.map(async (member) => {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: member.email,
        subject: subject,
        html: `
          <h2>親愛的 ${member.name}，</h2>
          <div>${content}</div>
          <br>
          <p>AI私董會團隊</p>
        `
      };

      try {
        await transporter.sendMail(mailOptions);
        
        await pool.query(`
          INSERT INTO email_notifications (member_id, subject, content, email_type)
          VALUES ($1, $2, $3, 'activity')
        `, [member.id, subject, content]);
        
        return { success: true, member_id: member.id, email: member.email };
      } catch (error) {
        return { success: false, member_id: member.id, email: member.email, error: error.message };
      }
    });

    const results = await Promise.all(emailPromises);
    res.json({
      sent: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      details: results
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/history/:member_id', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT * FROM email_notifications 
      WHERE member_id = $1 
      ORDER BY sent_at DESC
    `, [req.params.member_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;