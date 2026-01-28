// Booking Controller - Handles all booking logic
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Path to seats data file
const dataFilePath = path.join(__dirname, '..', 'data', 'seats.json');

// Helper function to read seat data
const readSeatData = () => {
  try {
    const data = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading seat data:', error);
    return null;
  }
};

// Helper function to write seat data
const writeSeatData = (data) => {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing seat data:', error);
    return false;
  }
};

// Get all seats
exports.getAllSeats = (req, res) => {
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  res.json({
    success: true,
    data: seatData.seats,
    theater: seatData.theater
  });
};

// Get seat availability
exports.getSeatAvailability = (req, res) => {
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  const availableSeats = seatData.seats.filter(seat => seat.status === 'available');
  const bookedSeats = seatData.seats.filter(seat => seat.status === 'booked');
  
  res.json({
    success: true,
    totalSeats: seatData.seats.length,
    available: availableSeats.length,
    booked: bookedSeats.length,
    availableSeats: availableSeats.map(s => s.id)
  });
};

// Book seats
exports.bookSeats = (req, res) => {
  const { seatIds, customerName, customerEmail, movieName, showTime } = req.body;
  
  if (!seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
    return res.status(400).json({ 
      success: false, 
      message: 'No seats selected for booking' 
    });
  }
  
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  // Find and validate seats
  const seatsToBook = [];
  const invalidSeats = [];
  const alreadyBooked = [];
  
  for (const seatId of seatIds) {
    const seat = seatData.seats.find(s => s.id === seatId);
    if (!seat) {
      invalidSeats.push(seatId);
    } else if (seat.status === 'booked') {
      alreadyBooked.push(seatId);
    } else {
      seatsToBook.push(seat);
    }
  }
  
  // Check for errors
  if (invalidSeats.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Invalid seat IDs: ${invalidSeats.join(', ')}`
    });
  }
  
  if (alreadyBooked.length > 0) {
    return res.status(400).json({
      success: false,
      message: `Seats already booked: ${alreadyBooked.join(', ')}`
    });
  }
  
  // Calculate total price
  const totalPrice = seatsToBook.reduce((sum, seat) => sum + seat.price, 0);
  
  // Create booking
  const booking = {
    bookingId: uuidv4(),
    customerName: customerName || 'Guest',
    customerEmail: customerEmail || '',
    movieName: movieName || 'Movie',
    showTime: showTime || 'TBD',
    seats: seatIds,
    totalPrice: totalPrice,
    bookingDate: new Date().toISOString(),
    status: 'confirmed'
  };
  
  // Update seat status
  seatsToBook.forEach(seat => {
    const seatIndex = seatData.seats.findIndex(s => s.id === seat.id);
    if (seatIndex !== -1) {
      seatData.seats[seatIndex].status = 'booked';
    }
  });
  
  // Add booking to history
  seatData.bookings.push(booking);
  
  // Save updated data
  if (!writeSeatData(seatData)) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error saving booking' 
    });
  }
  
  res.json({
    success: true,
    message: 'Booking confirmed!',
    booking: booking,
    totalPrice: totalPrice
  });
};

// Cancel booking
exports.cancelBooking = (req, res) => {
  const { bookingId } = req.params;
  
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  // Find booking
  const bookingIndex = seatData.bookings.findIndex(b => b.bookingId === bookingId);
  if (bookingIndex === -1) {
    return res.status(404).json({ 
      success: false, 
      message: 'Booking not found' 
    });
  }
  
  const booking = seatData.bookings[bookingIndex];
  
  // Release seats
  booking.seats.forEach(seatId => {
    const seatIndex = seatData.seats.findIndex(s => s.id === seatId);
    if (seatIndex !== -1) {
      seatData.seats[seatIndex].status = 'available';
    }
  });
  
  // Remove booking
  seatData.bookings.splice(bookingIndex, 1);
  
  // Save updated data
  if (!writeSeatData(seatData)) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error cancelling booking' 
    });
  }
  
  res.json({
    success: true,
    message: 'Booking cancelled successfully',
    refundedAmount: booking.totalPrice
  });
};

// Get booking details
exports.getBookingDetails = (req, res) => {
  const { bookingId } = req.params;
  
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  const booking = seatData.bookings.find(b => b.bookingId === bookingId);
  if (!booking) {
    return res.status(404).json({ 
      success: false, 
      message: 'Booking not found' 
    });
  }
  
  res.json({
    success: true,
    booking: booking
  });
};

// Get all bookings
exports.getAllBookings = (req, res) => {
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  res.json({
    success: true,
    bookings: seatData.bookings,
    total: seatData.bookings.length
  });
};

// Reset all seats (admin function)
exports.resetAllSeats = (req, res) => {
  const seatData = readSeatData();
  if (!seatData) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error reading seat data' 
    });
  }
  
  // Reset all seats to available
  seatData.seats.forEach(seat => {
    seat.status = 'available';
  });
  
  // Clear all bookings
  seatData.bookings = [];
  
  // Save updated data
  if (!writeSeatData(seatData)) {
    return res.status(500).json({ 
      success: false, 
      message: 'Error resetting seats' 
    });
  }
  
  res.json({
    success: true,
    message: 'All seats reset successfully'
  });
};

