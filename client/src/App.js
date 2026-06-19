import './App.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPages from './components/AuthPages';
import HomeScreen from './components/HomeScreen';

// 🔐 Protected route wrapper for pages that require authorization
const ProtectedRoute = ({ children, allowedRole, ...rest }) => {
    const { user, loading } = useAuth();
    
    return (
        <Route
            {...rest}
            render={() => {
                if (loading) return null; // waiting for token decoding before choosing navigation
                
                // if the user is not logged in, redirect to the login page
                if (!user) {
                    return <Redirect to="/login" />;
                }
                // if the page requires a specific role (owner) and the user does not have it, redirect home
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
    
    // original dark mode logic
    const [isDarkMode, setIsDarkMode] = useState(false);
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
    }, [isDarkMode]);

    return (
        <div className="App">
            <Switch>
                {/* 🔐 login and registration pages */}
                <Route path="/login">
                    {!user ? <AuthPages /> : <Redirect to="/" />}
                </Route>
                <Route path="/register">
                    {!user ? <AuthPages /> : <Redirect to="/" />}
                </Route>

                {/* 📜 order history - protected for logged-in users only */}
                <ProtectedRoute path="/history">
                    <HomeScreen defaultView="order_history" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>
                
                {/* ⚙️ manager console - protected only for owners */}
                <ProtectedRoute path="/manager" allowedRole="owner">
                    <HomeScreen defaultView="manager_list" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </ProtectedRoute>

                {/* 🛍️ main customer home page */}
                <Route exact path="/">
                    <HomeScreen defaultView="customer" isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
                </Route>

                {/* fallback for any unknown route */}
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