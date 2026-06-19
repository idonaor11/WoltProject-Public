import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom'; // 🚀 כלי הניווט הרשמי והבטוח של גרסה 5
import { useAuth } from '../context/AuthContext';
import RestaurantCard from './RestaurantCard';
import SearchBar from './SearchBar';
import ManagerConsole from './ManagerConsole';
import RestaurantMenuManager from './RestaurantMenuManager';
import CustomerMenuView from './CustomerMenuView';

const FALLBACK_RESTAURANTS = [
    { id: '1', name: 'Burgers & Co', foodType: 'American, Burgers', latitude: 32.0865, longitude: 34.8890, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500', ownerEmail: 'admin@wolt.com' },
    { id: '2', name: 'Sushi Express', foodType: 'Asian, Sushi', latitude: 32.0780, longitude: 34.7741, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=500', ownerEmail: 'admin@wolt.com' }
];

const getDistance = (lat1, lon1, lat2, lon2) => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return Infinity;
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const HomeScreen = ({ defaultView, isDarkMode, setIsDarkMode }) => {
    const { user, logout, loading: authLoading } = useAuth();
    const history = useHistory(); // 🚀 שימוש בכלי ה-Router לשינוי ה-URL בדפדפן
    
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState(defaultView || 'customer'); 
    const [selectedRestaurantForMenu, setSelectedRestaurantForMenu] = useState(null);
    const [orders, setOrders] = useState([]);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

    // 🔐 הגנת ראוטינג 1: אם המשתמש לא מחובר, זורקים אותו מיד למסך הלוגין
    useEffect(() => {
        if (!authLoading && !user) {
            history.push('/login');
        }
    }, [user, authLoading, history]);

    // 🛡️ הגנת ראוטינג 2: חסימת לקוחות מגישה לניהול
    useEffect(() => {
        if (user && user.role !== 'owner' && (viewMode === 'manager_list' || viewMode === 'manager_add')) {
            setViewMode('customer');
            history.push('/');
        }
    }, [user, viewMode, history]);

    // סנכרון התצוגה הפנימית לפי מה שה-Router מכתיב מה-URL
    useEffect(() => {
        if (defaultView) {
            setViewMode(defaultView);
        }
    }, [defaultView]);

    useEffect(() => {
        const localSaved = localStorage.getItem('wolt_local_data');
        if (localSaved) {
            setRestaurants(JSON.parse(localSaved));
        } else {
            setRestaurants(FALLBACK_RESTAURANTS);
            localStorage.setItem('wolt_local_data', JSON.stringify(FALLBACK_RESTAURANTS));
        }
        setLoading(false);
    }, []);

    // 🔐 טעינת היסטוריה מסוננת ומאובטחת לפי היוזר המחובר
    useEffect(() => {
        if (viewMode === 'order_history' && user) {
            const localHistory = localStorage.getItem('wolt_order_history');
            if (localHistory) {
                const allOrders = JSON.parse(localHistory);
                const myPrivateOrders = allOrders.filter(order => order.userEmail === user.email);
                setOrders(myPrivateOrders);
            } else {
                setOrders([]);
            }
        } else if (!user) {
            setOrders([]); 
        }
    }, [viewMode, user]);

    // ✨ יצירת מסעדה מעדכנת את הסטייט והתצוגה הפנימית ומנווטת רשמית
    const handleRestaurantAdded = (newRest) => {
        const newItemWithOwner = { ...newRest, ownerEmail: user?.email };
        const updated = [newItemWithOwner, ...restaurants];
        setRestaurants(updated);
        localStorage.setItem('wolt_local_data', JSON.stringify(updated));
        
        setViewMode('manager_list');
        history.push('/manager'); 
    };

    // 📍 שליפת מיקום המשתמש הנוכחי
    const userLocation = user?.location || { latitude: 32.0840, longitude: 34.8878 };

    const processedRestaurants = restaurants
        .filter(r => (r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || r.foodType?.toLowerCase().includes(searchTerm.toLowerCase())))
        .sort((a, b) => getDistance(userLocation.latitude, userLocation.longitude, a.latitude, a.longitude) - getDistance(userLocation.latitude, userLocation.longitude, b.latitude, b.longitude));

    const myRestaurants = restaurants.filter(r => r.ownerEmail === user?.email);

    if (loading || authLoading) return <div style={{ textAlign: 'center', marginTop: '50px' }}><h3>Loading...</h3></div>;

    if (selectedRestaurantForMenu) {
        if (selectedRestaurantForMenu.isCustomerView) {
            return <CustomerMenuView restaurant={selectedRestaurantForMenu} onBack={() => setSelectedRestaurantForMenu(null)} />;
        }
        if (user?.role !== 'owner') {
            setSelectedRestaurantForMenu(null);
            return null;
        }
        return <RestaurantMenuManager restaurant={selectedRestaurantForMenu} onBack={() => setSelectedRestaurantForMenu(null)} />;
    }

    return (
        <div style={{ fontFamily: 'sans-serif' }}>
            
            {/* 👤 פרופיל המשתמש העליון */}
            {user && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', backgroundColor: 'var(--nav-bg, #f5f5f5)', borderBottom: '1px solid var(--border-color, #ddd)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={user.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt="Avatar" style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }} />
                        <div>
                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color, #333)' }}>{user.email}</div>
                            <div style={{ fontSize: '12px', color: user.role === 'owner' ? '#da291c' : 'var(--text-color, #666)', fontWeight: 'bold' }}>Role: {user.role}</div>
                        </div>
                    </div>
                    
                    {/* 🛠️ אזור הכפתורים עם כפתור מצב הלילה החדש */}
                    <div style={{ display: 'flex', gap: '15px' }}>
                        <button 
                            onClick={() => setIsDarkMode(!isDarkMode)} 
                            style={{ padding: '6px 12px', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-color, #333)', border: '1px solid var(--border-color, #ccc)', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                        >
                            {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
                        </button>

                        <button onClick={() => { logout(); history.push('/login'); }} style={{ padding: '6px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}>
                            🚪 Log Out
                        </button>
                    </div>
                </div>
            )}

            <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
                
                {/* 🚀 סרגל הניווט העליון */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '30px' }}>
                    <button onClick={() => { setViewMode('customer'); history.push('/'); setSelectedOrderDetails(null); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'customer' ? '#00a3c4' : 'var(--card-bg, #fff)', color: viewMode === 'customer' ? 'white' : 'var(--text-color, #333)' }}>🛍️ Restaurants Market</button>
                    <button onClick={() => { setViewMode('order_history'); history.push('/history'); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'order_history' ? '#00a3c4' : 'var(--card-bg, #fff)', color: viewMode === 'order_history' ? 'white' : 'var(--text-color, #333)' }}>📜 My Order History</button>
                    {user && user.role === 'owner' && (
                        <button onClick={() => { setViewMode('manager_list'); history.push('/manager'); setSelectedOrderDetails(null); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'manager_list' || viewMode === 'manager_add' ? '#333' : 'var(--card-bg, #fff)', color: viewMode === 'manager_list' || viewMode === 'manager_add' ? 'white' : 'var(--text-color, #333)' }}>⚙️ Management Console</button>
                    )}
                </div>

                {/* 📜 תצוגת היסטוריית הזמנות */}
                {viewMode === 'order_history' ? (
                    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                        <h2 style={{ color: 'var(--text-color, #333)' }}>My Order History</h2>
                        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '20px' }}>
                            <div style={{ flex: '1', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {orders.length === 0 ? <p style={{ color: 'var(--text-color, #666)' }}>You haven't placed any orders yet.</p> : orders.map(order => (
                                    <div key={order.id} onClick={() => setSelectedOrderDetails(order)} style={{ padding: '15px', border: '1px solid var(--border-color, #ddd)', borderRadius: '8px', backgroundColor: selectedOrderDetails?.id === order.id ? '#e6f6f9' : 'var(--card-bg, #fff)', cursor: 'pointer', borderLeft: selectedOrderDetails?.id === order.id ? '5px solid #00a3c4' : '1px solid var(--border-color, #ddd)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', color: 'var(--text-color, #333)' }}>
                                            <span>{order.restaurantName}</span>
                                            <span style={{ color: '#28a745' }}>₪{order.total}</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-color, #666)', marginTop: '8px' }}><span>{order.date}</span></div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ flex: '1', minWidth: '280px', border: '1px solid var(--border-color, #ddd)', borderRadius: '12px', padding: '20px', backgroundColor: 'var(--nav-bg, #f9f9f9)', height: 'fit-content' }}>
                                <h3 style={{ color: 'var(--text-color, #333)' }}>🔍 Order Receipt Details</h3>
                                {selectedOrderDetails ? (
                                    <div>
                                        <h4 style={{ margin: '10px 0 5px 0', color: '#00a3c4' }}>{selectedOrderDetails.restaurantName}</h4>
                                        <p style={{ fontSize: '12px', color: 'var(--text-color, #666)', margin: '0 0 15px 0' }}>Placed on: {selectedOrderDetails.date}</p>
                                        <div style={{ borderTop: '1px solid var(--border-color, #ccc)', paddingTop: '10px' }}>
                                            {selectedOrderDetails.items.map(item => (
                                                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '6px 0', color: 'var(--text-color, #333)' }}>
                                                    <span>{item.quantity}x {item.name}</span>
                                                    <span style={{ fontWeight: 'bold' }}>₪{item.price * item.quantity}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid var(--text-color, #333)', marginTop: '15px', paddingTop: '10px', fontWeight: 'bold', fontSize: '16px', color: 'var(--text-color, #333)' }}>
                                            <span>Total Amount:</span>
                                            <span style={{ color: '#28a745' }}>₪{selectedOrderDetails.total}</span>
                                        </div>
                                    </div>
                                ) : <p style={{ color: 'var(--text-color, #999)', textAlign: 'center', marginTop: '30px' }}>Select an order from the list to view its summary receipt.</p>}
                            </div>
                        </div>
                    </div>
                ) : viewMode === 'manager_list' ? (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ color: 'var(--text-color, #333)' }}>Owned Restaurants ({myRestaurants.length})</h2>
                            <button onClick={() => setViewMode('manager_add')} style={{ padding: '10px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>➕ Add New Restaurant</button>
                        </div>
                        {myRestaurants.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-color, #666)' }}>You do not own any restaurants yet.</p> : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px' }}>
                                {myRestaurants.map((restaurant) => (
                                    <div key={restaurant.id} style={{ border: '1px solid var(--border-color, #ddd)', borderRadius: '8px', padding: '15px', backgroundColor: 'var(--card-bg, #fff)' }}>
                                        <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-color, #333)' }}>{restaurant.name}</h3>
                                        <p style={{ color: 'var(--text-color, #666)', fontSize: '14px' }}>Cuisine: {restaurant.foodType}</p>
                                        <button onClick={() => setSelectedRestaurantForMenu(restaurant)} style={{ marginTop: '10px', width: '100%', padding: '8px', backgroundColor: '#da291c', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>🍔 Manage Products & Menu</button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : viewMode === 'manager_add' ? (
                    <div>
                        <button onClick={() => { setViewMode('manager_list'); history.push('/manager'); }} style={{ marginBottom: '15px', padding: '8px 12px', cursor: 'pointer', borderRadius: '5px', border: '1px solid var(--border-color, #ccc)', backgroundColor: 'var(--card-bg, #fff)', color: 'var(--text-color, #333)', fontWeight: 'bold' }}>⬅️ Cancel & Go Back</button>
                        <ManagerConsole onRestaurantAdded={handleRestaurantAdded} />
                    </div>
                ) : (
                    <>
                        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                        <h2 style={{ color: 'var(--text-color, #333)' }}>Nearby Restaurants</h2>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', marginTop: '20px' }}>
                            {processedRestaurants.map((restaurant) => (
                                <RestaurantCard 
                                    key={restaurant.id} 
                                    restaurant={restaurant} 
                                    userLocation={userLocation} 
                                    onClickMenu={() => setSelectedRestaurantForMenu({ ...restaurant, isCustomerView: true })} 
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const navBtnStyle = { padding: '10px 20px', border: '1px solid var(--border-color, #ccc)', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px', transition: 'all 0.2s', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' };

export default HomeScreen;