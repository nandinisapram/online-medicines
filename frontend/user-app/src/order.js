function Order() {

  const replaceOrder = async () => {
    const res = await fetch("http://localhost:4000/replace-order", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medicine: "Azithromycin" })
    });

    const data = await res.json();
    alert(data.message);
  };

  const cancelOrder = async () => {
    const res = await fetch("http://localhost:4000/cancel-order", {
      method: "DELETE"
    });

    const data = await res.json();
    alert(data.message);
  };

  return (
    <div style={{ marginTop: "20px" }}>
      <h2>📦 Order Actions</h2>

      <button onClick={replaceOrder}>Replace Order</button>
      <br /><br />
      <button onClick={cancelOrder}>Cancel Order</button>
    </div>
  );
}

export default Order;
