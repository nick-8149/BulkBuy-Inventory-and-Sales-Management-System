import { io } from 'socket.io-client';

const API_URL = 'http://localhost:3001';
let socket;

export const initSocket = (userId, userName) => {
  socket = io(API_URL, {
    withCredentials: true,
    extraHeaders: {
      'Access-Control-Allow-Origin': 'http://localhost:3000'
    }
  });

  // Handle connection
  socket.on('connect', () => {
    console.log('Connected to WebSocket server');
  });

  return socket;
};

export const joinGroup = (groupId, userId, userName) => {
  if (socket) {
    socket.emit('join_group', { groupId, userId, userName });
  }
};

export const sendMessage = (groupId, userId, content) => {
  if (socket) {
    socket.emit('send_message', { groupId, userId, content });
  }
};

export const onMessageReceived = (callback) => {
  if (socket) {
    socket.on('new_message', callback);
  }
};

export const onUserJoined = (callback) => {
  if (socket) {
    socket.on('user_joined', callback);
  }
};

export const onUserLeft = (callback) => {
  if (socket) {
    socket.on('user_left', callback);
  }
};

export const onGroupMembers = (callback) => {
  if (socket) {
    socket.on('group_members', callback);
  }
};

export const disconnect = () => {
  if (socket) {
    socket.disconnect();
  }
};
