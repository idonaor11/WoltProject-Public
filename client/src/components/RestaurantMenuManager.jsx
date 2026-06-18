import React, { useState, useEffect } from 'react';

const RestaurantMenuManager = ({ restaurant, onBack }) => {
    const [products, setProducts] = useState([]);
    const [newName, setNewName] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [newImage, setNewImage] = useState(''); 
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        // 🧹 ניקוי אוטומטי של שיירי הבאג הקודם מהדפדפן
        localStorage.removeItem('wolt_local_menus');

        // 🌐 משיכת התפריט האמיתי ישירות משרת ה-Express
        const fetchMenu = async () => {
            try {
                // 🚀 התיקון: הוספנו /products בסוף הנתיב
                const res = await fetch(`http://localhost:5000/api/products/${restaurant.id}/products`);
                if (res.ok) {
                    const data = await res.json();
                    setProducts(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Error fetching menu:", err);
            }
        };
        fetchMenu();
    }, [restaurant.id]);

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!newName || !newPrice) return;

        const newProduct = {
            name: newName,
            price: parseFloat(newPrice),
            image: newImage 
        };

        try {
            const token = localStorage.getItem('token');
            // 🚀 התיקון: הוספנו /products בסוף הנתיב
            const response = await fetch(`http://localhost:5000/api/products/${restaurant.id}/products`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newProduct)
            });

            if (!response.ok) throw new Error('Failed to save product');

            // משיכה מחדש של התפריט המעודכן מהשרת כדי לקבל את ה-ID האמיתי של המנה
            const res = await fetch(`http://localhost:5000/api/products/${restaurant.id}/products`);
            if (res.ok) {
                const data = await res.json();
                setProducts(Array.isArray(data) ? data : []);
            }

            setNewName('');
            setNewPrice('');
            setNewImage('');
            setShowForm(false);
        } catch (err) {
            console.error("Error saving product:", err);
            alert("שגיאת תקשורת: ודא שהנתיב /api/products קיים בשרת שלך.");
        }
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
                                    
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <img 
                                            src={product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'} 
                                            alt={product.name} 
                                            style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #ccc' }}
                                            onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'; }}
                                        />
                                        <span style={{ fontWeight: 'bold', color: 'var(--text-color)' }}>{product.name}</span>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <span style={{ color: '#00a3c4', fontWeight: 'bold', fontSize: '16px' }}>₪{product.price}</span>
                                        <button 
                                            onClick={async () => {
                                                if (!window.confirm(`האם למחוק את המנה "${product.name}"?`)) return;
                                                
                                                try {
                                                    const token = localStorage.getItem('token');
                                                    // 🚀 התיקון לנתיב המחיקה בשרת!
                                                    await fetch(`http://localhost:5000/api/products/${restaurant.id}/products/${product.id}`, {
                                                        method: 'DELETE',
                                                        headers: { 'Authorization': `Bearer ${token}` }
                                                    });
                                                    setProducts(products.filter(p => p.id !== product.id));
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

                        <div>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '13px', color: 'var(--text-color)' }}>Product Image (Optional)</label>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => {
                                    const file = e.target.files[0];
                                    if (file) {
                                        if (file.size > 2 * 1024 * 1024) {
                                            alert("הקובץ גדול מדי! אנא בחר תמונה הקטנה מ-2MB.");
                                            e.target.value = "";
                                            return;
                                        }
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                            setNewImage(reader.result);
                                        };
                                        reader.readAsDataURL(file);
                                    }
                                }}
                                style={{ ...inputStyle, padding: '8px', cursor: 'pointer' }} 
                            />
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
    width: '100%', padding: '10px', border: '1px solid var(--border-color)',
    borderRadius: '6px', boxSizing: 'border-box', outline: 'none',
    backgroundColor: 'var(--card-bg)', color: 'var(--text-color)',
};

export default RestaurantMenuManager;