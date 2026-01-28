// Booking Routes - API endpoints for seat booking
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

// Get all seats
router.get('/seats', bookingController.getAllSeats);

// Get seat availability
router.get('/availability', bookingController.getSeatAvailability);

// Get all bookings
router.get('/all', bookingController.getAllBookings);

// Book seats
router.post('/book', bookingController.bookSeats);

// Cancel booking
router.delete('/cancel/:bookingId', bookingController.cancelBooking);

// Get booking details
router.get('/booking/:bookingId', bookingController.getBookingDetails);

// Reset all seats (admin)
router.post('/reset', bookingController.resetAllSeats);

module.exports = router;

