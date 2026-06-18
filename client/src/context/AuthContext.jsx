import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            try {
                // מפענחים את ה-JWT האמיתי שמגיע מהשרת
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const payload = JSON.parse(window.atob(base64));
                
                setUser({
                    id: payload.userId,
                    email: payload.email,
                    name: payload.name, // 🚀 תיקון: שולפים את השם מהטוקן
                    role: payload.role, 
                    image: payload.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                    location: payload.location
                });
            } catch (e) {
                console.error("Invalid token", e);
                logout();
            }
        } else {
            setUser(null);
        }
        setLoading(false);
    }, [token]);

    // 🌐 התחברות אמיתית מול שרת ה-Express בפורט 5000 עם עדכון סטייט מיידי
    const login = async (email, password, requestedRole) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, requestedRole }) // 🚀 סנכרון שם השדה מול ה-Backend
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "ההתחברות נכשלה. אנא בדוק את פרטי הגישה.");
                return false;
            }

            // 1. שומרים את הטוקן ב-localStorage
            localStorage.setItem('token', data.token);
            
            // 🚀 2. תיקון באג הלוגין הכפול: מפענחים ומעדכנים את ה-User State מיידית כאן!
            // זה מבטיח שברגע שנעבור לעמוד הבא, האפליקציה כבר תדע שהמשתמש הוא Owner בלחיצה הראשונה
            const base64Url = data.token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            
            setUser({
                id: payload.userId,
                email: payload.email,
                name: payload.name, // 🚀 תיקון: מעדכנים את הסטייט גם מיד לאחר הלוגין
                role: payload.role, 
                image: payload.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                location: payload.location
            });

            // 3. רק לאחר שהסטייט של המשתמש מעודכן, משנים את ה-Token סטייט
            setToken(data.token);
            return true;
        } catch (err) {
            console.error("Login network error:", err);
            alert("שגיאת תקשורת עם השרת. ודא ששרת ה-Express מורץ בפורט 5000.");
            return false;
        }
    };

    // 🌐 רישום משתמש חדש ישירות לשרת ה-Express
    // 🚀 תיקון: הוספנו את הפרמטר name
    const register = async (email, password, role, image, location, name) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // 🚀 תיקון: שולחים את ה-name לשרת
                body: JSON.stringify({ email, password, role, image, location, name })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "הרישום נכשל.");
                return false;
            }

            alert("🎉 הרישום בוצע בהצלחה בשרת! כעת ניתן להתחבר.");
            return true;
        } catch (err) {
            console.error("Register network error:", err);
            alert("שגיאת תקשורת עם השרת בזמן הרישום.");
            return false;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);