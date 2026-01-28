"""
Movie Ticket Booking System - Python Implementation
Seat availability logic and seat management
"""

import json
import uuid
from datetime import datetime
from typing import List, Dict, Optional
from dataclasses import dataclass, asdict
from enum import Enum


class SeatType(Enum):
    STANDARD = "standard"
    PREMIUM = "premium"
    VIP = "vip"
    PREMIUM_VIP = "premium-vip"


class SeatStatus(Enum):
    AVAILABLE = "available"
    BOOKED = "booked"


@dataclass
class Seat:
    id: str
    row: str
    number: int
    price: float
    status: str
    type: str
    
    def to_dict(self):
        return asdict(self)
    
    @classmethod
    def from_dict(cls, data):
        return cls(**data)


@dataclass
class Booking:
    booking_id: str
    customer_name: str
    customer_email: str
    movie_name: str
    show_time: str
    seats: List[str]
    total_price: float
    booking_date: str
    status: str
    
    def to_dict(self):
        return asdict(self)
    
    @classmethod
    def from_dict(cls, data):
        return cls(**data)


class Theater:
    """Theater class to manage seats and bookings"""
    
    def __init__(self, name: str = "Grand Cinema", location: str = "Downtown"):
        self.name = name
        self.location = location
        self.rows = 10
        self.seats_per_row = 10
        self.total_seats = self.rows * self.seats_per_row
        self.seats: Dict[str, Seat] = {}
        self.bookings: List[Booking] = []
        self._initialize_seats()
    
    def _initialize_seats(self):
        """Initialize all seats in the theater"""
        row_letters = "ABCDEFGHIJ"
        price_mapping = {
            0: (SeatType.STANDARD, 10.0),
            1: (SeatType.STANDARD, 10.0),
            2: (SeatType.PREMIUM, 15.0),
            3: (SeatType.PREMIUM, 15.0),
            4: (SeatType.VIP, 20.0),
            5: (SeatType.VIP, 20.0),
            6: (SeatType.VIP, 20.0),
            7: (SeatType.PREMIUM_VIP, 25.0),
            8: (SeatType.PREMIUM_VIP, 25.0),
            9: (SeatType.PREMIUM_VIP, 25.0),
        }
        
        for row_idx in range(self.rows):
            seat_type, base_price = price_mapping[row_idx]
            row_letter = row_letters[row_idx]
            
            for seat_num in range(1, self.seats_per_row + 1):
                seat_id = f"{row_letter}{seat_num}"
                seat = Seat(
                    id=seat_id,
                    row=row_letter,
                    number=seat_num,
                    price=base_price,
                    status=SeatStatus.AVAILABLE.value,
                    type=seat_type.value
                )
                self.seats[seat_id] = seat
    
    def get_all_seats(self) -> List[Seat]:
        """Get all seats"""
        return list(self.seats.values())
    
    def get_available_seats(self) -> List[Seat]:
        """Get all available seats"""
        return [seat for seat in self.seats.values() 
                if seat.status == SeatStatus.AVAILABLE.value]
    
    def get_booked_seats(self) -> List[Seat]:
        """Get all booked seats"""
        return [seat for seat in self.seats.values() 
                if seat.status == SeatStatus.BOOKED.value]
    
    def get_seat_by_id(self, seat_id: str) -> Optional[Seat]:
        """Get a seat by ID"""
        return self.seats.get(seat_id)
    
    def get_seats_by_row(self, row: str) -> List[Seat]:
        """Get all seats in a specific row"""
        return [seat for seat in self.seats.values() 
                if seat.row.upper() == row.upper()]
    
    def is_seat_available(self, seat_id: str) -> bool:
        """Check if a seat is available"""
        seat = self.get_seat_by_id(seat_id)
        return seat is not None and seat.status == SeatStatus.AVAILABLE.value
    
    def calculate_price(self, seat_ids: List[str]) -> float:
        """Calculate total price for selected seats"""
        total = 0
        for seat_id in seat_ids:
            seat = self.get_seat_by_id(seat_id)
            if seat:
                total += seat.price
        return total
    
    def book_seats(self, seat_ids: List[str], customer_name: str = "Guest",
                   customer_email: str = "", movie_name: str = "Movie",
                   show_time: str = "TBD") -> tuple[bool, str, Optional[Booking]]:
        """
        Book multiple seats
        
        Returns:
            tuple: (success, message, booking)
        """
        # Validate all seats
        invalid_seats = []
        already_booked = []
        
        for seat_id in seat_ids:
            if seat_id not in self.seats:
                invalid_seats.append(seat_id)
            elif not self.is_seat_available(seat_id):
                already_booked.append(seat_id)
        
        if invalid_seats:
            return False, f"Invalid seat IDs: {', '.join(invalid_seats)}", None
        
        if already_booked:
            return False, f"Seats already booked: {', '.join(already_booked)}", None
        
        # Calculate total price
        total_price = self.calculate_price(seat_ids)
        
        # Create booking
        booking = Booking(
            booking_id=str(uuid.uuid4()),
            customer_name=customer_name,
            customer_email=customer_email,
            movie_name=movie_name,
            show_time=show_time,
            seats=seat_ids,
            total_price=total_price,
            booking_date=datetime.now().isoformat(),
            status="confirmed"
        )
        
        # Update seat status
        for seat_id in seat_ids:
            self.seats[seat_id].status = SeatStatus.BOOKED.value
        
        # Save booking
        self.bookings.append(booking)
        
        return True, "Booking confirmed!", booking
    
    def cancel_booking(self, booking_id: str) -> tuple[bool, str, float]:
        """
        Cancel a booking
        
        Returns:
            tuple: (success, message, refund_amount)
        """
        booking = next((b for b in self.bookings if b.booking_id == booking_id), None)
        
        if not booking:
            return False, "Booking not found", 0.0
        
        # Release seats
        for seat_id in booking.seats:
            if seat_id in self.seats:
                self.seats[seat_id].status = SeatStatus.AVAILABLE.value
        
        # Remove booking
        self.bookings = [b for b in self.bookings if b.booking_id != booking_id]
        
        return True, "Booking cancelled successfully", booking.total_price
    
    def get_booking(self, booking_id: str) -> Optional[Booking]:
        """Get booking by ID"""
        return next((b for b in self.bookings if b.booking_id == booking_id), None)
    
    def reset_all_bookings(self):
        """Reset all bookings and make all seats available"""
        for seat in self.seats.values():
            seat.status = SeatStatus.AVAILABLE.value
        self.bookings = []
    
    def get_statistics(self) -> Dict:
        """Get theater statistics"""
        total = len(self.seats)
        available = len(self.get_available_seats())
        booked = len(self.get_booked_seats())
        
        return {
            "total_seats": total,
            "available_seats": available,
            "booked_seats": booked,
            "occupancy_rate": (booked / total * 100) if total > 0 else 0,
            "total_revenue": sum(b.total_price for b in self.bookings),
            "total_bookings": len(self.bookings)
        }
    
    def to_dict(self) -> Dict:
        """Export theater data to dictionary"""
        return {
            "theater": {
                "name": self.name,
                "location": self.location,
                "totalSeats": self.total_seats,
                "rows": self.rows,
                "seatsPerRow": self.seats_per_row
            },
            "seats": [seat.to_dict() for seat in self.seats.values()],
            "bookings": [booking.to_dict() for booking in self.bookings]
        }
    
    def save_to_file(self, filepath: str):
        """Save theater data to JSON file"""
        with open(filepath, 'w') as f:
            json.dump(self.to_dict(), f, indent=2)
    
    @classmethod
    def load_from_file(cls, filepath: str) -> 'Theater':
        """Load theater data from JSON file"""
        with open(filepath, 'r') as f:
            data = json.load(f)
        
        theater = cls(name=data["theater"]["name"], 
                     location=data["theater"]["location"])
        
        # Load seats
        theater.seats = {seat["id"]: Seat.from_dict(seat) for seat in data["seats"]}
        
        # Load bookings
        theater.bookings = [Booking.from_dict(b) for b in data["bookings"]]
        
        return theater
    
    def display_seats(self):
        """Display seats in a grid format"""
        print("\n" + "═" * 50)
        print("              SCREEN - THIS WAY")
        print("═" * 50)
        
        rows = "ABCDEFGHIJ"
        for i in range(self.rows):
            row_letter = rows[i]
            row_seats = [self.seats[f"{row_letter}{j+1}"] for j in range(self.seats_per_row)]
            
            print(f"Row {row_letter}: ", end="")
            for seat in row_seats:
                if seat.status == SeatStatus.AVAILABLE.value:
                    print("[ ]", end="")
                else:
                    print("[X]", end="")
            print()
        
        print("═" * 50)
        print("Legend: [ ] Available  [X] Booked")
        print()


def main():
    """Main function for demonstration"""
    print("🎬 Movie Ticket Booking System - Python Implementation")
    print("=" * 50)
    
    # Create theater
    theater = Theater()
    
    # Display initial seats
    theater.display_seats()
    print(f"Available seats: {len(theater.get_available_seats())}")
    print(f"Booked seats: {len(theater.get_booked_seats())}")
    
    # Demo: Book seats
    print("\n--- Booking Demo ---")
    seats_to_book = ["A1", "A2", "B3"]
    
    total_price = theater.calculate_price(seats_to_book)
    print(f"Total price for {seats_to_book}: ${total_price:.2f}")
    
    success, message, booking = theater.book_seats(
        seat_ids=seats_to_book,
        customer_name="John Doe",
        customer_email="john@example.com",
        movie_name="Avengers: Endgame",
        show_time="7:00 PM"
    )
    
    if success:
        print(f"✓ {message}")
        print(f"  Booking ID: {booking.booking_id}")
        print(f"  Total Price: ${booking.total_price:.2f}")
    else:
        print(f"✗ {message}")
    
    print("\n--- After Booking ---")
    theater.display_seats()
    print(f"Available seats: {len(theater.get_available_seats())}")
    print(f"Booked seats: {len(theater.get_booked_seats())}")
    
    # Demo: Cancel booking
    print("\n--- Cancellation Demo ---")
    if booking:
        success, message, refund = theater.cancel_booking(booking.booking_id)
        if success:
            print(f"✓ {message}")
            print(f"  Refund amount: ${refund:.2f}")
    
    print("\n--- After Cancellation ---")
    theater.display_seats()
    print(f"Available seats: {len(theater.get_available_seats())}")
    
    # Demo: Statistics
    print("\n--- Theater Statistics ---")
    stats = theater.get_statistics()
    for key, value in stats.items():
        if isinstance(value, float):
            print(f"  {key}: {value:.2f}")
        else:
            print(f"  {key}: {value}")
    
    # Save to file
    print("\n--- Saving Data ---")
    theater.save_to_file("theater_data.json")
    print("Data saved to theater_data.json")


if __name__ == "__main__":
    main()

