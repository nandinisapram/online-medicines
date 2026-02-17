import React, { useState } from 'react';

function Cart({ cart, calculateTotal, placeOrder, replaceOrder, cancelOrder, message, messageType }) {
    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [error, setError] = useState('');

    const handlePlaceOrder = () => {
        if (!name || !mobile) {
            setError('Please enter your name and mobile number.');
            return;
        }
        setError('');
        placeOrder({ name, mobile });
    };

    return (
        <div className="cart-page-container">
            <h2>Your Cart ({cart.length})</h2>

            <div className="cart-items">
                {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                ) : (
                    cart.map((item, index) => (
                        <div key={index} className="cart-item">
                            <span>{item.name}</span>
                            <span>${item.price}</span>
                        </div>
                    ))
                )}
            </div>

            <div className="cart-total">
                <span>Total</span>
                <span>${calculateTotal()}</span>
            </div>

            <div className="customer-details">
                <h3>Customer Details</h3>
                <div className="input-group">
                    <input
                        type="text"
                        placeholder="Customer Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="customer-input"
                    />
                    <input
                        type="text"
                        placeholder="Mobile Number"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="customer-input"
                    />
                </div>
                {error && <p className="error-message">{error}</p>}
            </div>

            <div className="action-buttons">
                <button
                    className="place-btn"
                    onClick={handlePlaceOrder}
                    disabled={cart.length === 0}
                >
                    Place Order
                </button>
                <button
                    className="replace-btn"
                    onClick={replaceOrder}
                    disabled={cart.length === 0}
                >
                    Update Order
                </button>
                <button
                    className="cancel-btn"
                    onClick={cancelOrder}
                >
                    Cancel Order
                </button>
            </div>

            {message && (
                <div className={`message ${messageType}`}>
                    {message}
                </div>
            )}
        </div>
    );
}

export default Cart;
