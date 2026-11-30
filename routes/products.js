const express = require('express'); 
const router = express.Router(); 
 
// Data Store (Moved from app.js) 
let products = [ 
    { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics' }, 
    { id: 2, name: 'Coffee Maker', price: 49.99, category: 'Home' } 
]; 

// GET /api/products — Public endpoint returning the full product catalog
router.get('/api/products', (req, res) => {
  res.json(products);
});

// GET /api/products/:id — Retrieve a single product by numeric ID
router.get('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const product = products.find((p) => p.id === productId);

  // Return 404 Not Found when no matching product exists
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

// POST /api/products — Protected by checkApiKey; validates input and creates a product
router.post('/api/products',(req, res) => {
  const { name, price, category } = req.body;

  // Reject missing required fields immediately with 400 Bad Request
  if (!name || !price) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Name and Price are required fields.'
    });
  }

  // Ensure price is a positive number so invalid types/values don't enter state
  if (typeof price !== 'number' || price <= 0) {
    return res.status(400).json({
        message: 'Price must be a positive number.'
    });
  }

  const newProduct = {
    id: products.length + 1,
    name,
    price,
    category: category || 'Uncategorized'
  };

  products.push(newProduct);

  // Return 201 Created for newly created resources
  res.status(201).json(newProduct);
});

// PUT update a product  
router.put('/:id', (req, res) => { 
    const productId = parseInt(req.params.id); 
    const product = products.find(p => p.id === productId); 
 
    // 1. Check if resource exists 
    if (!product) { 
        return res.status(404).json({ message: 'Product not found' }); 
    } 
 
    // 2. Destructure inputs 
    const { name, price, category } = req.body; 
 
    // 3. Robust Validation: Ensure required fields are present and valid 
    if (!name || price === undefined || !category) { 
        return res.status(400).json({  
            message: 'Validation failed: name, price, and category are required.'  
        }); 
    } 
 
    // 4. Data Type Validation (Extra robustness) 
    if (typeof price !== 'number' || price < 0) { 
        return res.status(400).json({ message: 'Price must be a positive number.' }); 
    }
 
    // 5. Update fields 
    product.name = name; 
    product.price = price; 
    product.category = category; 
 
    res.json(product); 
}); 

// DELETE a product 
router.delete('/:id', (req, res) => { 
    const productId = parseInt(req.params.id); 
    const index = products.findIndex(p => p.id === productId); 
 
    if (index === -1) return res.status(404).json({ message: 'Product not found' }); 
 
    products.splice(index, 1); // Remove from array 
    res.status(204).send();    // 204 = No Content (Success) 
}); 

module.exports = router