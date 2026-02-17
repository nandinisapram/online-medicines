import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MedicineList from './components/MedicineList';
import Cart from './components/Cart';
import './App.css';


function App() {
  const [medicines, setMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [currentOrderId, setCurrentOrderId] = useState(null);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5000/medicines');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Fetched medicines:', data);
        setMedicines(data);
      } catch (error) {
        console.error('Error fetching medicines:', error);
        setMessage(`Error connecting to backend: ${error.message}`);
        setMessageType('error');
      }
    };
    fetchMedicines();
  }, []);

  const searchMedicine = (term) => {
    setSearchTerm(term);
  };

  const addMedicine = (medicine) => {
    setCart([...cart, medicine]);
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + item.price, 0);
  };

  const placeOrder = async (customerDetails) => {
    if (cart.length === 0) return;
    try {
      const response = await fetch('http://127.0.0.1:5000/place-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          total: calculateTotal(),
          customerName: customerDetails.name,
          mobileNumber: customerDetails.mobile
        }),
      });
      const data = await response.json();
      setMessage(data.message);
      setMessageType('success');
      setCart([]);
      if (data.orderId) {
        setCurrentOrderId(data.orderId);
      }
    } catch (error) {
      setMessage('Failed to place order');
      setMessageType('error');
    }
  };

  const replaceOrder = async () => {
    if (cart.length === 0 || !currentOrderId) {
      setMessage('No previous order to replace or cart is empty');
      setMessageType('error');
      return;
    }
    try {
      const response = await fetch(`http://127.0.0.1:5000/replace-order/${currentOrderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: cart, total: calculateTotal() }),
      });
      const data = await response.json();
      setMessage(data.message);
      setMessageType('success');
      setCart([]);
      if (data.orderId) { // Updated order ID if backend returns it (Server.js does return it)
        setCurrentOrderId(data.orderId);
      }
    } catch (error) {
      setMessage('Failed to replace order');
      setMessageType('error');
    }
  };

  const cancelOrder = async () => {
    if (!currentOrderId) {
      setMessage('No active order to cancel');
      setMessageType('error');
      return;
    }
    try {
      const response = await fetch(`http://127.0.0.1:5000/cancel-order/${currentOrderId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      setMessage(data.message);
      setMessageType('success');
      setCurrentOrderId(null);
    } catch (error) {
      setMessage('Failed to cancel order');
      setMessageType('error');
    }
  };

  return (
    <Router>
      <div className="App">
        <Navbar cartCount={cart.length} />

        <div className="header">
          <h1>💊 Online Medicine Booking</h1>
          <p>Your health key, one click away</p>
        </div>

        <Routes>
          <Route path="/" element={
            <MedicineList
              medicines={medicines}
              searchTerm={searchTerm}
              searchMedicine={searchMedicine}
              addMedicine={addMedicine}
            />
          } />
          <Route path="/cart" element={
            <Cart
              cart={cart}
              calculateTotal={calculateTotal}
              placeOrder={placeOrder}
              replaceOrder={replaceOrder}
              cancelOrder={cancelOrder}
              message={message}
              messageType={messageType}
            />
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
