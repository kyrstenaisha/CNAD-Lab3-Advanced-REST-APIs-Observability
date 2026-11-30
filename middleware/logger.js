const crypto = require('crypto');

// Middleware that assigns a unique UUID Correlation ID to every incoming request
const requestLogger = (req, res, next) => {
  // Generate a unique UUID v4 for distributed request tracing
  const requestId = crypto.randomUUID();

  // Attach requestId to req so downstream routes/middleware can reference it
  req.requestId = requestId;

  // Log timestamp, correlation ID, HTTP method, and URL path
  console.log(`[${new Date().toISOString()}] [ID: ${requestId}] ${req.method} ${req.url}`);

  // Expose correlation ID in response header for client and debugging visibility
  res.setHeader('X-Request-Id', requestId);

  // Pass control to the next middleware or route handler (required so requests don't hang)
  next();
};

module.exports = requestLogger;