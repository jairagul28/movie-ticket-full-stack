// Server Configuration
const config = {
  server: {
    host: 'localhost',
    port: process.env.PORT || 3000,
    name: 'Movie Ticket Booking System'
  },
  cinema: {
    rows: 10,
    seatsPerRow: 10,
    basePrice: 10,
    vipPrice: 20
  },
  api: {
    version: 'v1',
    prefix: '/api'
  }
};

// Export configuration
module.exports = config;

