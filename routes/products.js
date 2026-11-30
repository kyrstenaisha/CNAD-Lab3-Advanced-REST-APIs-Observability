const express = require('express');
const router = express.Router(); // Modular router instance for /api/products endpoints

// In-memory mock database of products (resets on restart; stateless process)
let products = [
  { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics' },
  { id: 2, name: 'Coffee Maker', price: 49.99, category: 'Home' }
];

// GET /api/products — Retrieve all products
router.get('/', (req, res) => {
  res.json(products);
});

// GET /api/products/:id — Retrieve a single product by numeric ID
router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === parseInt(req.params.id, 10));

  // Return 404 Not Found when no matching product exists
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

// POST /api/products — Create a new product with required-field validation
router.post('/', (req, res) => {
  const { name, price, category } = req.body;

  // Reject incomplete payloads with 400 Bad Request
  if (!name || !price) {
    return res.status(400).json({ message: 'Name and Price are required.' });
  }

  const newProduct = {
    id: products.length + 1,
    name,
    price,
    category: category || 'Uncategorized'
  };

  products.push(newProduct);

  // Return 201 Created for newly created resource
  res.status(201).json(newProduct);
});

// PUT /api/products/:id — Full update of an existing product
router.put('/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const product = products.find((p) => p.id === productId);

  // 1. Check if the target product exists
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // 2. Destructure incoming fields from request body
  const { name, price, category } = req.body;

  // 3. Validate presence of required fields (price === undefined allows 0 to reach numeric check)
  if (!name || price === undefined || !category) {
    return res.status(400).json({
      message: 'Validation failed: name, price, and category are required.'
    });
  }

  // 4. Validate data type and non-negative price value
  if (typeof price !== 'number' || price < 0) {
    return res.status(400).json({ message: 'Price must be a positive number.' });
  }

  // 5. Update product fields in place and return updated resource (200 OK by default)
  product.name = name;
  product.price = price;
  product.category = category;

  res.json(product);
});

// DELETE /api/products/:id — Remove a product by ID
router.delete('/:id', (req, res) => {
  const productId = parseInt(req.params.id, 10);
  const index = products.findIndex((p) => p.id === productId);

  // Return 404 Not Found if product does not exist
  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // Remove 1 item at found index and return 204 No Content on success
  products.splice(index, 1);
  res.status(204).send();
});

module.exports = router;