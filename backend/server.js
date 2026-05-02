const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const connectDB = require('./config/db');

// Manual NoSQL injection sanitizer (compatible with Express v5)
const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const sanitize = (obj) => {
      Object.keys(obj).forEach(key => {
        if (key.startsWith('$') || key.includes('.')) delete obj[key];
        else if (typeof obj[key] === 'object' && obj[key] !== null) sanitize(obj[key]);
      });
    };
    sanitize(req.body);
  }
  next();
};

// Load env vars
dotenv.config();

// Validate required environment variables
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'JWT_EXPIRE'];
requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    console.error(`FATAL ERROR: ${envVar} is not defined in .env file`);
    process.exit(1);
  }
});

// Connect to database
connectDB();

const app = express();

// ── Security Middleware ────────────────────────────────────────────────────────

// Set security HTTP headers
app.use(helmet());

// Rate limiting — 100 requests per 10 minutes per IP
// Removed rate limiter for development stability
/*
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests from this IP, please try again after 10 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);
*/

// Rate limiting — disabled for development stability
/*
app.use('/api/v1/auth/login', authLimiter);
*/

app.use(express.json()); // Essential body parser


// CORS — Allow all in development
app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));


// Sanitize data against NoSQL injection attacks
app.use(sanitizeBody);

// Removed XSS sanitizer to prevent character corruption
/*
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const escapeHtml = (str) => String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
    const sanitize = (obj) => {
      Object.keys(obj).forEach(key => {
        if (typeof obj[key] === 'string') obj[key] = escapeHtml(obj[key]);
        else if (typeof obj[key] === 'object' && obj[key] !== null) sanitize(obj[key]);
      });
    };
    sanitize(req.body);
  }
  next();
});
*/

// Prevent HTTP Parameter Pollution
app.use(hpp({
  whitelist: ['role', 'status', 'class'], // Fields allowed to have duplicate query params
}));

// HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Routes ─────────────────────────────────────────────────────────────────────

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/students', require('./routes/students'));
app.use('/api/v1/teachers', require('./routes/teachers'));
app.use('/api/v1/notices', require('./routes/notices'));
app.use('/api/v1/ai', require('./routes/ai'));
app.use('/api/v1/attendance', require('./routes/attendance'));
app.use('/api/v1/fees', require('./routes/fees'));
app.use('/api/v1/results', require('./routes/results'));
app.use('/api/v1/dashboard', require('./routes/dashboard'));

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'APJ School Management System API is running.',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found.` });
});

// ── Global Error Handler ────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const isDev = process.env.NODE_ENV === 'development';

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {}).join(', ');
    return res.status(400).json({ success: false, message: `Duplicate value for field: ${field}` });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join('. ') });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token. Please log in again.' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(isDev && { stack: err.stack }),
  });
});

// ── Start Server ────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📡 API Base: http://localhost:${PORT}/api/v1`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`\n❌ Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error(`\n❌ Uncaught Exception: ${err.message}`);
  process.exit(1);
});
