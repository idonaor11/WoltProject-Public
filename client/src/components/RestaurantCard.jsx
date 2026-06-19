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

const RestaurantCard = ({ restaurant, userLocation, onClickMenu }) => {
    const restaurantLat = restaurant.latitude || restaurant.lat;
    const restaurantLon = restaurant.longitude || restaurant.lng;

    const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        restaurantLat,
        restaurantLon
    );

    // Consistent default image
    const fallbackImage = 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500';

    return (
        <div style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-sm)',
            transition: 'transform 0.22s ease, box-shadow 0.22s ease',
        }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
        >
            <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
                <img
                    src={restaurant.image || fallbackImage}
                    alt={restaurant.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    //  Safety belt: if the image fails to load, immediately swap to the default
                    onError={(e) => {
                        e.target.onerror = null; 
                        e.target.src = fallbackImage;
                    }}
                />
                {distance && (
                    <span style={{
                        position: 'absolute', top: '12px', right: '12px',
                        background: 'var(--brand, #009de0)', color: 'white',
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 700, fontSize: '12px',
                        padding: '4px 12px', borderRadius: '999px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    }}>
                        📍 {distance} km
                    </span>
                )}
            </div>

            <div style={{ padding: '16px' }}>
                <h4 style={{
                    margin: '0 0 4px 0',
                    fontFamily: 'Nunito, sans-serif',
                    fontWeight: 800, fontSize: '17px',
                    color: 'var(--text-primary, #0095eb)',
                }}>
                    {restaurant.name}
                </h4>
                <p style={{
                    margin: '0 0 16px 0', fontSize: '13px',
                    color: 'var(--text-secondary, #6b7a99)',
                }}>
                    {restaurant.foodType || 'Various Dishes'}
                </p>

                <button
                    onClick={onClickMenu}
                    style={{
                        width: '100%', padding: '10px',
                        background: 'none',
                        border: '2px solid var(--brand, #009de0)',
                        color: 'var(--brand, #009de0)',
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 700, fontSize: '14px',
                        borderRadius: '999px', cursor: 'pointer',
                        transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = '#009de0'; e.currentTarget.style.color = 'white'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = 'var(--brand, #009de0)'; }}
                >
                    View Menu →
                </button>
            </div>
        </div>
    );
};

export default RestaurantCard;