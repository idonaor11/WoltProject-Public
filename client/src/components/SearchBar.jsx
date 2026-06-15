import React from 'react';

const SearchBar = ({ searchTerm, setSearchTerm }) => {
     return (
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'center' }}>
            <div style={{
                position: 'relative', width: '100%', maxWidth: '540px',
            }}>
                <span style={{
                    position: 'absolute', left: '18px', top: '50%',
                    transform: 'translateY(-50%)', fontSize: '18px', pointerEvents: 'none',
                }}>🔍</span>
                <input
                    type="text"
                    placeholder="Search restaurants or cuisine..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '14px 20px 14px 50px',
                        fontSize: '15px',
                        fontFamily: 'Inter, sans-serif',
                        border: '2px solid var(--border-color)',
                        borderRadius: '999px',
                        outline: 'none',
                        backgroundColor: 'var(--card-bg)',
                        color: 'var(--text-primary)',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        transition: 'border-color 0.2s, box-shadow 0.2s',
                        boxSizing: 'border-box',
                    }}
                    onFocus={e => { e.currentTarget.style.borderColor = '#009de0'; e.currentTarget.style.boxShadow = '0 0 0 4px rgba(0,157,224,0.12)'; }}
                    onBlur={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'; }}
                />
            </div>
        </div>
    );
};

export default SearchBar;