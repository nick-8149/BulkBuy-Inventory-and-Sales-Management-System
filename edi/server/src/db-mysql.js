const mysql = require("mysql2/promise");

let pool;

async function initDb() {
  try {
    // Create connection pool with additional options
    pool = mysql.createPool({
      host: process.env.DB_HOST || "localhost",
      user: process.env.DB_USER || "bulkuser",
      password: process.env.DB_PASS || "bulkpass",
      database: process.env.DB_NAME || "bulkbuy",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      multipleStatements: true,  // Enable multiple statements
      namedPlaceholders: true,   // Enable named placeholders
      decimalNumbers: true       // Return numbers as numbers, not strings
    });

    // Set timezone to UTC
    const conn = await pool.getConnection();
    await conn.query("SET time_zone = '+00:00'");
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");
    conn.release();

    // Initialize schema
    await ensureSchema();
    console.log("✅ Database initialized successfully");
    return pool;
  } catch (err) {
    console.error("❌ Failed to initialize database:", err.message);
    if (err.code === 'ER_BAD_DB_ERROR') {
      console.error("Please make sure the database exists and the user has proper permissions.");
    } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error("Please check your database credentials in the .env file");
    }
    process.exit(1);
  }
}

async function ensureSchema() {
  const conn = await pool.getConnection();
  
  try {
    // Create users table first
    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE,
        phone VARCHAR(20) UNIQUE,
        password VARCHAR(255) NOT NULL,
        avatar_url VARCHAR(512),
        location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_phone (phone)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Then create groups table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS \`groups\` (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        product VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        category VARCHAR(64),
        max_members INT DEFAULT 10,
        status ENUM('forming', 'active', 'completed', 'cancelled') DEFAULT 'forming',
        created_by INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_status (status),
        INDEX idx_created_by (created_by)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Create group members table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS group_members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        group_id INT NOT NULL,
        user_id INT NOT NULL,
        role ENUM('admin', 'moderator', 'member', 'collector') DEFAULT 'member',
        volunteer_bonus DOUBLE DEFAULT 0,
        is_distributor BOOLEAN DEFAULT FALSE,
        joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_seen TIMESTAMP NULL,
        FOREIGN KEY (group_id) REFERENCES \`groups\`(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE KEY unique_membership (group_id, user_id),
        INDEX idx_group_member (group_id, user_id),
        INDEX idx_user_groups (user_id, group_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const [vbCol] = await conn.query("SHOW COLUMNS FROM group_members LIKE 'volunteer_bonus'");
    if (!Array.isArray(vbCol) || vbCol.length === 0) {
      await conn.query("ALTER TABLE group_members ADD COLUMN volunteer_bonus DOUBLE DEFAULT 0");
    }
    const [isdCol] = await conn.query("SHOW COLUMNS FROM group_members LIKE 'is_distributor'");
    if (!Array.isArray(isdCol) || isdCol.length === 0) {
      await conn.query("ALTER TABLE group_members ADD COLUMN is_distributor BOOLEAN DEFAULT FALSE");
    }

    // Add latitude/longitude to groups if missing (compatible with older MySQL/MariaDB)
    const [latCol] = await conn.query("SHOW COLUMNS FROM `groups` LIKE 'latitude'");
    if (!Array.isArray(latCol) || latCol.length === 0) {
      await conn.query("ALTER TABLE `groups` ADD COLUMN latitude DOUBLE NULL");
    }
    const [lonCol] = await conn.query("SHOW COLUMNS FROM `groups` LIKE 'longitude'");
    if (!Array.isArray(lonCol) || lonCol.length === 0) {
      await conn.query("ALTER TABLE `groups` ADD COLUMN longitude DOUBLE NULL");
    }
    try {
      await conn.query("ALTER TABLE `groups` ADD INDEX idx_groups_lat_lon (latitude, longitude)");
    } catch (_) {}

    // Create messages table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        group_id INT NOT NULL,
        user_id INT NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
        is_edited BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (group_id) REFERENCES \`groups\`(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_group_messages (group_id, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Create notifications table
    await conn.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        type VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT FALSE,
        related_id INT,
        related_type VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_notifications (user_id, is_read, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Enable foreign key checks after all tables are created
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    console.log("✅ Database schema updated successfully");
  } catch (error) {
    console.error("❌ Error setting up database schema:", error.message);
    throw error;
  } finally {
    if (conn) conn.release();
  }
}

// Get a connection from the pool
async function getConnection() {
  return await pool.getConnection();
}

// Execute a query with parameters
async function query(sql, params = []) {
  const conn = await getConnection();
  try {
    const [rows] = await conn.query(sql, params);
    return rows;
  } finally {
    conn.release();
  }
}

// Execute a query and return the first row
async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0];
}

async function getGroupById(groupId) {
  return await queryOne("SELECT * FROM `groups` WHERE id = ?", [groupId]);
}

async function addMessage({ groupId, userId, content }) {
  const conn = await getConnection();
  try {
    const [result] = await conn.query(
      "INSERT INTO messages (group_id, user_id, content, created_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)",
      [groupId, userId, content]
    );
    const inserted = await queryOne("SELECT * FROM messages WHERE id = ?", [result.insertId]);
    return inserted;
  } finally {
    conn.release();
  }
}

async function joinGroup({ groupId, userId, role = 'member' }) {
  const group = await getGroupById(groupId);
  const [{ c }] = await query(
    "SELECT COUNT(*) AS c FROM group_members WHERE group_id = ?",
    [groupId]
  );
  const capacity = group?.max_members ?? 10;
  if (Number(c) >= Number(capacity)) {
    const err = new Error("group is full");
    // Attach code for higher-level handling
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    err.code = "GROUP_FULL";
    throw err;
  }
  await query(
    "INSERT IGNORE INTO group_members (group_id, user_id, role, joined_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)",
    [groupId, userId, role]
  );
  if (role === 'collector') {
    await query(
      "UPDATE group_members SET volunteer_bonus = ?, is_distributor = TRUE WHERE group_id = ? AND user_id = ?",
      [50, groupId, userId]
    );
  }
  return true;
}

async function listGroupMembers(groupId) {
  return await query(
    "SELECT gm.user_id, gm.role, gm.volunteer_bonus, gm.is_distributor, gm.joined_at, u.name, u.email, u.avatar_url FROM group_members gm JOIN users u ON u.id = gm.user_id WHERE gm.group_id = ? ORDER BY gm.joined_at ASC",
    [groupId]
  );
}

module.exports = {
  initDb,
  getConnection,
  query,
  queryOne,
  pool: () => pool,
  getGroupById,
  addMessage,
  joinGroup,
  listGroupMembers,
};
