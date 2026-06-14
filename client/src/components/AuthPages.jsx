import React, { useState } from 'react';
import { useHistory } from 'react-router-dom'; // 🚀 יבוא כלי הניווט הרשמי של גרסה 5
import { useAuth } from '../context/AuthContext';

const AuthPages = () => {
    const { login, register } = useAuth();
    const history = useHistory(); // 🚀 אתחול הניווט
    
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isOwner, setIsOwner] = useState(false); 
    const [userImage, setUserImage] = useState(''); 
    
    // 📍 שדות להגדרת מיקום גיאוגרפי בפרופיל המשתמש
    const [lat, setLat] = useState('32.0840'); // ברירת מחדל פתח תקווה
    const [lon, setLon] = useState('34.8878');
    
    const [message, setMessage] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage('');

        if (!email || !password) {
            setMessage('❌ Please fill in all fields.');
            return;
        }

        const role = isOwner ? 'owner' : 'customer';

        if (isRegister) {
            // 📝 בניית אובייקט מיקום מהקלט של המשתמש
            const userLocation = {
                latitude: parseFloat(lat) || 32.0840,
                longitude: parseFloat(lon) || 34.8878
            };

            // מעבירים ל-register גם את המיקום והתמונה שבחר
            const success = register(email, password, role, userImage, userLocation);
            
            if (success) {
                setMessage('🎉 Registration successful! Switching to login...');
                setTimeout(() => {
                    setIsRegister(false);
                    setMessage('');
                    setPassword('');
                }, 1500);
            } else {
                setMessage('❌ Registration failed. Email might be taken.');
            }
        } else {
            // 🔐 שלב ההתחברות: מעבירים את הנתונים ל-Context
            const success = login(email, password, role);
            
            if (success) {
                // 🚀 תיקון הבאג: ניווט כפוי באמצעות ה-Router כדי לרענן את ה-HomeScreen לפי ה-Role החדש
                if (role === 'owner') {
                    history.push('/manager');
                } else {
                    history.push('/');
                }
            } else {
                setMessage('❌ Login failed. Invalid credentials or unauthorized role.');
            }
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', border: '1px solid #ddd', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', backgroundColor: '#fff', fontFamily: 'sans-serif' }}>
            <div style={{ textAlign: 'center', backgroundColor: '#ffeeba', color: '#856404', padding: '5px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', marginBottom: '15px' }}>
                ⚠️ Local Offline Simulation Mode (Enforced Geolocation)
            </div>
            
            <h2 style={{ textAlign: 'center', color: '#00a3c4', marginBottom: '20px' }}>
                {isRegister ? 'Create Your Account' : 'Welcome to Wolt'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Email Address</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@domain.com" style={inputStyle} required />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} required />
                </div>

                {/* ✨ שדות שמופיעים אך ורק ברישום חשבון חדש */}
                {isRegister && (
                    <>
                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Avatar Image URL (Optional)</label>
                            <input type="text" value={userImage} onChange={(e) => setUserImage(e.target.value)} placeholder="https://..." style={inputStyle} />
                        </div>

                        {/* 📍 שדות קלט של קואורדינטות לפרופיל */}
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '12px' }}>Profile Latitude</label>
                                <input type="number" step="0.0001" value={lat} onChange={(e) => setLat(e.target.value)} style={inputStyle} required />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '12px' }}>Profile Longitude</label>
                                <input type="number" step="0.0001" value={lon} onChange={(e) => setLon(e.target.value)} style={inputStyle} required />
                            </div>
                        </div>
                    </>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px', padding: '10px 5px', backgroundColor: '#f9f9f9', borderRadius: '6px' }}>
                    <input type="checkbox" id="roleCheckbox" checked={isOwner} onChange={(e) => setIsOwner(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                    <label htmlFor="roleCheckbox" style={{ fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', color: '#333' }}>
                        🛠️ {isRegister ? 'Register as a Restaurant Manager' : 'Login as a Restaurant Manager'}
                    </label>
                </div>

                <button type="submit" style={{ padding: '12px', backgroundColor: '#00a3c4', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', marginTop: '10px' }}>
                    {isRegister ? 'Sign Up' : 'Log In'}
                </button>
            </form>

            {message && (
                <div style={{ marginTop: '20px', padding: '10px', borderRadius: '6px', backgroundColor: message.includes('🎉') ? '#d1e7dd' : '#f8d7da', color: message.includes('🎉') ? '#0f5132' : '#842029', fontSize: '14px', textAlign: 'center', fontWeight: 'bold' }}>
                    {message}
                </div>
            )}

            <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#666' }}>
                {isRegister ? 'Already have an account? ' : "Don't have an account yet? "}
                <span onClick={() => { setIsRegister(!isRegister); setMessage(''); }} style={{ color: '#00a3c4', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}>
                    {isRegister ? 'Log In here' : 'Register here'}
                </span>
            </div>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    boxSizing: 'border-box',
    outline: 'none',
    fontSize: '15px'
};

export default AuthPages;