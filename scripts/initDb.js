const pool = require('../config/database');

const createTables = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS members (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20),
        company VARCHAR(100),
        position VARCHAR(100),
        join_date DATE DEFAULT CURRENT_DATE,
        status VARCHAR(20) DEFAULT 'active',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS activities (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        start_datetime TIMESTAMP NOT NULL,
        end_datetime TIMESTAMP,
        location VARCHAR(200),
        activity_type VARCHAR(50) DEFAULT 'meeting',
        max_participants INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_participants (
        id SERIAL PRIMARY KEY,
        activity_id INTEGER REFERENCES activities(id) ON DELETE CASCADE,
        member_id INTEGER REFERENCES members(id) ON DELETE CASCADE,
        status VARCHAR(20) DEFAULT 'registered',
        registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(activity_id, member_id)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_notifications (
        id SERIAL PRIMARY KEY,
        member_id INTEGER REFERENCES members(id) ON DELETE CASCADE,
        subject VARCHAR(200) NOT NULL,
        content TEXT NOT NULL,
        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        email_type VARCHAR(50) DEFAULT 'general'
      );
    `);

    console.log('Database tables created successfully!');
  } catch (error) {
    console.error('Error creating tables:', error);
  }
};

const insertSampleData = async () => {
  try {
    await pool.query(`
      INSERT INTO members (name, email, phone, company, position, notes) VALUES
      ('張志明', 'chang@example.com', '0912-345-678', 'AI創新公司', 'CEO', '對AI技術有深度見解'),
      ('李美華', 'lee@example.com', '0923-456-789', '智慧科技', 'CTO', '機器學習專家'),
      ('王大偉', 'wang@example.com', '0934-567-890', '數位轉型顧問', '創辦人', '企業數位化專家'),
      ('陳小芳', 'chen@example.com', '0945-678-901', 'FinTech新創', '產品總監', '金融科技領域經驗豐富'),
      ('林志豪', 'lin@example.com', '0956-789-012', 'EdTech平台', '營運長', '教育科技創新者')
      ON CONFLICT (email) DO NOTHING;
    `);

    await pool.query(`
      INSERT INTO activities (title, description, start_datetime, end_datetime, location, activity_type, max_participants) VALUES
      ('AI私董會月例會', '討論最新AI趨勢與商業應用', '2024-09-15 14:00:00', '2024-09-15 17:00:00', '台北101會議室', 'board_meeting', 10),
      ('機器學習工作坊', '實戰機器學習模型開發', '2024-09-22 09:00:00', '2024-09-22 16:00:00', '科技園區培訓中心', 'workshop', 20),
      ('AI商業策略分享會', '成功AI應用案例分享', '2024-09-29 19:00:00', '2024-09-29 21:00:00', '創業基地會議廳', 'networking', 30);
    `);

    const membersResult = await pool.query('SELECT id FROM members LIMIT 5');
    const activityResult = await pool.query('SELECT id FROM activities');
    
    for (let activity of activityResult.rows) {
      for (let i = 0; i < Math.min(3, membersResult.rows.length); i++) {
        await pool.query(`
          INSERT INTO activity_participants (activity_id, member_id, status) VALUES
          ($1, $2, 'registered')
          ON CONFLICT (activity_id, member_id) DO NOTHING;
        `, [activity.id, membersResult.rows[i].id]);
      }
    }

    console.log('Sample data inserted successfully!');
  } catch (error) {
    console.error('Error inserting sample data:', error);
  }
};

const initializeDatabase = async () => {
  await createTables();
  await insertSampleData();
  process.exit(0);
};

if (require.main === module) {
  initializeDatabase();
}

module.exports = { createTables, insertSampleData };