// Movie Ticket Booking System - Main Server File
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const config = require('./config/serverConfig');
const bookingRoutes = require('./routes/bookingRoutes');

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API Routes
app.use('/api/bookings', bookingRoutes);

// Root endpoint - API info
app.get('/', (req, res) => {
  res.json({
    name: config.server.name,
    version: '1.0.0',
    status: 'running',
    endpoints: {
      getAllSeats: 'GET /api/bookings/seats',
      getAvailability: 'GET /api/bookings/availability',
      bookSeats: 'POST /api/bookings/book',
      cancelBooking: 'DELETE /api/bookings/cancel/:bookingId',
      getBookingDetails: 'GET /api/bookings/booking/:bookingId',
      resetSeats: 'POST /api/bookings/reset'
    }
  });
});

// Serve frontend pages
app.get('/seats', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'seats.html'));
});

app.get('/booking', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'booking.html'));
});

app.get('/index', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// Start server
const PORT = config.server.port;
const HOST = config.server.host;

app.listen(PORT, HOST, () => {
  console.log(` ${config.server.name} Server`);
  console.log(` Server running at http://${HOST}:${PORT}`);
  console.log(` API Documentation: http://${HOST}:${PORT}/`);
  console.log(` Seat Booking: http://${HOST}:${PORT}/seats`);
  console.log(`\nAvailable Endpoints:`);
  console.log(`  GET    /api/bookings/seats        - Get all seats`);
  console.log(`  GET    /api/bookings/availability - Get seat availability`);
  console.log(`  POST   /api/bookings/book         - Book seats`);
  console.log(`  DELETE /api/bookings/cancel/:id   - Cancel booking`);
  console.log(`  GET    /api/bookings/booking/:id  - Get booking details`);
  console.log(`  POST   /api/bookings/reset        - Reset all seats`);
});

// Export app for testing
module.exports = app;

