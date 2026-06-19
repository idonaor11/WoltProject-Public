import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RestaurantCard from './RestaurantCard';
import SearchBar from './SearchBar';
import CustomerMenuView from './CustomerMenuView';
import ManagerConsole from './ManagerConsole';
import RestaurantMenuManager from './RestaurantMenuManager';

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
    const history = useHistory();
    
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState(defaultView || 'customer'); 
    const [selectedRestaurantForMenu, setSelectedRestaurantForMenu] = useState(null);
    const [orders, setOrders] = useState([]);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!authLoading && !user) {
            history.push('/login');
        }
    }, [user, authLoading, history]);

    useEffect(() => {
        if (defaultView) {
            setViewMode(defaultView);
        }
    }, [defaultView]);

    // Loading restaurants from the Express server only
    const fetchRestaurants = () => {
        setLoading(true);
        fetch('http://localhost:5000/api/restaurants')
            .then(res => res.ok ? res.json() : [])
            .then(data => {
                setRestaurants(data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching restaurants:", err);
                setRestaurants([]);
                setError("Cannot connect to the Express server. Ensure the server is running on port 5000.");
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchRestaurants();
    }, []);

    // Loading the user's order history from the server
    useEffect(() => {
        if (viewMode === 'order_history' && user) {
            const token = localStorage.getItem('token');
            fetch('http://localhost:5000/api/orders', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
                .then(res => res.ok ? res.json() : [])
                .then(data => {
                    const myPrivateOrders = data.filter(order => order.userEmail === user.email);
                    setOrders(myPrivateOrders);
                })
                .catch(err => console.error("Error fetching orders:", err));
        }
    }, [viewMode, user]);

    // Fetching the saved restaurant from the server and updating React state live
    const handleRestaurantAdded = (newRestFromServer) => {
        setRestaurants(prev => [newRestFromServer, ...prev]);
        setViewMode('manager_list');
        history.push('/manager'); 
    };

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
    const handleDeleteRestaurant = async (restaurantId) => {
    if (!window.confirm("⚠️ Are you sure you want to delete this restaurant? This is a logical deletion and will not affect past orders.")) return;

    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`http://localhost:5000/api/restaurants/${restaurantId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.status === 204) {
            alert("🎉 Restaurant deleted successfully!");
            // Update local state so it disappears from the screen immediately
            setRestaurants(prev => prev.filter(r => r.id !== restaurantId));
        } else {
            alert("❌ Failed to delete the restaurant from the server.");
        }
    } catch (error) {
        console.error("Error deleting restaurant:", error);
        alert("Communication error while deleting the restaurant.");
    }
};

    return (
        <div style={{ fontFamily: 'sans-serif' }}>
            
            {/* 👤 Top User Profile */}
            {user && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 20px', backgroundColor: 'var(--nav-bg, #f5f5f5)', borderBottom: '1px solid var(--border-color, #ddd)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {/* Protecting the Avatar component from distortion and image crashes */}
                        <img 
                            src={user.image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} 
                            alt="Avatar" 
                            style={{ 
                                width: '40px', 
                                height: '40px', 
                                borderRadius: '50%', 
                                objectFit: 'cover', 
                                display: 'block',
                                flexShrink: 0,
                                border: '1px solid var(--border-color, #ddd)'
                            }} 
                            onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
                            }}
                        />
                        <div>
                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: 'var(--text-color, #333)' }}> {user.name} 👋</div>
                            <div style={{ fontSize: '12px', color: user.role === 'owner' ? '#da291c' : 'var(--text-color, #666)', fontWeight: 'bold' }}>
                                {user.role === 'owner' ? '🛠️ Restaurant Manager' : '🛍️ Customer Account'}
                            </div>
                        </div>
                    </div>
                    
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
                
                {error && (
                    <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '12px', borderRadius: '6px', marginBottom: '20px', fontWeight: 'bold', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                {/* Top Navigation Bar */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '30px' }}>
                    <button onClick={() => { setViewMode('customer'); history.push('/'); setSelectedOrderDetails(null); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'customer' ? '#00a3c4' : 'var(--card-bg, #fff)', color: viewMode === 'customer' ? 'white' : 'var(--text-color, #333)' }}>🛍️ Restaurants Market</button>
                    <button onClick={() => { setViewMode('order_history'); history.push('/history'); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'order_history' ? '#00a3c4' : 'var(--card-bg, #fff)', color: viewMode === 'order_history' ? 'white' : 'var(--text-color, #333)' }}>📜 My Order History</button>
                    {user && user.role === 'owner' && (
                        <button onClick={() => { setViewMode('manager_list'); history.push('/manager'); setSelectedOrderDetails(null); }} style={{ ...navBtnStyle, backgroundColor: viewMode === 'manager_list' || viewMode === 'manager_add' ? '#333' : 'var(--card-bg, #fff)', color: viewMode === 'manager_list' || viewMode === 'manager_add' ? 'white' : 'var(--text-color, #333)' }}>⚙️ Management Console</button>
                    )}
                </div>

                {/* Order History Display */}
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
                            <div style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '25px', display: 'grid' }}>
                                {myRestaurants.map((restaurant) => (
                                    <div key={restaurant.id} style={{ border: '1px solid var(--border-color, #ddd)', borderRadius: '8px', padding: '15px', backgroundColor: 'var(--card-bg, #fff)' }}>
                                        <h3 style={{ margin: '0 0 10px 0', color: 'var(--text-color, #333)' }}>{restaurant.name}</h3>
                                        <p style={{ color: 'var(--text-color, #666)', fontSize: '14px' }}>Cuisine: {restaurant.foodType}</p>
                                        <button onClick={() => setSelectedRestaurantForMenu(restaurant)} style={{ marginTop: '10px', width: '100%', padding: '8px', backgroundColor: '#da291c', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}> Manage Products & Menu</button>
                                        <button onClick={() => handleDeleteRestaurant(restaurant.id)} style={{ marginTop: '8px', width: '100%', padding: '10px', backgroundColor: 'transparent', color: '#dc3545', border: '2px solid #dc3545', borderRadius: '24px', 
                                        fontWeight: '700', cursor: 'pointer', fontSize: '14px',display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',transition: 'all 0.2s ease'}}
                                        onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#dc3545'; e.currentTarget.style.color = 'white'; }}onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#dc3545'; }}>🗑️ Delete Restaurant</button>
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