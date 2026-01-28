// Movie Ticket Booking System - JavaScript Logic

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api/bookings';

// State management
let seats = [];
let selectedSeats = [];
let currentBooking = null;

// Initialize seat booking page
async function initSeatBooking() {
    try {
        await loadSeats();
        generateSeatGrid();
        setupEventListeners();
    } catch (error) {
        console.error('Error initializing seat booking:', error);
        showError('Failed to load seats. Please make sure the server is running.');
    }
}

// Load seats from server
async function loadSeats() {
    const response = await fetch(`${API_BASE_URL}/seats`);
    const data = await response.json();
    
    if (data.success) {
        seats = data.data;
    } else {
        throw new Error('Failed to load seats');
    }
}

// Generate seat grid
function generateSeatGrid() {
    const container = document.getElementById('seatsContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    
    rows.forEach(row => {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'seat-row';
        
        // Row label
        const label = document.createElement('span');
        label.className = 'row-label';
        label.textContent = row;
        rowDiv.appendChild(label);
        
        // Seats for this row
        for (let i = 1; i <= 10; i++) {
            const seatId = `${row}${i}`;
            const seat = seats.find(s => s.id === seatId);
            
            if (seat) {
                const seatDiv = document.createElement('div');
                seatDiv.className = `seat ${seat.status} ${seat.type}`;
                seatDiv.textContent = seat.number;
                seatDiv.dataset.seatId = seatId;
                
                if (seat.status === 'available') {
                    seatDiv.addEventListener('click', () => toggleSeat(seatId));
                }
                
                rowDiv.appendChild(seatDiv);
            }
        }
        
        container.appendChild(rowDiv);
    });
}

// Toggle seat selection
function toggleSeat(seatId) {
    const seatElement = document.querySelector(`[data-seat-id="${seatId}"]`);
    
    if (selectedSeats.includes(seatId)) {
        // Deselect seat
        selectedSeats = selectedSeats.filter(id => id !== seatId);
        seatElement.classList.remove('selected');
    } else {
        // Select seat
        selectedSeats.push(seatId);
        seatElement.classList.add('selected');
    }
    
    updateSelectionInfo();
}

// Update selection information
function updateSelectionInfo() {
    const selectedSeatsEl = document.getElementById('selectedSeats');
    const totalPriceEl = document.getElementById('totalPrice');
    
    if (selectedSeats.length === 0) {
        selectedSeatsEl.textContent = 'None';
        totalPriceEl.textContent = '$0.00';
    } else {
        selectedSeatsEl.textContent = selectedSeats.join(', ');
        
        // Calculate total price
        const total = selectedSeats.reduce((sum, seatId) => {
            const seat = seats.find(s => s.id === seatId);
            return sum + (seat ? seat.price : 0);
        }, 0);
        
        totalPriceEl.textContent = `$${total.toFixed(2)}`;
    }
}

// Setup event listeners
function setupEventListeners() {
    const bookingForm = document.getElementById('bookingFormElement');
    const clearButton = document.getElementById('clearSelection');
    
    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBooking);
    }
    
    if (clearButton) {
        clearButton.addEventListener('click', clearSelection);
    }
}

// Handle booking submission
async function handleBooking(event) {
    event.preventDefault();
    
    if (selectedSeats.length === 0) {
        showError('Please select at least one seat.');
        return;
    }
    
    const customerName = document.getElementById('customerName').value;
    const customerEmail = document.getElementById('customerEmail').value;
    const movieName = document.getElementById('movieSelect').value;
    const showTime = document.getElementById('showTime').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/book`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                seatIds: selectedSeats,
                customerName,
                customerEmail,
                movieName,
                showTime
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentBooking = data.booking;
            showBookingConfirmation(data);
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Booking error:', error);
        showError('Failed to complete booking. Please try again.');
    }
}

// Show booking confirmation
function showBookingConfirmation(data) {
    const successMessage = document.getElementById('successMessage');
    const bookingDetails = document.getElementById('bookingDetails');
    const bookingConfirmation = document.getElementById('bookingConfirmation');
    
    if (successMessage && bookingDetails) {
        bookingDetails.innerHTML = `
            <p><strong>Booking ID:</strong> ${data.booking.bookingId}</p>
            <p><strong>Seats:</strong> ${data.booking.seats.join(', ')}</p>
            <p><strong>Total Price:</strong> $${data.booking.totalPrice.toFixed(2)}</p>
        `;
        
        bookingConfirmation.textContent = `Thank you, ${data.booking.customerName}! Your booking has been confirmed.`;
        
        successMessage.classList.add('show');
        
        // Reload seats after booking
        setTimeout(() => {
            reloadSeats();
        }, 2000);
    }
}

// Clear seat selection
function clearSelection() {
    selectedSeats.forEach(seatId => {
        const seatElement = document.querySelector(`[data-seat-id="${seatId}"]`);
        if (seatElement) {
            seatElement.classList.remove('selected');
        }
    });
    selectedSeats = [];
    updateSelectionInfo();
}

// Reload seats from server
async function reloadSeats() {
    try {
        await loadSeats();
        generateSeatGrid();
        clearSelection();
    } catch (error) {
        console.error('Error reloading seats:', error);
    }
}

// Show error message
function showError(message) {
    alert(message);
}

// Initialize booking page
async function initBookingPage() {
    await loadAllBookings();
    setupBookingEventListeners();
}

// Load all bookings
async function loadAllBookings() {
    try {
        const response = await fetch(`${API_BASE_URL}/all`);
        const data = await response.json();
        
        if (data.success && data.bookings.length > 0) {
            displayAllBookings(data.bookings);
        } else {
            showNoBookings();
        }
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Display all bookings
function displayAllBookings(bookings) {
    const noBookings = document.getElementById('noBookings');
    const bookingDetailsContainer = document.getElementById('bookingDetailsContainer');
    const bookingsListSection = document.getElementById('bookingsListSection');
    const bookingsList = document.getElementById('bookingsList');
    
    if (noBookings) noBookings.classList.remove('show');
    if (bookingDetailsContainer) bookingDetailsContainer.classList.add('show');
    if (bookingsListSection) bookingsListSection.classList.add('show');
    
    // Build bookings list HTML
    if (bookingsList) {
        bookingsList.innerHTML = bookings.map((booking, index) => `
            <div class="booking-item ${index === bookings.length - 1 ? 'active' : ''}" 
                 onclick="viewBooking('${booking.bookingId}')" 
                 data-booking-id="${booking.bookingId}">
                <div class="booking-item-info">
                    <h4>${booking.movieName}</h4>
                    <p>${booking.showTime} • ${booking.seats.join(', ')}</p>
                </div>
                <div class="booking-item-price">$${booking.totalPrice}</div>
            </div>
        `).join('');
    }
    
    // Show the latest booking (last one)
    const latestBooking = bookings[bookings.length - 1];
    currentBooking = latestBooking;
    displayBookingDetails(latestBooking);
    
    // Update stats
    updateAllStats(bookings);
}

// View a specific booking from the list
function viewBooking(bookingId) {
    // Update active state in list
    document.querySelectorAll('.booking-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.bookingId === bookingId) {
            item.classList.add('active');
        }
    });
    
    // Load booking details
    fetch(`${API_BASE_URL}/booking/${bookingId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                currentBooking = data.booking;
                displayBookingDetails(data.booking);
            }
        })
        .catch(error => {
            console.error('Error loading booking:', error);
        });
}

// Show no bookings message
function showNoBookings() {
    const noBookings = document.getElementById('noBookings');
    const bookingDetailsContainer = document.getElementById('bookingDetailsContainer');
    
    if (noBookings) noBookings.classList.add('show');
    if (bookingDetailsContainer) bookingDetailsContainer.classList.remove('show');
    
    // Update stats to show 0
    if (document.getElementById('totalBookings')) {
        document.getElementById('totalBookings').textContent = '0';
        document.getElementById('totalSpent').textContent = '$0.00';
        document.getElementById('totalSeats').textContent = '0';
    }
}

// Update stats with all bookings
function updateAllStats(bookings) {
    const totalBookings = bookings.length;
    const totalSpent = bookings.reduce((sum, b) => sum + b.totalPrice, 0);
    const totalSeats = bookings.reduce((sum, b) => sum + b.seats.length, 0);
    
    if (document.getElementById('totalBookings')) {
        document.getElementById('totalBookings').textContent = totalBookings;
        document.getElementById('totalSpent').textContent = `$${totalSpent.toFixed(2)}`;
        document.getElementById('totalSeats').textContent = totalSeats;
    }
}

// Setup booking page event listeners
function setupBookingEventListeners() {
    const searchButton = document.getElementById('searchBooking');
    const cancelBookingButton = document.getElementById('cancelBooking');
    const printButton = document.getElementById('printBooking');
    const cancelModal = document.getElementById('cancelModal');
    const cancelNoButton = document.getElementById('cancelNo');
    const cancelYesButton = document.getElementById('cancelYes');
    
    if (searchButton) {
        searchButton.addEventListener('click', searchBooking);
    }
    
    if (cancelBookingButton) {
        cancelBookingButton.addEventListener('click', () => {
            if (currentBooking) {
                cancelModal.classList.add('show');
            } else {
                showError('No booking to cancel. Please search for a booking first.');
            }
        });
    }
    
    if (printButton) {
        printButton.addEventListener('click', printTicket);
    }
    
    if (cancelNoButton) {
        cancelNoButton.addEventListener('click', () => {
            cancelModal.classList.remove('show');
        });
    }
    
    if (cancelYesButton) {
        cancelYesButton.addEventListener('click', confirmCancelBooking);
    }
}

// Search for booking
async function searchBooking() {
    const bookingId = document.getElementById('bookingIdInput').value.trim();
    
    if (!bookingId) {
        showError('Please enter a booking ID.');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/booking/${bookingId}`);
        const data = await response.json();
        
        if (data.success) {
            currentBooking = data.booking;
            displayBookingDetails(data.booking);
        } else {
            showError('Booking not found.');
            hideBookingDetails();
        }
    } catch (error) {
        console.error('Search error:', error);
        showError('Failed to search booking. Please try again.');
    }
}

// Display booking details
function displayBookingDetails(booking) {
    const noBookings = document.getElementById('noBookings');
    const bookingDetailsContainer = document.getElementById('bookingDetailsContainer');
    
    if (noBookings) noBookings.classList.remove('show');
    if (bookingDetailsContainer) bookingDetailsContainer.classList.add('show');
    
    document.getElementById('detailBookingId').textContent = booking.bookingId;
    document.getElementById('detailCustomerName').textContent = booking.customerName;
    document.getElementById('detailCustomerEmail').textContent = booking.customerEmail || 'N/A';
    document.getElementById('detailMovieName').textContent = booking.movieName;
    document.getElementById('detailShowTime').textContent = booking.showTime;
    document.getElementById('detailSeats').textContent = booking.seats.join(', ');
    document.getElementById('detailTotalPrice').textContent = `$${booking.totalPrice.toFixed(2)}`;
    document.getElementById('detailBookingDate').textContent = new Date(booking.bookingDate).toLocaleString();
    
    updateStats();
}

// Hide booking details
function hideBookingDetails() {
    const noBookings = document.getElementById('noBookings');
    const bookingDetailsContainer = document.getElementById('bookingDetailsContainer');
    
    if (noBookings) noBookings.classList.add('show');
    if (bookingDetailsContainer) bookingDetailsContainer.classList.remove('show');
    
    currentBooking = null;
}

// Confirm cancel booking
async function confirmCancelBooking() {
    if (!currentBooking) return;
    
    const cancelModal = document.getElementById('cancelModal');
    
    try {
        const response = await fetch(`${API_BASE_URL}/cancel/${currentBooking.bookingId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        cancelModal.classList.remove('show');
        
        if (data.success) {
            alert(`Booking cancelled successfully! Refund: $${data.refundedAmount.toFixed(2)}`);
            hideBookingDetails();
            currentBooking = null;
        } else {
            showError(data.message);
        }
    } catch (error) {
        console.error('Cancel error:', error);
        showError('Failed to cancel booking. Please try again.');
        cancelModal.classList.remove('show');
    }
}

// Print ticket
function printTicket() {
    if (!currentBooking) {
        showError('No booking to print.');
        return;
    }
    
    const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Movie Ticket - ${currentBooking.bookingId}</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 40px;
                    text-align: center;
                }
                .ticket {
                    border: 2px dashed #333;
                    padding: 40px;
                    max-width: 500px;
                    margin: 0 auto;
                }
                h1 { color: #e50914; }
                .details { margin: 20px 0; text-align: left; }
                .details p { margin: 10px 0; }
                .total { font-size: 24px; color: #e50914; margin-top: 20px; }
            </style>
        </head>
        <body>
            <div class="ticket">
                <h1>🎬 Grand Cinema</h1>
                <div class="details">
                    <p><strong>Booking ID:</strong> ${currentBooking.bookingId}</p>
                    <p><strong>Movie:</strong> ${currentBooking.movieName}</p>
                    <p><strong>Show Time:</strong> ${currentBooking.showTime}</p>
                    <p><strong>Seats:</strong> ${currentBooking.seats.join(', ')}</p>
                    <p><strong>Customer:</strong> ${currentBooking.customerName}</p>
                    <p><strong>Date:</strong> ${new Date(currentBooking.bookingDate).toLocaleString()}</p>
                </div>
                <div class="total">Total: $${currentBooking.totalPrice.toFixed(2)}</div>
                <p style="margin-top: 30px; color: #666;">Enjoy your movie!</p>
            </div>
        </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// Update stats
async function updateStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/availability`);
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('totalBookings').textContent = data.booked;
            document.getElementById('totalSeats').textContent = data.booked;
            document.getElementById('totalSpent').textContent = `$${(data.booked * 15).toFixed(2)}`;
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

// Utility function to show error (override if needed)
function showError(message) {
    alert(message);
}

// Export functions for use in HTML
window.initSeatBooking = initSeatBooking;
window.initBookingPage = initBookingPage;

