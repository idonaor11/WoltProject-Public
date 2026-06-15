import './App.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPages from './components/AuthPages';
import HomeScreen from './components/HomeScreen';

// 🔐 רכיב הגנה לעמודים שמצריכים הרשאות (Protected Route) בגרסה 5
const ProtectedRoute = ({ children, allowedRole, ...rest }) => {
    const { user } = useAuth();
    
    return (
        <Route
            {...rest}
            render={() => {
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
    // לוגיקת Dark Mode
    const [isDarkMode, setIsDarkMode] = useState(false);
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    return (
        <div className="App">
            <Switch>
                {/* 🔐 עמודי התחברות והרשמה - אם המשתמש כבר מחובר, נזרוק אותו אוטומטית לעמוד הבית */}
                <Route path="/login">
                    {!user ? <AuthPages /> : <Redirect to="/" />}
                </Route>

                {/* 📜 היסטוריית הזמנות - מוגן למשתמשים מחוברים בלבד */}
                <ProtectedRoute path="/history">
                    <HomeScreen defaultView="order_history" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>
                
                {/* ⚙️ קונסולת הניהול - מוגנת אך ורק למנהלים (owners) */}
                <ProtectedRoute path="/manager" allowedRole="owner">
                    <HomeScreen defaultView="manager_list" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>

                {/* 🛍️ עמוד הבית הראשי של הלקוח - הנתיב הראשי של האפליקציה */}
                <Route exact path="/">
                    <HomeScreen defaultView="customer" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </Route>

                {/* פולבק לכל כתובת לא מוכרת - זריקה אוטומטית לעמוד הבית */}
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