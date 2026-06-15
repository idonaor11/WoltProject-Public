import './App.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPages from './components/AuthPages';
import HomeScreen from './components/HomeScreen';

// 🔐 רכיב הגנה לעמודים שמצריכים הרשאות
const ProtectedRoute = ({ children, allowedRole, ...rest }) => {
    const { user, loading } = useAuth();
    
    return (
        <Route
            {...rest}
            render={() => {
                if (loading) return null; // ממתין לפענוח הטוקן לפני שמחליט לאן לנווט
                
                // אם המשתמש לא מחובר בכלל, נזרוק אותו למסך הלוגין
                if (!user) {
                    return <Redirect to="/login" />;
                }
                // אם העמוד דורש תפקיד ספציפי (owner) ולמשתמש אין אותו, נחזיר אותו לבית
                if (allowedRole && user.role !== allowedRole) {
                    return <Redirect to="/" />;
                }
                return children;
            }}
        />
    );
};

function AppContent() {
    const { user } = useAuth();
    
    // לוגיקת Dark Mode המקורית שלכם
    const [isDarkMode, setIsDarkMode] = useState(false);
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    return (
        <div className="App">
            <Switch>
                {/* 🔐 עמודי התחברות והרשמה */}
                <Route path="/login">
                    {!user ? <AuthPages /> : <Redirect to="/" />}
                </Route>
                <Route path="/register">
                    {!user ? <AuthPages /> : <Redirect to="/" />}
                </Route>

                {/* 📜 היסטוריית הזמנות - מוגן למשתמשים מחוברים בלבד */}
                <ProtectedRoute path="/history">
                    <HomeScreen defaultView="order_history" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>
                
                {/* ⚙️ קונסולת הניהול העשירה - מוגנת אך ורק למנהלים (owners) */}
                <ProtectedRoute path="/manager" allowedRole="owner">
                    <HomeScreen defaultView="manager_list" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>

                {/* 🛍️ עמוד הבית הראשי של הלקוח */}
                <Route exact path="/">
                    <HomeScreen defaultView="customer" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </Route>

                {/* פולבק לכל כתובת לא מוכרת */}
                <Redirect to="/" />
            </Switch>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppContent />
            </Router>
        </AuthProvider>
    );
}

export default App;