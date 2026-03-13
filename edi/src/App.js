import React, { useState } from 'react';
import GroupChat from './components/GroupChat';
import './App.css';

function App() {
  // In a real app, these would come from your authentication system
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    // In a real app, you would validate credentials here
    const userId = Math.floor(Math.random() * 10000); // Temporary user ID
    setUserId(userId);
    setUserName(\User_\\);
    setIsLoggedIn(true);
  };

  if (!isLoggedIn) {
    return (
      <div className="login-container">
        <h1>Welcome to Group Chat</h1>
        <form onSubmit={handleLogin}>
          <input 
            type="text" 
            placeholder="Enter your name" 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)}
            required 
          />
          <button type="submit">Join Chat</button>
        </form>
      </div>
    );
  }

  return (
    <div className="App">
      <header>
        <h1>Group Chat</h1>
        <p>Welcome, {userName}!</p>
      </header>
      <main>
        <GroupChat 
          groupId="1" // This would typically come from your routing or state
          userId={userId}
          userName={userName}
        />
      </main>
    </div>
  );
}

export default App;
