// Load environment variables from .env into process.env (12-Factor App: Config)
const express = require('express');
const dotenv = require('dotenv');
const requestLogger = require('./middleware/logger');
const productRoutes = require('./routes/products');

dotenv.config();

const app = express();

// 2. Essential Middleware 
app.use(express.json());    // Required for POST/PUT to work 
app.use(requestLogger);     // Required for Observability (Correlation IDs) 

// Use PORT from .env (3001 in Lab 2 to avoid colliding with user-service on 3000)
const port = process.env.PORT || 3002;

// Middleware to parse incoming JSON payloads into req.body
app.use(express.json());

app.use('/api/products', productRoutes);

// Health Check endpoint for orchestrators/load balancers to verify service liveness
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    service: process.env.SERVICE_NAME
  });
});

// Start the HTTP server on the configured port
app.listen(port, () => {
  console.log(`${process.env.SERVICE_NAME} running on http://localhost:${port}`);
});

app.use((err, req, res, next) => { 
    console.error(err.stack); 
    res.status(500).json({ message: 'Internal Server Error' }); 
}); 