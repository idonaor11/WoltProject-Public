import React from 'react';

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return null;
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1); // Distance in km rounded to 1 decimal place
};

// 🚀 הוספנו את הפרופ onClickMenu כדי להאזין ללחיצה של המשתמש
const RestaurantCard = ({ restaurant, userLocation, onClickMenu }) => {
    const restaurantLat = restaurant.latitude || restaurant.lat;
    const restaurantLon = restaurant.longitude || restaurant.lng;

    const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        restaurantLat,
        restaurantLon
    );

    return (
        <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', backgroundColor: '#fff' }}>
            <img 
                src={restaurant.image || 'https://via.placeholder.com/300x180?text=Wolt+Restaurant'} 
                alt={restaurant.name}
                style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                <h4 style={{ margin: 0 }}>{restaurant.name}</h4>
                {distance && (
                    <span style={{ background: '#007bff', color: 'white', padding: '2px 6px', borderRadius: '4px', fontSize: '12px', marginLeft: 'auto', fontWeight: 'bold' }}>
                        {distance} km away
                    </span>
                )}
            </div>
            <p style={{ color: '#666', fontSize: '14px', marginTop: '5px', marginBottom: '15px' }}>{restaurant.foodType || 'Various Dishes'}</p>
            
            {/* 🚀 חיברנו את פונקציית הניווט לתפריט הלקוח */}
            <button 
                onClick={onClickMenu}
                style={{ width: '100%', padding: '8px', background: 'none', border: '1px solid #da291c', color: '#da291c', fontWeight: 'bold', borderRadius: '4px', cursor: 'pointer', transition: 'all 0.2s' }}
            >
                View Menu
            </button>
        </div>
    );
};

export default RestaurantCard;