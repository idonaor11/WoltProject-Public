import React from 'react';
import { useAuth } from './context/AuthContext';
import AuthPages from './components/AuthPages';
import HomeScreen from './components/HomeScreen';

function App() {
  const { token, logout, user } = useAuth();

  return (
    <div>
      {/* Navbar עליון בסיסי שמציג את פרטי המשתמש המחובר */}
      {token && user && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 30px', backgroundColor: '#f1f1f1', borderBottom: '1px solid #ddd', fontFamily: 'sans-serif' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={user.image} alt="Profile" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #00a3c4' }} />
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{user.email}</div>
              <div style={{ fontSize: '12px', color: '#666' }}>Role: <span style={{ fontWeight: 'bold', color: user.role === 'owner' ? '#da291c' : '#00a3c4' }}>{user.role}</span></div>
            </div>
          </div>
          <button onClick={logout} style={{ padding: '8px 15px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
            🚪 Log Out
          </button>
        </div>
      )}

      {/* ניתוב תצוגה מבוסס אסימון אבטחה */}
      {token ? <HomeScreen /> : <AuthPages />}
    </div>
  );
}

export default App;