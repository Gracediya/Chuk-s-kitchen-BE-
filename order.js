const express = require('express');
const app = express();
app.use(express.json());

const orders = [];

app.post('/api/orders', (req, res) => {
    const { customerEmail, items, totalAmount, deliveryAddress } = req.body;


    if (!customerEmail || !items || !totalAmount || !deliveryAddress) {
        return res.status(400).json({ message: "Missing order details. Please provide email, items, total, and address." });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Order must contain at least one item." });
    }

    const newOrder = {
        orderId: `CHK-${Date.now()}`, 
        customerEmail,
        items, 
        totalAmount,
        deliveryAddress,
        status: "Pending", 
        createdAt: new Date()
    };

    orders.push(newOrder);

    
    console.log(`[ORDER ALERT] New order received from ${customerEmail}! Order ID: ${newOrder.orderId}`);

    res.status(201).json({ message: "Order placed successfully!", order: newOrder });
});

app.get('/api/orders/:email', (req, res) => {
    const email = req.params.email;
    const customerOrders = orders.filter(o => o.customerEmail === email);

    if (customerOrders.length === 0) {
        return res.status(404).json({ message: "No orders found for this user." });
    }

    res.status(200).json(customerOrders);
});


app.patch('/api/orders/:orderId/status', (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ["Pending", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = orders.find(o => o.orderId === orderId);

    if (!order) {
        return res.status(404).json({ message: "Order not found." });
    }

    order.status = status;
    
    console.log(`[CUSTOMER ALERT] Order ${orderId} is now: ${status}`);
    
    res.status(200).json({ message: "Order status updated.", order });
});

const PORT = process.env.PORT || 8082;
app.listen(PORT, () => {
    console.log(`Chuks Kitchen Orders API running on http://localhost:${PORT}`);
    console.log(`- POST /api/orders`);
    console.log(`- GET /api/orders/:email`);
    console.log(`- PATCH /api/orders/:orderId/status`);
});