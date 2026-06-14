import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const AuthPages = () => {
    const { login } = useAuth();
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isOwner, setIsOwner] = useState(false); // Checkbox לתפקיד מנהל
    const [userImage, setUserImage] = useState(''); // תמונת פרופיל
    const [message, setMessage] = useState('');

    // פונקציה לייצור טוקן פיקטיבי שמדמה JWT אמיתי לצורך פיתוח עצמאי
    const generateMockJWT = (userEmail, userRole, imageUrl) => {
        const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
        const payload = btoa(JSON.stringify({
            email: userEmail,
            role: userRole, // 'user' או 'owner'
            image: imageUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', // תמונת דיפולט גנרית
            location: { latitude: 32.0840, longitude: 34.8878 } // פתח תקווה
        }));
        const signature = "mock_signature_for_development_only";
        return `${header}.${payload}.${signature}`;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setMessage('');

        if (!email || !password) {
            setMessage('❌ Please fill in all fields.');
            return;
        }

        if (isRegister) {
            // סימולציית רישום מוצלח (שמירה זמנית ב-Session או הודעה)
            setMessage('🎉 SIMULATION: Registration successful! Switching to login...');
            setTimeout(() => {
                setIsRegister(false);
                setMessage('');
                setPassword('');
            }, 1500);
        } else {
            // סימולציית התחברות: יוצרים טוקן לפי מה שהמשתמש בחר ומחברים אותו
            // כברירת מחדל, אם המייל מכיל את המילה owner או שסתם בא לנו, נסמלץ לפי הבחירה הקודמת
            const role = isOwner ? 'owner' : 'user';
            const mockToken = generateMockJWT(email, role, userImage);
            
            login(mockToken);
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '100px auto', padding: '30px', border: '1px solid #ddd', borderRadius: '12px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', backgroundColor: '#fff', fontFamily: 'sans-serif' }}>
            <div style={{ textAlign: 'center', backgroundColor: '#ffeeba', color: '#856404', padding: '5px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold', marginBottom: '15px' }}>
                ⚠️ Local Offline Simulation Mode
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

                {/* ה-Checkbox והתמונה זמינים גם בטופס ה-Login וגם ב-Register לצורך נוחות הניסוי כרגע */}
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px' }}>Avatar Image URL (Optional)</label>
                    <input type="text" value={userImage} onChange={(e) => setUserImage(e.target.value)} placeholder="https://..." style={inputStyle} />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '5px', padding: '10px 5px', backgroundColor: '#f9f9f9', borderRadius: '6px' }}>
                    <input type="checkbox" id="roleCheckbox" checked={isOwner} onChange={(e) => setIsOwner(e.target.checked)} style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                    <label htmlFor="roleCheckbox" style={{ fontWeight: 'bold', fontSize: '14px', cursor: 'pointer', color: '#333' }}>
                        🛠️ Login/Register as a Restaurant Manager
                    </label>
                </div>

                <button type="submit" style={{ padding: '12px', backgroundColor: '#00a3c4', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', marginTop: '10px' }}>
                    {isRegister ? 'Sign Up (Mock)' : 'Log In (Mock)'}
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