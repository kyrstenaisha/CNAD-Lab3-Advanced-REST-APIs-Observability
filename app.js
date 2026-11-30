const express = require('express');
const dotenv = require('dotenv');
const productRoutes = require('./routes/products'); // Modular product routes (Exercise 1)
const requestLogger = require('./middleware/logger'); // Correlation ID & request logging middleware (Exercise 3)

// Load environment variables from .env into process.env (12-Factor App: Config)
dotenv.config();

const app = express();
// Default to port 3002 for this Lab 3 service instance (overridden if PORT is set in .env)
const port = process.env.PORT || 3002;

// Parse incoming JSON request bodies into req.body (required for POST/PUT)
app.use(express.json());

// Register observability middleware before routes so every request gets a Request ID and log entry
app.use(requestLogger);

// Mount modular product CRUD routes under /api/products
app.use('/api/products', productRoutes);

// Centralized error-handling middleware (placed AFTER all routes)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

// Start the microservice HTTP server
app.listen(port, () => {
  console.log(`${process.env.SERVICE_NAME} running on http://localhost:${port}`);
});