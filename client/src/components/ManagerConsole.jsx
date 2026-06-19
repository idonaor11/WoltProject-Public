import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const ManagerConsole = ({ onRestaurantAdded }) => {
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [foodType, setFoodType] = useState('');
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');
    //  Added state for the restaurant image
    const [restaurantImage, setRestaurantImage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!name || !foodType || !lat || !lng) {
            alert('Please fill in all fields');
            return;
        }

        const restaurantData = {
            name: name,
            foodType: foodType,
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
            ownerEmail: user?.email,
            //  Send the selected image, or send an empty string so the server can use the default.
            image: restaurantImage
        };

        try {
            const token = localStorage.getItem('token');
            //  Sending a real POST request to the Express server
            const response = await fetch('http://localhost:5000/api/restaurants', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(restaurantData)
            });

            const savedRestaurant = await response.json();

            if (!response.ok) {
                throw new Error(savedRestaurant.error || "Failed to save the restaurant to the server.");
            }

            if (onRestaurantAdded) {
                onRestaurantAdded(savedRestaurant);
            }

            // Reset the form after a successful save
            setName('');
            setFoodType('');
            setLat('');
            setLng('');
            setRestaurantImage('');
        } catch (err) {
            console.error("Error creating restaurant:", err);
            alert("Communication error: Could not save the restaurant to the server.");
        }
    };

    return (
        <div style={{ maxWidth: '500px', margin: '30px auto', padding: '25px', border: '1px solid var(--border-color)', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', backgroundColor: 'var(--card-bg)', fontFamily: 'sans-serif' }}>
            <h3 style={{ color: '#da291c', marginTop: 0, textAlign: 'center' }}>Add New Restaurant</h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Restaurant Name *</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Pizza Ilay" style={inputStyle} required />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Cuisine Type *</label>
                    <input type="text" value={foodType} onChange={(e) => setFoodType(e.target.value)} placeholder="e.g., Pizza, Italian" style={inputStyle} required />
                </div>

                {/* Adding an image upload field for the restaurant */}
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Restaurant Image (Optional)</label>
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                                if (file.size > 2 * 1024 * 1024) {
                                    alert("The file is too large! Please choose an image smaller than 2MB.");
                                    e.target.value = "";
                                    return;
                                }
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                    setRestaurantImage(reader.result);
                                };
                                reader.readAsDataURL(file);
                            }
                        }}
                        style={{ ...inputStyle, padding: '8px', cursor: 'pointer' }} 
                    />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Latitude *</label>
                        <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="32.0845" style={inputStyle} required />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Longitude *</label>
                        <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="34.8885" style={inputStyle} required />
                    </div>
                </div>

                <button type="submit" style={{ padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', marginTop: '10px' }}>
                    🚀 Save Restaurant on Server
                </button>
            </form>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid var(--border-color)',
    borderRadius: '6px',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: 'var(--card-bg)',
    color: 'var(--text-color)',
};

export default ManagerConsole;
