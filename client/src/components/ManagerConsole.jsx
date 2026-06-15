import React, { useState } from 'react';

const ManagerConsole = ({ onRestaurantAdded }) => {
    const [name, setName] = useState('');
    const [foodType, setFoodType] = useState('');
    const [lat, setLat] = useState('');
    const [lng, setLng] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (!name || !foodType || !lat || !lng) {
            alert('Please fill in all fields');
            return;
        }

        // building a new restaurant object with the provided details
        const newRestaurant = {
            id: Date.now().toString(), // initializing a unique ID based on timestamp
            name: name,
            foodType: foodType,
            latitude: parseFloat(lat),
            longitude: parseFloat(lng),
           // using a placeholder image for demonstration purposes
            image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
        };

        if (onRestaurantAdded) {
            onRestaurantAdded(newRestaurant);
        }

        // resetting the form fields after submission
        setName('');
        setFoodType('');
        setLat('');
        setLng('');
    };

    return (
        <div style={{ maxWidth: '500px', margin: '30px auto', padding: '25px', border: '1px solid var(--border-color)', borderRadius: '12px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', backgroundColor: 'var(--card-bg)', fontFamily: 'sans-serif' }}>
            <h3 style={{ color: '#da291c', marginTop: 0, textAlign: 'center' }}>Add New Restaurant (Local Mode)</h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Restaurant Name *</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Pizza Ilay" style={inputStyle} required />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color)' }}>Cuisine Type *</label>
                    <input type="text" value={foodType} onChange={(e) => setFoodType(e.target.value)} placeholder="e.g., Pizza, Italian" style={inputStyle} required />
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
                    🚀 Save Restaurant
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