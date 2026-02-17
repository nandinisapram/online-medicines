const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json());
app.use(cors());


mongoose
  .connect("mongodb://127.0.0.1:27017/online_medicine")
  .then(() => console.log(" MongoDB Connected"))
  .catch((err) => console.error(" MongoDB connection error:", err));


const medicineSchema = new mongoose.Schema({
  name: String,
  price: Number,
  stock: Number,
  category: String,
});

const Medicine = mongoose.model("Medicine", medicineSchema);


const sampleMedicines = [
  { name: "Paracetamol", price: 5, stock: 100, category: "Painkiller" },
  { name: "Amoxicillin", price: 15, stock: 50, category: "Antibiotic" },
  { name: "Ibuprofen", price: 8, stock: 80, category: "Painkiller" },
  { name: "Cetirizine", price: 4, stock: 120, category: "Allergy" },
  { name: "Aspirin", price: 6, stock: 90, category: "Blood Thinner" },
  { name: "Metformin", price: 12, stock: 60, category: "Diabetes" },
  { name: "Amlodipine", price: 10, stock: 75, category: "Blood Pressure" },
  { name: "Omeprazole", price: 7, stock: 100, category: "Gastric" },
  { name: "Atorvastatin", price: 18, stock: 40, category: "Cholesterol" },
  { name: "Azithromycin", price: 20, stock: 30, category: "Antibiotic" }
];


const seedDatabase = async () => {
  try {
    const count = await Medicine.countDocuments();
    if (count < sampleMedicines.length) { // Update condition to allow adding new ones if list grew
      await Medicine.deleteMany({});
      await Medicine.insertMany(sampleMedicines);
      console.log(" Database re-seeded with updated medicines list");
    } else {
      console.log("? Database already has medicines");
    }
  } catch (error) {
    console.error(" Error seeding database:", error);
  }
};


seedDatabase();


const orderSchema = new mongoose.Schema({
  customerName: String,
  mobileNumber: String,
  items: [
    {
      medicineName: String,
      quantity: Number,
      price: Number,
    },
  ],
  totalPrice: Number,
  orderDate: {
    type: Date,
    default: Date.now,
  },
});

const Order = mongoose.model("Order", orderSchema);



app.get("/", (req, res) => {
  res.send("Online Medicine Booking Server is running ");
});


app.post("/add-medicine", async (req, res) => {
  try {
    const medicine = new Medicine(req.body);
    await medicine.save();
    res.status(201).json({ message: "Medicine added successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.get("/medicines", async (req, res) => {
  try {
    const medicines = await Medicine.find();
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.post("/place-order", async (req, res) => {
  try {
    const { items, total, customerName, mobileNumber } = req.body;

    if (!customerName || !mobileNumber) {
      return res.status(400).json({ message: "Customer Name and Mobile Number are required" });
    }

    
    for (const item of items) {
      const medicine = await Medicine.findOne({ name: item.name });
      if (!medicine || medicine.stock < 1) { // Assuming quantity is handled per item
      }
      if (medicine.stock < 1) {
        return res.status(400).json({ message: `Medicine ${item.name} out of stock` });
      }
    }

    
    const orderItems = [];
    for (const item of items) {
      const medicine = await Medicine.findOne({ name: item.name });
      medicine.stock -= 1; // Assuming 1 per item in cart array
      await medicine.save();
      orderItems.push({
        medicineName: item.name,
        quantity: 1,
        price: item.price
      });
    }

    const order = new Order({
      customerName,
      mobileNumber,
      items: orderItems,
      totalPrice: total,
    });

    await order.save();

    res.status(201).json({ message: "Order placed successfully", orderId: order._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});


app.put("/replace-order/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    const { items, total } = req.body;


    const oldOrder = await Order.findById(orderId);
    if (!oldOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    for (const item of oldOrder.items) {
      const medicine = await Medicine.findOne({ name: item.medicineName });
      if (medicine) {
        medicine.stock += item.quantity;
        await medicine.save();
      }
    }

    
    for (const item of items) {
      const medicine = await Medicine.findOne({ name: item.name });
      if (!medicine || medicine.stock < 1) {
        return res.status(400).json({ message: `Medicine ${item.name} out of stock for replacement` });
      }
    }

    const newOrderItems = [];
    for (const item of items) {
      const medicine = await Medicine.findOne({ name: item.name });
      medicine.stock -= 1;
      await medicine.save();
      newOrderItems.push({
        medicineName: item.name,
        quantity: 1,
        price: item.price
      });
    }

    
    oldOrder.items = newOrderItems;
    oldOrder.totalPrice = total;
    oldOrder.orderDate = Date.now();
    await oldOrder.save();

    res.json({ message: "Order updated successfully", orderId: oldOrder._id });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});


app.delete("/cancel-order/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }


    for (const item of order.items) {
      const medicine = await Medicine.findOne({ name: item.medicineName });
      if (medicine) {
        medicine.stock += item.quantity;
        await medicine.save();
      }
    }

    await Order.findByIdAndDelete(orderId);
    res.json({ message: "Order canceled successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


const server = app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(` Port ${PORT} is already in use. Try another port or stop the process using it.`);
    process.exit(1);
  } else {
    console.error(err);
  }
});
