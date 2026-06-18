import React, { useState } from 'react';
import { useHistory } from 'react-router-dom'; // 🚀 יבוא כלי הניווט הרשמי של גרסה 5
import { useAuth } from '../context/AuthContext';

const AuthPages = () => {
    const { login, register } = useAuth();
    const history = useHistory(); // 🚀 אתחול הניווט
    
    const [isRegister, setIsRegister] = useState(false);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isOwner, setIsOwner] = useState(false);
    const [userImage, setUserImage] = useState(''); 
    
    // 📍 שדות להגדרת מיקום גיאוגרפי בפרופיל המשתמש
    const [lat, setLat] = useState('32.0840'); // ברירת מחדל פתח תקווה
    const [lon, setLon] = useState('34.8878');
    
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        
        // 🛑 חובה להזין שם משתמש בזמן הרשמה!
        if (isRegister && !fullName.trim()) {
            setMessage('❌ Please enter your Full Name.');
            return;
        }
        if (!email || !password) {
            setMessage('❌ Please fill in all fields.');
            return;
        }

        const role = isOwner ? 'owner' : 'customer';

        if (isRegister) {
            // 🔒 ולידציית סיסמה: לפחות 8 תווים הכוללים אותיות וגם מספרים
            const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d).{8,}$/;
            if (!passwordRegex.test(password)) {
                setMessage('❌ Password must be at least 8 characters, including letters & numbers.');
                return;
            }

            // 🔒 בדיקת התאמה בין הסיסמה לאימות הסיסמה
            if (password !== confirmPassword) {
                setMessage('❌ Passwords do not match.');
                return;
            }

            // 📝 בניית אובייקט מיקום מהקלט של המשתמש
            const userLocation = {
                latitude: parseFloat(lat) || 32.0840,
                longitude: parseFloat(lon) || 34.8878
            };

            // 🚀 התיקון: מעבירים את ה-fullName כפרמטר השישי ל-Context!
            const success = await register(email, password, role, userImage, userLocation, fullName);
            
            if (success) {
                setMessage('🎉 Registration successful! Switching to login...');
                setTimeout(() => {
                    setIsRegister(false);
                    setMessage('');
                    setPassword('');
                    setConfirmPassword('');
                    setFullName(''); // מנקה את השדה בסיום
                }, 1500);
            } else {
                setMessage('❌ Registration failed. Email might be taken.');
            }
        } else {
            // 🔐 התחברות רגילה, השרת ימשוך את השם לבד מהטוקן המאובטח
            const success = await login(email, password, role);
            
            if (success) {
                // 🚀 תיקון באג המסך הלבן: הפניה בטוחה לעמוד הבית הראשי של הלקוח
                history.push('/');
            } else {
                setMessage('❌ Login failed. Invalid credentials or unauthorized role.');
            }
        }
    };

    return (
        <div style={{
            minHeight: '100vh', backgroundColor: 'var(--bg-color)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Inter, sans-serif', padding: '20px',
        }}>
            <div style={{
                width: '100%', maxWidth: '420px',
                backgroundColor: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-xl, 32px)',
                boxShadow: 'var(--shadow-lg)',
                padding: '40px 36px',
            }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 900, fontSize: '32px', color: 'var(--brand, #009de0)' }}>
                        🍽 wolt
                    </div>
                    <h2 style={{
                        fontFamily: 'Nunito, sans-serif', fontWeight: 800,
                        fontSize: '20px', color: 'var(--text-primary)',
                        margin: '8px 0 0 0',
                    }}>
                        {isRegister ? 'Create an account' : 'Welcome back!'}
                    </h2>
                </div>
                
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {isRegister && (
                        <div>
                            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)' }}>Full Name *</label>
                            <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Eli Copter" style={inputStyle} required />
                        </div>
                    )}
                    <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)' }}>Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@domain.com" style={inputStyle} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)' }}>Password</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={inputStyle} required />
                        {isRegister && (
                            <p style={{ margin: '6px 0 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                                * Must be at least 8 characters, including letters & numbers.
                            </p>
                        )}
                    </div>

                    {isRegister && (
                        <>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)' }}>Confirm Password</label>
                                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••" style={inputStyle} required />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '13px', color: 'var(--text-secondary)' }}>Profile Avatar</label>
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                            if (file.size > 2 * 1024 * 1024) {
                                                alert("הקובץ גדול מדי! אנא בחר תמונה הקטנה מ-2MB.");
                                                e.target.value = "";
                                                return;
                                            }
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setUserImage(reader.result);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                    style={{ ...inputStyle, padding: '8px', cursor: 'pointer' }} 
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '12px', color: 'var(--text-secondary)' }}>Latitude</label>
                                    <input type="number" step="0.0001" value={lat} onChange={e => setLat(e.target.value)} style={inputStyle} required />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '12px', color: 'var(--text-secondary)' }}>Longitude</label>
                                    <input type="number" step="0.0001" value={lon} onChange={e => setLon(e.target.value)} style={inputStyle} required />
                                </div>
                            </div>
                        </>
                    )}

                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '12px 14px', backgroundColor: 'var(--bg-color)',
                        borderRadius: 'var(--radius-md, 16px)', border: '1px solid var(--border-color)',
                    }}>
                        <input type="checkbox" id="roleCheckbox" checked={isOwner} onChange={e => setIsOwner(e.target.checked)}
                            style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#009de0' }} />
                        <label htmlFor="roleCheckbox" style={{ fontWeight: 600, fontSize: '13px', cursor: 'pointer', color: 'var(--text-primary)' }}>
                            🛠️ {isRegister ? 'Register as Restaurant Manager' : 'Log in as Restaurant Manager'}
                        </label>
                    </div>

                    <button type="submit" style={{
                        padding: '13px', backgroundColor: 'var(--brand, #009de0)', color: 'white',
                        border: 'none', borderRadius: '999px',
                        fontFamily: 'Nunito, sans-serif', fontWeight: 800, cursor: 'pointer', fontSize: '16px',
                        marginTop: '4px', boxShadow: '0 4px 14px rgba(0,157,224,0.35)',
                        transition: 'background 0.2s, transform 0.1s',
                    }}>
                        {isRegister ? 'Create Account' : 'Log In'}
                    </button>
                </form>

                {message && (
                    <div style={{
                        marginTop: '16px', padding: '12px', borderRadius: 'var(--radius-md, 16px)',
                        backgroundColor: message.includes('🎉') ? '#dcfce7' : '#fee2e2',
                        color: message.includes('🎉') ? '#166534' : '#991b1b',
                        fontSize: '13px', textAlign: 'center', fontWeight: 600,
                    }}>
                        {message}
                    </div>
                )}

                <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {isRegister ? 'Already have an account? ' : "Don't have an account? "}
                    <span onClick={() => { setIsRegister(!isRegister); setMessage(''); setConfirmPassword(''); setFullName(''); }}
                        style={{ color: 'var(--brand, #009de0)', cursor: 'pointer', fontWeight: 700, textDecoration: 'underline' }}>
                        {isRegister ? 'Log in' : 'Sign up'}
                    </span>
                </div>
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