import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; 

const DEFAULT_STARTER_MENUS = {
    1: [ 
        { id: 'b1', name: 'Classic Cheeseburger', price: 45, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500' },
        { id: 'b2', name: 'Double Bacon Burger', price: 62, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500' }
    ],
    2: [ 
        { id: 'p1', name: 'Margherita Pizza', price: 48, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500' },
        { id: 'p2', name: 'Pepperoni Pizza', price: 55, image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500' }
    ]
};

const CustomerMenuView = ({ restaurant, onBack }) => {
    const { user } = useAuth(); 
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState({});

    useEffect(() => {
        // Fetching the actual menu directly from the Express server for the client
        const fetchMenu = async () => {
            try {
                // The fix: Added /products to the end of the path
                const res = await fetch(`http://localhost:5000/api/products/${restaurant.id}/products`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0) {
                        setProducts(data);
                        return;
                    }
                }
                // If server has no dishes (and it's one of the first restaurants), show default dishes.
                setProducts(DEFAULT_STARTER_MENUS[restaurant.id] || []);
            } catch (err) {
                setProducts(DEFAULT_STARTER_MENUS[restaurant.id] || []);
            }
        };
        fetchMenu();
    }, [restaurant.id]);

    const addToCart = (productId) => {
        setCart(prev => ({
            ...prev,
            [productId]: (prev[productId] || 0) + 1
        }));
    };

    const removeFromCart = (productId) => {
        setCart(prev => {
            const updated = { ...prev };
            if (!updated[productId]) return prev;
            if (updated[productId] === 1) {
                delete updated[productId]; 
            } else {
                updated[productId] -= 1;
            }
            return updated;
        });
    };

    const calculateTotal = () => {
        return products.reduce((total, product) => {
            const qty = cart[product.id] || 0;
            return total + (product.price * qty);
        }, 0);
    };

    const handleCheckout = async () => {
        if (!user) {
            alert("Please log in to place an order");
            return;
        }

        const itemsOrdered = products
            .filter(product => cart[product.id] > 0)
            .map(product => ({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: cart[product.id]
            }));

        if (itemsOrdered.length === 0) return;

        const newOrder = {
            restaurantName: restaurant.name,
            total: calculateTotal(),
            items: itemsOrdered,
            userEmail: user.email
        };

        try {
            const token = localStorage.getItem('token'); 
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify(newOrder)
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || "Unable to save the order on the server.");
            }

            alert(`🎉 Purchase Successful! Total Paid: ₪${newOrder.total}\nYour order has been saved securely on the server.`);
            setCart({}); 
            onBack(); 
        } catch (err) {
            console.error("Checkout network error:", err);
            alert("Communication error: Failed to save order. Verify that the server is running.");
        }
    };

    const totalAmount = calculateTotal();
    const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

    return (
        <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif', display: 'flex', gap: '30px', flexWrap: 'wrap', backgroundColor: 'var(--bg-color)', minHeight: '100vh' }}>
            <div style={{ flex: '2', minWidth: '300px' }}>
                <button onClick={onBack} style={{ marginBottom: '20px', padding: '8px 15px', cursor: 'pointer', borderRadius: '20px', border: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', fontWeight: 'bold' }}>
                    ⬅️ Back to Restaurants
                </button>

                <h2 style={{ color: '#00a3c4', margin: '0 0 5px 0' }}>{restaurant.name} Menu</h2>
                <p style={{ color: 'var(--text-color)', marginBottom: '25px' }}>Freshly prepared <b>{restaurant.foodType}</b> dishes</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {products.map(product => {
                        const currentQty = cart[product.id] || 0;
                        return (
                            <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--card-bg)', boxShadow: '0 2px 5px rgba(0,0,0,0.02)' }}>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <img 
                                        src={product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'} 
                                        alt={product.name} 
                                        style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                                        onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'; }}
                                    />
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: 'var(--text-color)' }}>{product.name}</h4>
                                        <span style={{ color: '#00a3c4', fontWeight: 'bold' }}>₪{product.price}</span>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    {currentQty > 0 && (
                                        <>
                                            <button onClick={() => removeFromCart(product.id)} style={qtyBtnStyle}>-</button>
                                            <span style={{ fontWeight: 'bold', minWidth: '20px', textAlign: 'center', color: 'var(--text-color)' }}>{currentQty}</span>
                                        </>
                                    )}
                                    <button onClick={() => addToCart(product.id)} style={{ ...qtyBtnStyle, backgroundColor: '#00a3c4', color: 'white', border: 'none' }}>+</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div style={{ flex: '1', minWidth: '280px', height: 'fit-content', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px', backgroundColor: 'var(--nav-bg)', marginTop: '60px' }}>
                <h3 style={{ margin: '0 0 15px 0', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px', color: 'var(--text-color)' }}>🛒 Shopping Cart</h3>

                {cartItemsCount === 0 ? (
                    <p style={{ color: 'var(--text-color)', textAlign: 'center', margin: '30px 0' }}>Your cart is empty.<br />Add items to start eating!</p>
                ) : (
                    <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                            {products.map(product => {
                                const qty = cart[product.id] || 0;
                                if (qty === 0) return null;
                                return (
                                    <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-color)' }}>
                                        <span>{qty}x {product.name}</span>
                                        <span style={{ fontWeight: 'bold' }}>₪{product.price * qty}</span>
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '15px', fontWeight: 'bold', fontSize: '18px', marginBottom: '20px', color: 'var(--text-color)' }}>
                            <span>Total:</span>
                            <span style={{ color: '#28a745' }}>₪{totalAmount}</span>
                        </div>

                        <button onClick={handleCheckout} style={{ width: '100%', padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px', textAlign: 'center' }}>
                            Complete Order (₪{totalAmount})
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

const qtyBtnStyle = {
    width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #ccc',
    backgroundColor: '#fff', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer',
    display: 'flex', justifyContent: 'center', alignItems: 'center', outline: 'none'
};

export default CustomerMenuView;