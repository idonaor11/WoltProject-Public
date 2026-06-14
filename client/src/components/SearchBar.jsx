import React from 'react';

const SearchBar = ({ searchTerm, setSearchTerm }) => {
    return (
        <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'center' }}>
            <input
                type="text"
                placeholder="🔍 Search restaurants by name or cuisine..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                    width: '100%',
                    maxWidth: '500px',
                    padding: '12px 20px',
                    fontSize: '16px',
                    border: '2px solid #007bff',
                    borderRadius: '25px',
                    outline: 'none',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                }}
            />
        </div>
    );
};

export default SearchBar;