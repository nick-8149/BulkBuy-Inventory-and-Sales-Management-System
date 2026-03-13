const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', 'data');
const dbFile = path.join(dataDir, 'bulk-buy.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(dbFile);
db.pragma('journal_mode = WAL');

const createTables = () => {
  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      location TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      product TEXT NOT NULL,
      description TEXT,
      location TEXT,
      category TEXT,
      max_members INTEGER DEFAULT 10,
      status TEXT DEFAULT 'forming',
      created_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS group_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      role TEXT DEFAULT 'member',
      joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(group_id, user_id),
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id INTEGER NOT NULL,
      user_id INTEGER,
      sender_name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (group_id) REFERENCES groups(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      payload TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      group_id INTEGER,
      status TEXT,
      eta TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (group_id) REFERENCES groups(id)
    );
  `;

  db.exec(schema);
};

const seedData = () => {
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (totalUsers > 0) {
    return;
  }

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, location, avatar)
    VALUES (@name, @email, @location, @avatar)
  `);
  const insertGroup = db.prepare(`
    INSERT INTO groups (name, product, description, location, category, max_members, status, created_by)
    VALUES (@name, @product, @description, @location, @category, @max_members, @status, @created_by)
  `);
  const insertMember = db.prepare(`
    INSERT INTO group_members (group_id, user_id, role)
    VALUES (@group_id, @user_id, @role)
  `);
  const insertMessage = db.prepare(`
    INSERT INTO messages (group_id, user_id, sender_name, content)
    VALUES (@group_id, @user_id, @sender_name, @content)
  `);

  const sampleUsers = [
    { name: 'Priya Sharma', email: 'priya@example.com', location: 'Koramangala 6th Block', avatar: 'PS' },
    { name: 'Rajesh Kumar', email: 'rajesh@example.com', location: 'Koramangala 5th Block', avatar: 'RK' },
    { name: 'Anita Reddy', email: 'anita@example.com', location: 'Indiranagar', avatar: 'AR' },
    { name: 'John Doe', email: 'john@example.com', location: 'Koramangala', avatar: 'JD' }
  ];

  const userIds = sampleUsers.map((user) => insertUser.run(user).lastInsertRowid);

  const sampleGroups = [
    {
      name: 'Organic Rice Group',
      product: 'Organic Rice 25kg',
      description: 'Premium organic rice directly from farmers',
      location: 'Koramangala',
      category: 'groceries',
      max_members: 12,
      status: 'ready',
      created_by: userIds[0]
    },
    {
      name: 'Cooking Oil Savers',
      product: 'Premium Cooking Oil 5L',
      description: 'Top quality cooking oil with great savings',
      location: 'Indiranagar',
      category: 'groceries',
      max_members: 15,
      status: 'forming',
      created_by: userIds[1]
    }
  ];

  const groupIds = sampleGroups.map((group) => insertGroup.run(group).lastInsertRowid);

  const members = [
    { group_id: groupIds[0], user_id: userIds[0], role: 'member' },
    { group_id: groupIds[0], user_id: userIds[1], role: 'member' },
    { group_id: groupIds[0], user_id: userIds[2], role: 'member' },
    { group_id: groupIds[1], user_id: userIds[1], role: 'member' },
    { group_id: groupIds[1], user_id: userIds[2], role: 'member' },
    { group_id: groupIds[1], user_id: userIds[3], role: 'member' }
  ];

  members.forEach((member) => insertMember.run(member));

  const sampleMessages = [
    {
      group_id: groupIds[0],
      user_id: userIds[0],
      sender_name: 'Priya Sharma',
      content: 'Pickup confirmed for 2 PM today!'
    },
    {
      group_id: groupIds[0],
      user_id: userIds[1],
      sender_name: 'Rajesh Kumar',
      content: 'I can help with the distribution.'
    },
    {
      group_id: groupIds[1],
      user_id: userIds[2],
      sender_name: 'Anita Reddy',
      content: 'Anyone knows the exact pickup location?'
    }
  ];

  sampleMessages.forEach((message) => insertMessage.run(message));
};

createTables();
seedData();

const upsertUser = ({ name, email, location, avatar }) => {
  if (!email) {
    throw new Error('Email is required to identify users');
  }

  const existing = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (existing) {
    const updated = db
      .prepare('UPDATE users SET name = ?, location = ?, avatar = ? WHERE email = ? RETURNING *')
      .get(name || existing.name, location || existing.location, avatar || existing.avatar, email);
    return updated;
  }

  const stmt = db.prepare(`
    INSERT INTO users (name, email, location, avatar)
    VALUES (?, ?, ?, ?)
    RETURNING *
  `);
  return stmt.get(name || 'BulkBuy Member', email, location || 'Unknown', avatar || (name ? name.slice(0, 2).toUpperCase() : 'BB'));
};

const listGroups = () => {
  const groups = db
    .prepare(
      `
      SELECT 
        g.*,
        COALESCE(pm.member_count, 0) as member_count,
        creator.name as creator_name
      FROM groups g
      LEFT JOIN (
        SELECT group_id, COUNT(*) as member_count
        FROM group_members
        GROUP BY group_id
      ) pm ON g.id = pm.group_id
      LEFT JOIN users creator ON creator.id = g.created_by
      ORDER BY g.created_at DESC
    `
    )
    .all();

  return groups.map((group) => ({
    ...group,
    members: group.member_count,
    creator: group.creator_name
  }));
};

const createGroup = (data) => {
  const stmt = db.prepare(`
    INSERT INTO groups (name, product, description, location, category, max_members, status, created_by)
    VALUES (@name, @product, @description, @location, @category, @max_members, @status, @created_by)
    RETURNING *
  `);

  return stmt.get({
    ...data,
    name: data.name || `${data.product} Group`,
    status: data.status || 'forming'
  });
};

const joinGroup = ({ groupId, userId, role = 'member' }) => {
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO group_members (group_id, user_id, role)
    VALUES (?, ?, ?)
    RETURNING *
  `);
  return stmt.get(groupId, userId, role);
};

const listGroupMembers = (groupId) => {
  return db
    .prepare(
      `
      SELECT gm.id, gm.role, gm.joined_at, u.name, u.email, u.location, u.avatar
      FROM group_members gm
      JOIN users u ON u.id = gm.user_id
      WHERE gm.group_id = ?
      ORDER BY gm.joined_at ASC
    `
    )
    .all(groupId);
};

const addMessage = ({ groupId, userId, sender_name, content }) => {
  const stmt = db.prepare(`
    INSERT INTO messages (group_id, user_id, sender_name, content)
    VALUES (?, ?, ?, ?)
    RETURNING *
  `);
  return stmt.get(groupId, userId || null, sender_name, content);
};

const listMessages = (groupId, limit = 100) => {
  return db
    .prepare(
      `
      SELECT m.*, u.avatar
      FROM messages m
      LEFT JOIN users u ON u.id = m.user_id
      WHERE m.group_id = ?
      ORDER BY m.created_at DESC
      LIMIT ?
    `
    )
    .all(groupId, limit)
    .reverse();
};

const saveWishlistItem = ({ userId, product_name, payload }) => {
  const stmt = db.prepare(`
    INSERT INTO wishlists (user_id, product_name, payload)
    VALUES (?, ?, ?)
    RETURNING *
  `);
  return stmt.get(userId, product_name, JSON.stringify(payload || {}));
};

const listWishlist = (userId) => {
  return db
    .prepare('SELECT * FROM wishlists WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId)
    .map((item) => ({
      ...item,
      payload: item.payload ? JSON.parse(item.payload) : null
    }));
};

const getUserState = (userId) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) {
    return null;
  }

  const createdGroups = db.prepare('SELECT * FROM groups WHERE created_by = ? ORDER BY created_at DESC').all(userId);
  const joinedGroups = db
    .prepare(
      `
      SELECT g.*, gm.role, gm.joined_at
      FROM group_members gm
      JOIN groups g ON g.id = gm.group_id
      WHERE gm.user_id = ?
      ORDER BY gm.joined_at DESC
    `
    )
    .all(userId);
  const wishlist = listWishlist(userId);
  const messages = db.prepare('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(userId);

  return {
    user,
    createdGroups,
    joinedGroups,
    wishlist,
    messages
  };
};

const getGroupById = (groupId) => {
  return db.prepare('SELECT * FROM groups WHERE id = ?').get(groupId);
};

module.exports = {
  db,
  createGroup,
  listGroups,
  joinGroup,
  listGroupMembers,
  listMessages,
  addMessage,
  upsertUser,
  saveWishlistItem,
  listWishlist,
  getUserState,
  getGroupById
};


