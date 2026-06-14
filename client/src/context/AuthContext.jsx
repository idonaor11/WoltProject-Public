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
                    role: payload.role, // 🔐 יקרא ישירות את התפקיד שנשתל בזמן הלוגין (owner או customer)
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

    // 🔐 פונקציית התחברות משופרת ומאובטחת המונעת התחזות ומאפשרת תפקיד מוגבל
    const login = (email, password, requestedRole) => {
        const registeredUsers = JSON.parse(localStorage.getItem('wolt_registered_users') || '[]');
        const foundUser = registeredUsers.find(u => u.email?.toLowerCase() === email?.toLowerCase());

        if (!foundUser) {
            alert("המשתמש אינו קיים במערכת, אנא הירשם תחילה.");
            return false;
        }

        if (foundUser.password !== password) {
            alert("סיסמה שגויה!");
            return false;
        }

        // 🛡️ חסימה 1: לקוח רגיל שמנסה להתחזות למנהל במסך
        if (requestedRole === 'owner' && foundUser.role !== 'owner') {
            alert("❌ גישה נדחתה: משתמש זה רשום כקוח ואינו מורשה להתחבר כמנהל מסעדה!");
            return false;
        }

        // 🛡️ חסימה 2: מנהל שבחר להתחבר כמשתמש רגיל (בלי לסמן את ה-Checkbox)
        // אנחנו קובעים את התפקיד בטוקן לפי מה שהוא ביקש במסך ההתחברות!
        const finalRole = requestedRole === 'customer' ? 'customer' : foundUser.role;

        const tokenPayload = {
            email: foundUser.email,
            role: finalRole, // 🔐 שתילת התפקיד הזמני בתוך הטוקן עצמו!
            image: foundUser.image,
            location: foundUser.location || { latitude: 32.0840, longitude: 34.8878 }
        };

        const generatedToken = generateMockJWT(tokenPayload);
        localStorage.setItem('token', generatedToken);
        setToken(generatedToken);
        return true;
    };

    // 📝 פונקציית רישום רשמית השומרת את המשתמש עם התפקיד שלו
    const register = (email, password, role, image, location) => {
        const registeredUsers = JSON.parse(localStorage.getItem('wolt_registered_users') || '[]');
        
        if (registeredUsers.some(u => u.email?.toLowerCase() === email?.toLowerCase())) {
            alert("משתמש עם אימייל זה כבר קיים במערכת!");
            return false;
        }

        const newUser = {
            email,
            password,
            role, // השמירה המקורית ב-DB ('customer' או 'owner')
            image: image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            location: location || { latitude: 32.0840, longitude: 34.8878 }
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