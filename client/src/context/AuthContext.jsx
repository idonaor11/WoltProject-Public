import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            try {
                // Decode the real JWT coming from the server
                // Decode the real JWT coming from the server
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const payload = JSON.parse(window.atob(base64));
                
                setUser({
                    id: payload.userId,
                    id: payload.userId,
                    email: payload.email,
                    name: payload.name, // extract the name from the token
                    role: payload.role, 
                    name: payload.name, // extract the name from the token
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

    // Real login against the Express server on port 5000 with immediate state update
    const login = async (email, password, requestedRole) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, requestedRole }) //  Field name sync with backend
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Login failed. Please check your credentials.");
                return false;
            }
    // Real login against the Express server on port 5000 with immediate state update
    const login = async (email, password, requestedRole) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, requestedRole }) //  Field name sync with backend
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Login failed. Please check your credentials.");
                return false;
            }

            // 1. save the token to localStorage
            localStorage.setItem('token', data.token);
            
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(window.atob(base64));
            
            setUser({
                id: payload.userId,
                email: payload.email,
                name: payload.name, //update state immediately after login too
                role: payload.role, 
                image: payload.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
                location: payload.location
            });

            // 3. only after user state is updated, change the token state
            setToken(data.token);
            return true;
        } catch (err) {
            console.error("Login network error:", err);
            alert("Network error with the server. Make sure the Express server is running on port 5000.");
            return false;
        }
    };

    // Register a new user directly with the Express server
    const register = async (email, password, role, image, location, name) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // send the name to the server
                body: JSON.stringify({ email, password, role, image, location, name })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Registration failed.");
                return false;
            }
    };

    // Register a new user directly with the Express server
    const register = async (email, password, role, image, location, name) => {
        try {
            const response = await fetch('http://localhost:5000/api/users/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // send the name to the server
                body: JSON.stringify({ email, password, role, image, location, name })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Registration failed.");
                return false;
            }

            alert("🎉 Registration was successful on the server! You can now log in.");
            return true;
        } catch (err) {
            console.error("Register network error:", err);
            alert("Network error with the server during registration.");
            alert("🎉 Registration was successful on the server! You can now log in.");
            return true;
        } catch (err) {
            console.error("Register network error:", err);
            alert("Network error with the server during registration.");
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