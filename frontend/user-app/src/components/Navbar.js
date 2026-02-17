import React from 'react';
import { Link } from 'react-router-dom';

function Navbar({ cartCount }) {
    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Link to="/">Medicine App</Link>
            </div>
            <div className="nav-links">
                <Link to="/" className="nav-link">Home</Link>
                <Link to="/cart" className="nav-link">
                    Cart
                    {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
                </Link>
            </div>
        </nav>
    );
}

export default Navbar;
