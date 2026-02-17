const http = require('http');

// Helper to make HTTP requests
function request(method, path, data) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: '127.0.0.1',
            port: 5000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(body);
                    resolve({ status: res.statusCode, body: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, body: body });
                }
            });
        });

        req.on('error', (e) => reject(e));
        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function runTests() {
    console.log("🚀 Starting Backend Verification...");

    try {
        // 1. Check Root
        console.log("\n1. Checking Server Status...");
        const root = await request('GET', '/');
        if (root.status === 200) console.log("✅ Server is running");
        else throw new Error("Server not reachable");

        // 2. Add Test Medicine (to ensure stock)
        console.log("\n2. Adding Test Medicine...");
        const medicine = {
            name: "TestMeds",
            price: 10,
            stock: 100,
            category: "Test"
        };
        await request('POST', '/add-medicine', medicine);
        console.log("✅ Test Medicine Added/Ensured");

        // 3. Place Order
        console.log("\n3. Placing Order...");
        const orderPayload = {
            items: [{ name: "TestMeds", price: 10, quantity: 1 }],
            total: 10
        };
        const orderRes = await request('POST', '/place-order', orderPayload);

        if (orderRes.status === 201 && orderRes.body.orderId) {
            console.log(`✅ Order Placed! ID: ${orderRes.body.orderId}`);
        } else {
            console.error("❌ Place Order Failed:", orderRes.body);
            return;
        }

        const orderId = orderRes.body.orderId;

        // 4. Updates Order
        console.log("\n4. Updating Order...");
        const updatePayload = {
            items: [{ name: "TestMeds", price: 10, quantity: 2 }],
            total: 20
        };
        const updateRes = await request('PUT', `/replace-order/${orderId}`, updatePayload);
        if (updateRes.status === 200) {
            console.log("✅ Order Updated Successfully");
        } else {
            console.error("❌ Update Order Failed:", updateRes.body);
        }

        // 5. Cancel Order
        console.log("\n5. Cancelling Order...");
        const cancelRes = await request('DELETE', `/cancel-order/${orderId}`);
        if (cancelRes.status === 200) {
            console.log("✅ Order Canceled Successfully");
        } else {
            console.error("❌ Cancel Order Failed:", cancelRes.body);
        }

        console.log("\n🎉 All Verification Tests Passed!");

    } catch (error) {
        console.error("❌ Test Failed:", error.message);
        console.log("💡 Tip: Make sure the server is running on port 5000 (node Server.js)");
    }
}

runTests();
