const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const config = require('./config');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/authRoutes');
const farmRoutes = require('./routes/farmRoutes');
const branchRoutes = require('./routes/branchRoutes');
const animalRoutes = require('./routes/animalRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const shiftRoutes = require('./routes/shiftRoutes');
const farmerRoutes = require('./routes/farmerRoutes');
const farmerPaymentRoutes = require('./routes/farmerPaymentRoutes');
const milkCollectionRoutes = require('./routes/milkCollectionRoutes');
const productRoutes = require('./routes/productRoutes');
const processingRoutes = require('./routes/processingRoutes');
const customerRoutes = require('./routes/customerRoutes');
const orderRoutes = require('./routes/orderRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const reportsRoutes = require('./routes/reportsRoutes');

// Initialize express app
const app = express();

// Connect to MongoDB
connectDB();

// ---------- Middleware ----------

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: config.cors.origin,
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per window
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
});
app.use('/api/', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Logging (development only)
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// ---------- API Routes ----------

app.use('/api/auth', authRoutes);
app.use('/api/farms', farmRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/animals', animalRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/shifts', shiftRoutes);
app.use('/api/farmers', farmerRoutes);
app.use('/api/farmer-payments', farmerPaymentRoutes);
app.use('/api/milk-collections', milkCollectionRoutes);
app.use('/api/products', productRoutes);
app.use('/api/processing', processingRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/equipment', equipmentRoutes);
app.use('/api/reports', reportsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Dairy Management System API is running',
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Dairy Management System API',
    version: '1.0.0',
    docs: '/api/health',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`,
  });
});

// Global error handler
app.use(errorHandler);

// ---------- Start Server ----------

const PORT = config.port;

const server = app.listen(PORT, () => {
  console.log(`\n🐄 Dairy Management System API`);
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Server running on port ${PORT}`);
  console.log(`   API Base URL: http://localhost:${PORT}/api\n`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
