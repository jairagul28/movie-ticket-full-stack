# 🎬 Movie Ticket Booking System

A comprehensive movie ticket booking system built with multiple technologies including C, Python, HTML, CSS, JavaScript, Node.js, and Express.js. This intermediate-level project demonstrates full-stack development with REST APIs, interactive UI, and algorithmic implementations.

## 📁 Project Structure

movie-ticket-booking-system/
├── backend/
│ ├── server.js # Main server file
│ ├── package.json # Backend dependencies
│ ├── routes/
│ │ └── bookingRoutes.js # Seat booking APIs
│ ├── controllers/
│ │ └── bookingController.js # Booking logic
│ ├── data/
│ │ └── seats.json # Temporary seat data
│ └── config/
│ └── serverConfig.js # Server configuration
├── frontend/
│ ├── index.html # Main UI (Home page)
│ ├── seats.html # Seat selection page
│ ├── booking.html # Booking confirmation
│ ├── css/
│ │ └── style.css # Styling
│ └── js/
│ └── script.js # Seat selection logic
├── python/
│ └── seat_logic.py # Seat availability logic (Python)
├── c/
│ └── booking_logic.c # Basic booking logic (C)
├── .gitignore # Ignore node_modules
├── README.md # Project documentation
└── LICENSE # MIT License


## 🚀 Features

### Backend (Node.js + Express.js)
- **RESTful API** for all booking operations
- **Seat Management** - View, book, and cancel seats
- **Real-time Availability** - Track seat status
- **Booking History** - Store and retrieve bookings
- **Configuration** - Easy server setup

### Frontend (HTML + CSS + JavaScript)
- **Interactive Seat Selection** - Visual grid with real-time updates
- **Multiple Seat Types** - Standard, Premium, VIP, Premium-VIP
- **Dynamic Pricing** - Different prices for different seat types
- **Booking Confirmation** - Complete booking workflow
- **Responsive Design** - Works on all devices

### C Implementation
- **Core Booking Algorithms** - Low-level seat management
- **Data Structures** - Custom structs for seats and bookings
- **Performance** - Efficient memory management

### Python Implementation
- **Seat Logic** - Advanced seat availability algorithms
- **Object-Oriented Design** - Clean class structure
- **File I/O** - JSON data persistence
- **Type Hints** - Modern Python features

## 💰 Pricing

| Seat Type | Rows | Price |
|-----------|------|-------|
| Standard | A-C | $10 |
| Premium | D-E | $15 |
| VIP | F-H | $20 |
| Premium VIP | I-J | $25 |

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Algorithms**: C, Python
- **Tools**: Git, GitHub, VS Code
- **Data Format**: JSON

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings/seats` | Get all seats |
| GET | `/api/bookings/availability` | Get seat availability |
| POST | `/api/bookings/book` | Book seats |
| DELETE | `/api/bookings/cancel/:id` | Cancel booking |
| GET | `/api/bookings/booking/:id` | Get booking details |
| POST | `/api/bookings/reset` | Reset all seats |

## 🚦 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- Python (v3.6 or higher)
- C compiler (GCC or Clang)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/movie-ticket-booking-system.git
   cd movie-ticket-booking-system
