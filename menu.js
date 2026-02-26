
const express = require('express');
const app = express();
app.use(express.json());


let menuItems = [
    { id: 1, name: "Jollof Rice", price: "₦4500", category: "Main", is_available: true },
    { id: 2, name: "Pounded Yam & Egusi", price: "₦6000", category: "Main", is_available: true },
    { id: 3, name: "Zobo Drink", price: "₦1000", category: "Drinks", is_available: true },
    { id: 4, name: "Fried Plantain (Dodo)", price: "₦800", category: "Side Dish", is_available: true },
    { id: 5, name: "Coleslaw", price: "₦800", category: "Side Dish", is_available: true },
    { id: 6, name: "Chapman", price: "₦1000", category: "Drinks", is_available: true },
    { id: 7, name: "Soda", price: "₦1000", category: "Drinks", is_available: true }
];


app.get('/api/menu', (req, res) => {
    res.status(200).json(menuItems); 
});



app.post('/api/menu', (req, res) => {
    const { name, price, category, description, image_url } = req.body;

    if (!name || !price || !category) {
        return res.status(400).json({ message: "Name, Price, and Category are required." });
    }

    const newItem = {
        id: menuItems.length + 1, 
        name,
        price,
        category,
        description: description || "",
      //  image_url
        is_available: true
    };

    menuItems.push(newItem);
    res.status(201).json({ message: "Food item added successfully.", item: newItem });
});


app.patch('/api/menu/:id/status', (req, res) => {
    const { id } = req.params;
    const { is_available } = req.body;

    
    const item = menuItems.find(i => i.id.toString() === id);

    if (!item) {
        return res.status(404).json({ message: 'We dont have that right now.' });
    }

    item.is_available = is_available;
    res.status(200).json({ message: `Sorry, We're all out`, item });
});


const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
    console.log(`Chuks Kitchen Menu API running on http://localhost:${PORT}`);
    console.log(`- GET /api/menu`);
    console.log(`- POST /api/menu`);
    console.log(`- PATCH /api/menu/:id/status `);
});