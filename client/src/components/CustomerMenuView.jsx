import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext'; // 🔐 חיבור ל-Context כדי לקבל את פרטי המשתמש

// 🍔🍕 תפריטי הפתיחה של שתי מסעדות ברירת המחדל הקבועות בלבד (id 1 ו-2 שנזרעות בשרת).
// מסעדה חדשה שמנהל יוצר אינה מופיעה כאן ולכן מתחילה עם תפריט ריק לחלוטין (0 מוצרים).
const DEFAULT_STARTER_MENUS = {
    1: [ // Burger House
        { id: 'b1', name: 'Classic Cheeseburger', price: 45 },
        { id: 'b2', name: 'Double Bacon Burger', price: 62 }
    ],
    2: [ // Pizza Palace
        { id: 'p1', name: 'Margherita Pizza', price: 48 },
        { id: 'p2', name: 'Pepperoni Pizza', price: 55 }
    ]
};

const CustomerMenuView = ({ restaurant, onBack }) => {
    const { user } = useAuth(); // 🔐 שליפת המשתמש המחובר הנוכחי
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState({}); // מבנה של: { [productId]: quantity }

    // 📥 טעינת התפריט המעודכן של המסעדה
    useEffect(() => {
        const localMenus = localStorage.getItem('wolt_local_menus');
        if (localMenus) {
            const allMenus = JSON.parse(localMenus);
            if (allMenus[restaurant.id]) {
                setProducts(allMenus[restaurant.id]);
                return;
            }
        }
        // רק שתי מסעדות ברירת המחדל מגיעות עם תפריט מוכן; כל מסעדה חדשה מתחילה ריקה (0 מוצרים)
        setProducts(DEFAULT_STARTER_MENUS[restaurant.id] || []);
    }, [restaurant.id]);

    // ➕ הוספה או העלאת כמות של מוצר בעגלה
    const addToCart = (productId) => {
        setCart(prev => ({
            ...prev,
            [productId]: (prev[productId] || 0) + 1
        }));
    };

    // ➖ הורדת כמות או הסרה מהעגלה
    const removeFromCart = (productId) => {
        setCart(prev => {
            const updated = { ...prev };
            if (!updated[productId]) return prev;
            
            if (updated[productId] === 1) {
                delete updated[productId]; // אם יורד ל-0, מוחקים מהסל
            } else {
                updated[productId] -= 1;
            }
            return updated;
        });
    };

    // 💰 חישוב סך הכל לתשלום
    const calculateTotal = () => {
        return products.reduce((total, product) => {
            const qty = cart[product.id] || 0;
            return total + (product.price * qty);
        }, 0);
    };

    // 🚀 PW-184: פונקציית צ'קאאוט משופרת השולחת את ההזמנה ישירות לשרת ה-Express
    const handleCheckout = async () => {
        if (!user) {
            alert("Please log in to place an order");
            return;
        }

        // פילטור ואיסוף המוצרים שנרכשו בפועל מתוך העגלה
        const itemsOrdered = products
            .filter(product => cart[product.id] > 0)
            .map(product => ({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: cart[product.id]
            }));

        if (itemsOrdered.length === 0) return;

        // בניית אובייקט ההזמנה המלא
        const newOrder = {
            restaurantName: restaurant.name,
            total: calculateTotal(),
            items: itemsOrdered,
            userEmail: user.email // הצמדת המייל של המשתמש שביצע את ההזמנה
        };

        try {
            const token = localStorage.getItem('token'); // שליפת ה-JWT לצורך הזיהוי בשרת
            
            // 🌐 ביצוע בקשת POST אמיתית לשרת ה-Express שלכם בפורט 5000
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // שליחת ה-token ב-Header מאובטח
                },
                body: JSON.stringify(newOrder)
            });

            if (!response.ok) {
                // only try to read an error body when the request actually failed
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.error || "נכשלה שמירת ההזמנה בשרת");
            }

            alert(`🎉 Purchase Successful! Total Paid: ₪${newOrder.total}\nYour order has been saved securely on the server.`);
            setCart({}); 
            onBack(); // חזרה למסך הראשי
        } catch (err) {
            console.error("Checkout network error:", err);
            alert("שגיאת תקשורת: לא ניתן היה לשמור את ההזמנה בשרת. ודא שהשרת רץ.");
        }
    };

    const totalAmount = calculateTotal();
    const cartItemsCount = Object.values(cart).reduce((a, b) => a + b, 0);

    return (
        <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'sans-serif', display: 'flex', gap: '30px', flexWrap: 'wrap', backgroundColor: 'var(--bg-color)', minHeight: '100vh' }}>

            {/* Left: Menu */}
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
                                <div>
                                    <h4 style={{ margin: '0 0 5px 0', fontSize: '16px', color: 'var(--text-color)' }}>{product.name}</h4>
                                    <span style={{ color: '#00a3c4', fontWeight: 'bold' }}>₪{product.price}</span>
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

            {/* Right: Cart summary */}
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
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    border: '1px solid #ccc',
    backgroundColor: '#fff',
    fontSize: '18px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    outline: 'none'
};

export default CustomerMenuView;