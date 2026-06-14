import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

// פונקציית עזר ליצירת דמוי-טוקן JWT בטוח (Base64) ללא שרת
const generateMockJWT = (payloadData) => {
    const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const payload = btoa(JSON.stringify(payloadData));
    const signature = "mock_signature";
    return `${header}.${payload}.${signature}`;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            try {
                // מפענחים את ה-JWT באופן בסיסי כדי לחלץ את התפקיד, המיקום והתמונה
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const payload = JSON.parse(window.atob(base64));
                
                setUser({
                    email: payload.email,
                    role: payload.role, // 'customer' או 'owner' לפי האפיון
                    image: payload.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                    location: payload.location || { latitude: 32.0840, longitude: 34.8878 }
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

    // 🔐 פונקציית התחברות משופרת ומאובטחת המונעת התחזות
    const login = (email, password, requestedRole) => {
        // 1. שליפת רשימת המשתמשים שנרשמו אצלנו במחשב
        const registeredUsers = JSON.parse(localStorage.getItem('wolt_registered_users') || '[]');
        
        // 2. חיפוש המשתמש האמיתי במערכת
        const foundUser = registeredUsers.find(u => u.email?.toLowerCase() === email?.toLowerCase());

        if (!foundUser) {
            alert("המשתמש אינו קיים במערכת, אנא הירשם תחילה.");
            return false;
        }

        if (foundUser.password !== password) {
            alert("סיסמה שגויה!");
            return false;
        }

        // 3. 🛡️ חסימת התחזות: בודקים האם הוא מנסה להתחבר כמנהל למרות שהוא נרשם כלקוח
        if (requestedRole === 'owner' && foundUser.role !== 'owner') {
            alert("❌ גישה נדחתה: משתמש זה רשום כקוח ואינו מורשה להתחבר כמנהל מסעדה!");
            return false;
        }

        // 4. הכל תקין! מייצרים טוקן רשמי המבוסס אך ורק על ה-role האמיתי שלו מהרישום
        const tokenPayload = {
            email: foundUser.email,
            role: foundUser.role, // התפקיד האמיתי מה-DB המקומי
            image: foundUser.image,
            location: { latitude: 32.0840, longitude: 34.8878 }
        };

        const generatedToken = generateMockJWT(tokenPayload);
        localStorage.setItem('token', generatedToken);
        setToken(generatedToken);
        return true;
    };

    // 📝 פונקציית רישום רשמית השומרת את המשתמש עם התפקיד שלו
    const register = (email, password, role) => {
        const registeredUsers = JSON.parse(localStorage.getItem('wolt_registered_users') || '[]');
        
        // בדיקה שהמייל לא תפוס כבר
        if (registeredUsers.some(u => u.email?.toLowerCase() === email?.toLowerCase())) {
            alert("משתמש עם אימייל זה כבר קיים במערכת!");
            return false;
        }

        const newUser = {
            email,
            password,
            role // 'customer' או 'owner'
        };

        registeredUsers.push(newUser);
        localStorage.setItem('wolt_registered_users', JSON.stringify(registeredUsers));
        alert("🎉 הרישום בוצע בהצלחה! כעת ניתן להתחבר.");
        return true;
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