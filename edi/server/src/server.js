const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Store active users
const activeUsers = new Map();

// In-memory store
const store = {
  users: [],
  groups: [],
  groupMembers: [],
  messages: [],
  wishlists: []
};

let nextIds = { user: 1, group: 1, member: 1, message: 1, wishlist: 1 };

const toInt = (x) => Number.parseInt(String(x), 10);
const nowIso = () => new Date().toISOString();

/**
 * Validation helpers
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 6;

const validateEmail = (email) => {
  if (!email || typeof email !== 'string') {
    return 'Email is required';
  }
  if (email.trim().length === 0) {
    return 'Email cannot be empty';
  }
  if (email.length > 255) {
    return 'Email is too long';
  }
  if (!EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};

const validateName = (name) => {
  if (!name || typeof name !== 'string') {
    return 'Full name is required';
  }
  if (name.trim().length === 0) {
    return 'Name cannot be empty';
  }
  if (name.length < 2) {
    return 'Name must be at least 2 characters long';
  }
  if (name.length > 100) {
    return 'Name is too long';
  }
  if (!/^[a-zA-Z\s'-]+$/.test(name)) {
    return 'Name can only contain letters, spaces, and hyphens';
  }
  return null;
};

const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    return 'Password is required';
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`;
  }
  // Check for uppercase, lowercase, and number
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
};

const validateLocation = (location) => {
  if (!location || typeof location !== 'string') {
    return null; // Location is optional
  }
  if (location.trim().length > 0) {
    if (location.length < 2) {
      return 'Location must be at least 2 characters long';
    }
    if (location.length > 100) {
      return 'Location is too long';
    }
  }
  return null;
};

const upsertUser = ({ name, email, location }) => {
  if (!email) return null;
  let existing = store.users.find((u) => u.email === email);
  if (!existing) {
    existing = { id: nextIds.user++, name: name || 'Member', email, location: location || null, created_at: nowIso() };
    store.users.push(existing);
  } else {
    if (name) existing.name = name;
    if (location) existing.location = location;
  }
  return existing;
};

const getUserByEmail = (email) => store.users.find((u) => u.email === email) || null;
const getGroupById = (id) => store.groups.find((g) => toInt(g.id) === toInt(id)) || null;
const listGroups = () => [...store.groups].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
const createGroup = (data) => {
  const g = {
    id: nextIds.group++,
    name: data.name || (data.product ? `${data.product} Group` : 'Untitled'),
    product: data.product || 'Unknown',
    description: data.description || '',
    location: data.location || '',
    category: data.category || '',
    max_members: toInt(data.max_members ?? data.maxMembers ?? 10),
    status: data.status || 'forming',
    created_by: data.created_by || null,
    created_at: nowIso(),
    updated_at: nowIso(),
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null
  };
  store.groups.push(g);
  return g;
};
const countMembers = (groupId) => store.groupMembers.filter((m) => toInt(m.group_id) === toInt(groupId)).length;
const joinGroup = ({ groupId, userId, role = 'member' }) => {
  const gid = toInt(groupId);
  const group = getGroupById(gid);
  const capacity = toInt(group?.max_members ?? 10);
  if (countMembers(gid) >= capacity) {
    const err = new Error('group is full');
    // @ts-ignore
    err.code = 'GROUP_FULL';
    throw err;
  }
  const exists = store.groupMembers.find((m) => toInt(m.group_id) === gid && toInt(m.user_id) === toInt(userId));
  if (!exists) {
    const volunteerBonus = role === 'collector' ? 50 : 0; // fixed bonus for volunteers
    const isDistributor = role === 'collector' ? true : false;
    store.groupMembers.push({ id: nextIds.member++, group_id: gid, user_id: toInt(userId), role, joined_at: nowIso(), volunteer_bonus: volunteerBonus, is_distributor: isDistributor });
  }
  return true;
};
const listGroupMembers = (groupId) => {
  const gid = toInt(groupId);
  return store.groupMembers
    .filter((m) => toInt(m.group_id) === gid)
    .map((m) => {
      const u = store.users.find((u) => toInt(u.id) === toInt(m.user_id));
      return { user_id: m.user_id, role: m.role, volunteer_bonus: m.volunteer_bonus, is_distributor: m.is_distributor, joined_at: m.joined_at, name: u?.name, email: u?.email, avatar_url: null };
    })
    .sort((a, b) => new Date(a.joined_at) - new Date(b.joined_at));
};
const addMessage = ({ groupId, userId, sender_name, content }) => {
  const msg = { id: nextIds.message++, group_id: toInt(groupId), user_id: toInt(userId), sender_name: sender_name || 'Member', content, created_at: nowIso(), is_edited: false };
  store.messages.push(msg);
  return msg;
};
const listMessages = (groupId) => {
  const gid = toInt(groupId);
  return store.messages.filter((m) => toInt(m.group_id) === gid).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
};

// Seed initial groups with coordinates for Pune
if (store.groups.length === 0) {
  const seeds = [
    { product: 'Organic Rice 25kg', name: 'Pune Rice Group', location: 'Shivajinagar, Pune', category: 'groceries', max_members: 12, latitude: 18.5308, longitude: 73.8470 },
    { product: 'Premium Cooking Oil 5L', name: 'Pune Oil Savers', location: 'Deccan Gymkhana, Pune', category: 'groceries', max_members: 10, latitude: 18.5160, longitude: 73.8415 },
    { product: 'Vegetables Combo Box', name: 'Pune Veggies Collective', location: 'Model Colony, Pune', category: 'vegetables', max_members: 15, latitude: 18.5386, longitude: 73.8419 },
    { product: 'Detergent & Cleaning Pack', name: 'Pune Essentials', location: 'JM Road, Pune', category: 'household', max_members: 12, latitude: 18.5205, longitude: 73.8530 },
    { product: 'Whole Wheat Atta 20kg', name: 'Pune Atta Group', location: 'FC Road, Pune', category: 'groceries', max_members: 10, latitude: 18.5204, longitude: 73.8430 },
    // Additional nearby groups within ~1-2 km radius
    { product: 'Masala Spice Pack', name: 'Shivaji Masala Group', location: 'Shivajinagar, Pune', category: 'groceries', max_members: 8, latitude: 18.5315, longitude: 73.8480 },
    { product: 'Fresh Milk Bulk', name: 'Deccan Milk Collective', location: 'Deccan Gymkhana, Pune', category: 'dairy', max_members: 10, latitude: 18.5155, longitude: 73.8420 },
    { product: 'Fruit Box', name: 'Model Colony Fruits', location: 'Model Colony, Pune', category: 'fruits', max_members: 12, latitude: 18.5390, longitude: 73.8430 }
  ];
  seeds.forEach((s) => createGroup(s));
}

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Handle joining a group
  socket.on('join_group', async ({ groupId, userId, userName }) => {
    try {
      const members = await listGroupMembers(groupId);
      const group = await getGroupById(groupId);
      const capacity = group?.max_members ?? 10;
      if (members.length >= capacity) {
        io.to(socket.id).emit('group_full', { groupId, capacity });
        return;
      }

      await socket.join(`group_${groupId}`);
      activeUsers.set(socket.id, { userId, groupId, userName });
      
      // Notify others in the group
      socket.to(`group_${groupId}`).emit('user_joined', {
        userId,
        userName,
        groupId,
        timestamp: new Date()
      });

      // Send current group members
      const membersNow = await listGroupMembers(groupId);
      io.to(socket.id).emit('group_members', membersNow);
    } catch (error) {
      console.error('Error joining group:', error);
    }
  });

  // Handle new messages
  socket.on('send_message', async ({ groupId, userId, content }) => {
    try {
      const u = store.users.find((u) => toInt(u.id) === toInt(userId));
      const message = addMessage({ groupId, userId, sender_name: u?.name || 'Member', content });
      io.to(`group_${groupId}`).emit('new_message', message);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    const userData = activeUsers.get(socket.id);
    if (userData) {
      socket.to(`group_${userData.groupId}`).emit('user_left', {
        userId: userData.userId,
        userName: userData.userName,
        timestamp: new Date()
      });
      activeUsers.delete(socket.id);
    }
    console.log('Client disconnected:', socket.id);
  });
});

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Users: sync (upsert by email)
app.post('/api/users/sync', async (req, res) => {
  try {
    const { email, name, location } = req.body || {};
    
    // Validate email
    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({ error: emailError, field: 'email' });
    }
    
    // Validate name if provided
    if (name) {
      const nameError = validateName(name);
      if (nameError) {
        return res.status(400).json({ error: nameError, field: 'name' });
      }
    }
    
    // Validate location if provided
    if (location) {
      const locationError = validateLocation(location);
      if (locationError) {
        return res.status(400).json({ error: locationError, field: 'location' });
      }
    }
    
    // Upsert user
    const user = upsertUser({ email, name, location });
    if (!user) {
      return res.status(400).json({ error: 'Failed to sync user' });
    }
    
    res.json({ data: user });
  } catch (err) {
    console.error('Sync user error:', err);
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// User state
app.get('/api/state/:email', async (req, res) => {
  try {
    const email = req.params.email;
    
    // Validate email
    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({ error: emailError });
    }
    
    const user = getUserByEmail(email);
    if (!user) {
      return res.json({
        data: {
          user: null,
          joinedGroups: [],
          createdGroups: [],
          wishlist: []
        }
      });
    }
    
    const joinedGroups = store.groupMembers
      .filter((gm) => toInt(gm.user_id) === toInt(user.id))
      .map((gm) => ({ ...getGroupById(gm.group_id), role: gm.role, volunteer_bonus: gm.volunteer_bonus || 0, is_distributor: gm.is_distributor || false }))
      .filter(Boolean);
    const createdGroups = store.groups.filter((g) => toInt(g.created_by) === toInt(user.id));
    const wishlist = store.wishlists.filter((w) => toInt(w.user_id) === toInt(user.id));
    
    res.json({
      data: {
        user,
        joinedGroups,
        createdGroups,
        wishlist
      }
    });
  } catch (err) {
    console.error('Get state error:', err);
    res.status(500).json({ error: 'Internal server error', message: err.message });
  }
});

// Wishlist (stub)
app.post('/api/wishlist', async (req, res) => {
  try {
    const { userId, product_name, payload } = req.body || {};
    if (!userId || !product_name) return res.status(400).send('userId and product_name required');
    const item = { id: nextIds.wishlist++, user_id: toInt(userId), product_name, payload: payload || {}, created_at: nowIso() };
    store.wishlists.push(item);
    res.json(item);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Location lookup (stub)
app.post('/api/location/lookup', async (req, res) => {
  const { latitude, longitude } = req.body || {};
  if (latitude && longitude) {
    return res.json({ label: `${Number(latitude).toFixed(4)}°N, ${Number(longitude).toFixed(4)}°E` });
  }
  res.json({ label: 'Koramangala, Bangalore' });
});

// Groups
app.get('/api/groups', async (req, res) => {
  try {
    const groups = listGroups();
    res.json(groups);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// Nearby groups with Haversine filtering (must come BEFORE :id route)
app.get('/api/groups/nearby', async (req, res) => {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const radiusKm = Number(req.query.radius_km || req.query.radius || 5);
    if (!lat || !lng || !radiusKm) return res.status(400).send('lat, lng, radius_km required');
    const toRad = (x) => (x * Math.PI) / 180;
    const dist = (aLat, aLng, bLat, bLng) => {
      const R = 6371;
      const dLat = toRad(bLat - aLat);
      const dLon = toRad(bLng - aLng);
      const lat1 = toRad(aLat);
      const lat2 = toRad(bLat);
      const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      return 2 * R * Math.asin(Math.sqrt(h));
    };
    const rows = listGroups()
      .filter((g) => g.latitude != null && g.longitude != null)
      .map((g) => ({ ...g, distance_km: dist(lat, lng, Number(g.latitude), Number(g.longitude)) }))
      .filter((g) => g.distance_km <= radiusKm)
      .sort((a, b) => a.distance_km - b.distance_km);
    res.json(rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/groups/:id', async (req, res) => {
  try {
    const group = getGroupById(req.params.id);
    if (!group) return res.status(404).send('Not found');
    res.json(group);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post('/api/groups', async (req, res) => {
  try {
    const group = createGroup(req.body || {});
    res.status(201).json(group);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post('/api/groups/:id/join', async (req, res) => {
  try {
    const groupId = req.params.id;
    let { userId, role, user } = req.body || {};
    if (!userId && user?.email) {
      const createdOrExisting = upsertUser({ name: user.name || 'Member', email: user.email, location: user.location || null });
      userId = createdOrExisting?.id;
    }
    if (!userId) return res.status(400).send('userId required');
    try {
      joinGroup({ groupId, userId, role });
      res.json({ ok: true });
    } catch (err) {
      if (err?.code === 'GROUP_FULL' || /group is full/i.test(err?.message || '')) {
        return res.status(409).send('group is full');
      }
      throw err;
    }
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post('/api/groups/:id/leave', async (req, res) => {
  try {
    const groupId = req.params.id;
    const { userId } = req.body || {};
    store.groupMembers = store.groupMembers.filter((m) => !(toInt(m.group_id) === toInt(groupId) && toInt(m.user_id) === toInt(userId)));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get('/api/groups/:id/members', async (req, res) => {
  try {
    const members = listGroupMembers(req.params.id);
    res.json(members);
  } catch (err) {
    res.status(500).send(err.message);
  }
});


app.get('/api/groups/:id/messages', async (req, res) => {
  try {
    const rows = listMessages(req.params.id);
    res.json(rows);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post('/api/groups/:id/messages', async (req, res) => {
  try {
    const groupId = req.params.id;
    const { userId, content } = req.body || {};
    const u = store.users.find((u) => toInt(u.id) === toInt(userId));
    const message = addMessage({ groupId, userId, sender_name: u?.name || 'Member', content });
    io.to(`group_${groupId}`).emit('new_message', message);
    res.status(201).json(message);
  } catch (err) {
    res.status(500).send(err.message);
  }
});
