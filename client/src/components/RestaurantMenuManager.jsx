import React, { useState, useEffect } from 'react';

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

const RestaurantMenuManager = ({ restaurant, onBack }) => {
    const [products, setProducts] = useState([]);
    const [newName, setNewName] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [showForm, setShowForm] = useState(false);

    // 📥 טעינת המנות הספציפיות של המסעדה הזו מתוך ה-localStorage
    useEffect(() => {
        const localMenus = localStorage.getItem('wolt_local_menus');
        if (localMenus) {
            const allMenus = JSON.parse(localMenus);
            // אם קיימות מנות למסעדה הזו - נטען אותן, אחרת נתחיל ממערך ריק
            if (allMenus[restaurant.id]) {
                setProducts(allMenus[restaurant.id]);
                return;
            }
        }
        
        // רק שתי מסעדות ברירת המחדל הקבועות מגיעות עם תפריט מוכן.
        // מסעדה חדשה שנוצרת על ידי מנהל מתחילה עם תפריט ריק (0 מוצרים).
        const starterProducts = DEFAULT_STARTER_MENUS[restaurant.id] || [];
        setProducts(starterProducts);

        // שמירה ראשונית כדי לשמור על עקביות מול ה-localStorage המרכזי
        const allMenus = localMenus ? JSON.parse(localMenus) : {};
        allMenus[restaurant.id] = starterProducts;
        localStorage.setItem('wolt_local_menus', JSON.stringify(allMenus));
    }, [restaurant.id]);

    // 📤 פונקציית הוספת מוצר ושמירה חסינת באגים
    const handleAddProduct = (e) => {
        e.preventDefault();
        if (!newName || !newPrice) return;

        const newProduct = {
            id: Date.now().toString(),
            name: newName,
            price: parseFloat(newPrice)
        };

        const updatedProducts = [...products, newProduct];
        setProducts(updatedProducts);

        // עדכון ה-localStorage המרכזי של התפריטים
        const localMenus = localStorage.getItem('wolt_local_menus');
        const allMenus = localMenus ? JSON.parse(localMenus) : {};
        allMenus[restaurant.id] = updatedProducts;
        localStorage.setItem('wolt_local_menus', JSON.stringify(allMenus));

        // איפוס שדות הטופס
        setNewName('');
        setNewPrice('');
        setShowForm(false);
    };

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <button onClick={onBack} style={{ marginBottom: '20px', padding: '8px 15px', cursor: 'pointer', borderRadius: '20px', border: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)', color: 'var(--text-color)', fontWeight: 'bold' }}>
                ⬅️ Back to My Restaurants
            </button>

            <div style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '20px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' }}>
                <h2 style={{ color: '#da291c', margin: '0 0 5px 0' }}>Manage Menu: {restaurant.name}</h2>
                <p style={{ color: 'var(--text-color)', margin: '0 0 20px 0' }}>Category: <b>{restaurant.foodType}</b></p>

                <div style={{ marginTop: '20px', borderTop: '2px solid var(--border-color)', paddingTop: '15px' }}>
                    <h3 style={{ marginBottom: '15px', color: 'var(--text-color)' }}>Current Menu Items ({products.length})</h3>
                    {products.length === 0 ? (
                        <p style={{ color: 'var(--text-color)' }}>No products added to this menu yet.</p>
                    ) : (
                        <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
                            {products.map(product => (
    <li key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
        <span style={{ fontWeight: 'bold', color: 'var(--text-color)' }}>{product.name}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ color: '#00a3c4', fontWeight: 'bold', fontSize: '16px' }}>₪{product.price}</span>
            
            {/* 🗑️ כפתור מחיקת מנה החדש שלכם */}
            <button 
                onClick={async () => {
                    if (!window.confirm(`האם למחוק את המנה "${product.name}"?`)) return;
                    
                    // 1. מחיקה מהרשימה בריאקט וב-localStorage
                    const updatedProducts = products.filter(p => p.id !== product.id);
                    setProducts(updatedProducts);
                    
                    const localMenus = localStorage.getItem('wolt_local_menus');
                    const allMenus = localMenus ? JSON.parse(localMenus) : {};
                    allMenus[restaurant.id] = updatedProducts;
                    localStorage.setItem('wolt_local_menus', JSON.stringify(allMenus));

                    // 2. עדכון ה-Backend בפורט 5000 (מחיקה לוגית)
                    try {
                        const token = localStorage.getItem('token');
                        await fetch(`http://localhost:5000/api/restaurants/${restaurant.id}/products/${product.id}`, {
                            method: 'DELETE',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });
                    } catch (err) {
                        console.error("Backend product delete error:", err);
                    }
                }}
                style={{ backgroundColor: 'transparent', border: 'none', cursor: 'pointer', fontSize: '16px', padding: '4px' }}
                title="Delete Product"
            >
                🗑️
            </button>
        </div>
    </li>
))}
                        </ul>
                    )}
                </div>

                {!showForm ? (
                    <button onClick={() => setShowForm(true)} style={{ marginTop: '25px', width: '100%', padding: '12px', backgroundColor: '#00a3c4', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>
                        ➕ Add New Product to Menu
                    </button>
                ) : (
                    <form onSubmit={handleAddProduct} style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '15px', padding: '15px', border: '1px solid #00a3c4', borderRadius: '8px', backgroundColor: 'var(--nav-bg)' }}>
                        <h4 style={{ margin: '0 0 5px 0', color: '#00a3c4' }}>New Product Details</h4>
                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px', color: 'var(--text-color)' }}>Product Name</label>
                            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., Special Garlic Pizza" style={inputStyle} required />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px', color: 'var(--text-color)' }}>Price (₪)</label>
                            <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="e.g., 60" style={inputStyle} required />
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                            <button type="submit" style={{ flex: 1, padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                Save Product
                            </button>
                            <button type="button" onClick={() => setShowForm(false)} style={{ flex: 1, padding: '10px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: '#fff'
};

export default RestaurantMenuManager;