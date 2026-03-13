import React, { useEffect, useState, useRef } from 'react';
import { initSocket, joinGroup, sendMessage, onMessageReceived, onUserJoined, onUserLeft, onGroupMembers } from '../services/socketService';

const GroupChat = ({ groupId, userId, userName }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [members, setMembers] = useState([]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    const socket = initSocket(userId, userName);
    
    // Join the group
    joinGroup(groupId, userId, userName);

    // Set up event listeners
    onMessageReceived((message) => {
      setMessages(prev => [...prev, message]);
    });

    onUserJoined((user) => {
      setMembers(prev => [...prev, user]);
    });

    onUserLeft((user) => {
      setMembers(prev => prev.filter(member => member.userId !== user.userId));
    });

    onGroupMembers((membersList) => {
      setMembers(membersList);
    });

    // Clean up on unmount
    return () => {
      socket.disconnect();
    };
  }, [groupId, userId, userName]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessage(groupId, userId, newMessage);
      setNewMessage('');
    }
  };

  return (
    <div className="chat-container">
      <div className="members-list">
        <h3>Group Members</h3>
        <ul>
          {members.map(member => (
            <li key={member.id}>{member.userName || 'Anonymous'}</li>
          ))}
        </ul>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className="message">
            <strong>{msg.sender_name}: </strong>
            {msg.content}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-form">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default GroupChat;
