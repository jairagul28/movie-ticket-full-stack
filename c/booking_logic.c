/*
 * Movie Ticket Booking System - C Implementation
 * Basic booking logic with seat management
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>

// Constants
#define MAX_SEATS 100
#define ROWS 10
#define SEATS_PER_ROW 10
#define MAX_SEAT_ID_LENGTH 5
#define MAX_NAME_LENGTH 100
#define MAX_EMAIL_LENGTH 100

// Seat types
typedef enum {
    STANDARD,
    PREMIUM,
    VIP,
    PREMIUM_VIP
} SeatType;

// Seat status
typedef enum {
    AVAILABLE,
    BOOKED
} SeatStatus;

// Seat structure
typedef struct {
    char id[MAX_SEAT_ID_LENGTH];
    int row;
    int number;
    float price;
    SeatStatus status;
    SeatType type;
} Seat;

// Booking structure
typedef struct {
    char bookingId[50];
    char customerName[MAX_NAME_LENGTH];
    char customerEmail[MAX_EMAIL_LENGTH];
    char movieName[100];
    char showTime[20];
    char seats[100][MAX_SEAT_ID_LENGTH];
    int seatCount;
    float totalPrice;
    char bookingDate[30];
} Booking;

// Theater structure
typedef struct {
    char name[100];
    char location[100];
    int totalSeats;
    Seat seats[MAX_SEATS];
    Booking bookings[100];
    int bookingCount;
} Theater;

// Function prototypes
void initializeTheater(Theater *theater);
void displaySeats(Theater *theater);
bool bookSeat(Theater *theater, const char *seatId);
bool cancelBooking(Theater *theater, const char *bookingId);
void displayBookingDetails(Theater *theater, const char *bookingId);
void calculateTotalPrice(Theater *theater, const char *seatIds[], int count, float *total);
void getAvailableSeats(Theater *theater);
void getBookedSeats(Theater *theater);
void resetAllBookings(Theater *theater);

// Initialize the theater with seats
void initializeTheater(Theater *theater) {
    strcpy(theater->name, "Grand Cinema");
    strcpy(theater->location, "Downtown");
    theater->totalSeats = MAX_SEATS;
    theater->bookingCount = 0;
    
    char rowLetters[] = "ABCDEFGHIJ";
    
    for (int i = 0; i < ROWS; i++) {
        for (int j = 0; j < SEATS_PER_ROW; j++) {
            Seat *seat = &theater->seats[i * SEATS_PER_ROW + j];
            seat->row = i;
            seat->number = j + 1;
            seat->status = AVAILABLE;
            
            // Generate seat ID (e.g., A1, B2, C10)
            seat->id[0] = rowLetters[i];
            if (j < 9) {
                seat->id[1] = '1' + j;
                seat->id[2] = '\0';
            } else {
                seat->id[1] = '1';
                seat->id[2] = '0';
                seat->id[3] = '\0';
            }
            
            // Set seat type and price based on row
            if (i < 2) {
                seat->type = STANDARD;
                seat->price = 10.0;
            } else if (i < 4) {
                seat->type = PREMIUM;
                seat->price = 15.0;
            } else if (i < 7) {
                seat->type = VIP;
                seat->price = 20.0;
            } else {
                seat->type = PREMIUM_VIP;
                seat->price = 25.0;
            }
        }
    }
}

// Display all seats in a grid format
void displaySeats(Theater *theater) {
    printf("\n╔══════════════════════════════════════════════════╗\n");
    printf("║              SCREEN - THIS WAY                     ║\n");
    printf("╠══════════════════════════════════════════════════╣\n");
    
    for (int i = 0; i < ROWS; i++) {
        printf("║ Row %c: ", 'A' + i);
        for (int j = 0; j < SEATS_PER_ROW; j++) {
            Seat *seat = &theater->seats[i * SEATS_PER_ROW + j];
            if (seat->status == AVAILABLE) {
                printf("[ ]");
            } else {
                printf("[X]");
            }
        }
        printf(" ║\n");
    }
    
    printf("╠══════════════════════════════════════════════════╣\n");
    printf("║ Legend: [ ] Available  [X] Booked                ║\n");
    printf("╚══════════════════════════════════════════════════╝\n");
}

// Book a single seat
bool bookSeat(Theater *theater, const char *seatId) {
    for (int i = 0; i < MAX_SEATS; i++) {
        if (strcmp(theater->seats[i].id, seatId) == 0) {
            if (theater->seats[i].status == AVAILABLE) {
                theater->seats[i].status = BOOKED;
                return true;
            } else {
                printf("Seat %s is already booked.\n", seatId);
                return false;
            }
        }
    }
    printf("Seat %s not found.\n", seatId);
    return false;
}

// Cancel a booking
bool cancelBooking(Theater *theater, const char *bookingId) {
    for (int b = 0; b < theater->bookingCount; b++) {
        if (strcmp(theater->bookings[b].bookingId, bookingId) == 0) {
            // Release all seats
            for (int s = 0; s < theater->bookings[b].seatCount; s++) {
                for (int i = 0; i < MAX_SEATS; i++) {
                    if (strcmp(theater->seats[i].id, theater->bookings[b].seats[s]) == 0) {
                        theater->seats[i].status = AVAILABLE;
                        break;
                    }
                }
            }
            
            // Remove booking (shift remaining bookings)
            for (int i = b; i < theater->bookingCount - 1; i++) {
                theater->bookings[i] = theater->bookings[i + 1];
            }
            theater->bookingCount--;
            
            printf("Booking %s cancelled successfully.\n", bookingId);
            return true;
        }
    }
    printf("Booking %s not found.\n", bookingId);
    return false;
}

// Display booking details
void displayBookingDetails(Theater *theater, const char *bookingId) {
    for (int i = 0; i < theater->bookingCount; i++) {
        if (strcmp(theater->bookings[i].bookingId, bookingId) == 0) {
            printf("\n╔══════════════════════════════════════════════════╗\n");
            printf("║               BOOKING DETAILS                      ║\n");
            printf("╠══════════════════════════════════════════════════╣\n");
            printf("║ Booking ID:    %-30s ║\n", theater->bookings[i].bookingId);
            printf("║ Customer:      %-30s ║\n", theater->bookings[i].customerName);
            printf("║ Email:         %-30s ║\n", theater->bookings[i].customerEmail);
            printf("║ Movie:         %-30s ║\n", theater->bookings[i].movieName);
            printf("║ Show Time:     %-30s ║\n", theater->bookings[i].showTime);
            printf("║ Seats:         ");
            for (int s = 0; s < theater->bookings[i].seatCount; s++) {
                printf("%s ", theater->bookings[i].seats[s]);
            }
            printf("\n");
            printf("║ Total Price:   $%-29.2f ║\n", theater->bookings[i].totalPrice);
            printf("║ Booking Date:  %-30s ║\n", theater->bookings[i].bookingDate);
            printf("╚══════════════════════════════════════════════════╝\n");
            return;
        }
    }
    printf("Booking not found.\n");
}

// Calculate total price for selected seats
void calculateTotalPrice(Theater *theater, const char *seatIds[], int count, float *total) {
    *total = 0;
    for (int i = 0; i < count; i++) {
        for (int j = 0; j < MAX_SEATS; j++) {
            if (strcmp(theater->seats[j].id, seatIds[i]) == 0) {
                *total += theater->seats[j].price;
                break;
            }
        }
    }
}

// Get all available seats
void getAvailableSeats(Theater *theater) {
    printf("\nAvailable Seats: ");
    int count = 0;
    for (int i = 0; i < MAX_SEATS; i++) {
        if (theater->seats[i].status == AVAILABLE) {
            printf("%s ", theater->seats[i].id);
            count++;
        }
    }
    printf("\nTotal Available: %d seats\n", count);
}

// Get all booked seats
void getBookedSeats(Theater *theater) {
    printf("\nBooked Seats: ");
    int count = 0;
    for (int i = 0; i < MAX_SEATS; i++) {
        if (theater->seats[i].status == BOOKED) {
            printf("%s ", theater->seats[i].id);
            count++;
        }
    }
    printf("\nTotal Booked: %d seats\n", count);
}

// Reset all bookings (admin function)
void resetAllBookings(Theater *theater) {
    for (int i = 0; i < MAX_SEATS; i++) {
        theater->seats[i].status = AVAILABLE;
    }
    theater->bookingCount = 0;
    printf("All bookings have been reset.\n");
}

// Main function for demonstration
int main() {
    Theater theater;
    initializeTheater(&theater);
    
    printf("🎬 Movie Ticket Booking System - C Implementation\n");
    printf("═══════════════════════════════════════════════════\n\n");
    
    // Display initial seats
    displaySeats(&theater);
    getAvailableSeats(&theater);
    
    // Demo: Book some seats
    printf("\n--- Booking Demo ---\n");
    
    const char *seatsToBook[] = {"A1", "A2", "B3"};
    int numSeats = 3;
    
    float total;
    calculateTotalPrice(&theater, seatsToBook, numSeats, &total);
    printf("Total price for seats A1, A2, B3: $%.2f\n", total);
    
    for (int i = 0; i < numSeats; i++) {
        if (bookSeat(&theater, seatsToBook[i])) {
            printf("✓ Booked seat: %s\n", seatsToBook[i]);
        }
    }
    
    printf("\n--- After Booking ---\n");
    displaySeats(&theater);
    getAvailableSeats(&theater);
    getBookedSeats(&theater);
    
    // Demo: Cancel booking
    printf("\n--- Cancellation Demo ---\n");
    printf("Booking cancellation feature ready.\n");
    printf("Call cancelBooking() with booking ID to cancel.\n");
    
    return 0;
}

