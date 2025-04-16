import React, { useState, useEffect } from "react";
import "./seats.css";
import { useNavigate, useLocation } from "react-router-dom";

const SeatSelection = () => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [showDateMenu, setShowDateMenu] = useState(false);
  const [showTimeMenu, setShowTimeMenu] = useState(false);
  const [showVenueMenu, setShowVenueMenu] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  // const reservedSeats = [];
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  // Generate seat blocks
  const generateRows = (rows, columns) =>
    Array.from({ length: rows }, () => Array(columns).fill("available"));

  const blocks = [
    generateRows(10, 4),
    generateRows(10, 8),
    generateRows(10, 4),
  ];

  useEffect(() => {
    if (selectedDate && selectedVenue && selectedTime) {
        setBookedSeats([]);  // CLEAR OLD SEATS before fetching new ones
        fetchBookedSeats(selectedVenue, selectedDate, selectedTime);  // Now includes time!
    }
}, [selectedDate, selectedVenue, selectedTime]);  // Added `selectedTime` as dependency

  const fetchBookedSeats = async (venue, date, time) => {
    try {
        if (!venue || !date || !time) return; 

        console.log(`Fetching booked seats for Venue ${venue} | Date: ${date} | Time: ${time}`);

        const localDate = new Date(date);
        localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
        const formattedDate = localDate.toISOString().split("T")[0];


        const response = await fetch("http://localhost:8000/api/booked/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ venue_number: venue, date: formattedDate, time: time }) // Now includes time!
        });

        if (response.status === 405) {
            console.error("API Error: /api/booked/ does not allow POST requests.");
            return;
        }

        const data = await response.json();

        if (response.ok) {
            console.log(`Updated booked seats for Venue ${venue} | Date: ${formattedDate} | Time: ${time}:`, data.booked_seats);
            setBookedSeats(Array.isArray(data.booked_seats) ? data.booked_seats : []);
        } else {
            console.error("Failed to fetch booked seats:", data);
            setBookedSeats([]);
        }
    } catch (error) {
        console.error("Error fetching booked seats:", error);
        setBookedSeats([]);
    }
  };


  const handleSeatClick = (blockIndex, rowIndex, seatIndex) => {
    const seatId = `${blockIndex + 1}-${rowIndex + 1}-${seatIndex + 1}`;

    if (bookedSeats?.includes(seatId)) {
      alert(`Seat ${seatId} is already booked!`);
      return;
    }
    setSelectedSeats(prevSelected =>
      prevSelected.includes(seatId)
          ? prevSelected.filter(id => id !== seatId)
          : [...prevSelected, seatId]
    );
  };

  // Generate the next 7 days
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i <= 7; i++) {
      const nextDate = new Date(today);
      nextDate.setDate(today.getDate() + i);
      dates.push(nextDate.toDateString());
    }
    return dates;
  };

  const dateOptions = generateDates();
  const timeOptions = ["4:00 PM", "7:00 PM", "9:00 PM", "11:00 PM"];
  const venueOptions = [1, 2, 3, 4, 5];

  const location = useLocation(); // Get state from navigation
  const movie = location.state; // Access the passed movie data

  // Buy button
  const [showModal, setShowModal] = useState(false);

  const handleBuy = async () => {
    if (!selectedDate || !selectedTime || !selectedVenue || !selectedSeats.length) {
      alert("Please select all options before booking!");
      return;
    }

    const token = localStorage.getItem("authToken");

    console.log("🔹 Checking Token Before Booking:", token);

    if (!token) {
      alert("You need to be signed in to book a ticket!");
      navigate("/");
      return;
    }

    await fetchBookedSeats(selectedVenue, selectedDate, selectedTime);
    await new Promise(resolve => setTimeout(resolve, 100));

    // Ensure no selected seat is already booked
    const updatedBookedSeats = [...bookedSeats]; // Copy booked seats after refresh
    const alreadyBooked = selectedSeats.some(seat => updatedBookedSeats.includes(seat));
    if (alreadyBooked) {
        alert("Some selected seats are already booked! Please select different seats.");
        return;
    }

    // Convert date to YYYY-MM-DD format
    const localDate = new Date(selectedDate);
    localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
    const formattedDate = localDate.toISOString().split("T")[0];


    // Convert time to HH:MM (24-hour format)
    const timeParts = selectedTime.match(/(\d+):(\d+) (\w+)/); // Extract HH, MM, AM/PM
    let hours = parseInt(timeParts[1], 10);
    const minutes = timeParts[2];
    const period = timeParts[3].toUpperCase();

    if (period === "PM" && hours < 12) {
      hours += 12; // Convert PM to 24-hour format
    } else if (period === "AM" && hours === 12) {
      hours = 0; // Midnight case
    }

    const formattedTime = `${hours.toString().padStart(2, "0")}:${minutes}`;

    console.log(`🔹 Formatted Date: ${formattedDate}, Formatted Time: ${formattedTime}`);

    // Prepare booking data with correct formats
    const bookingData = {
      token: token,
      venue_name: `Venue ${selectedVenue}`,
      venue_number: selectedVenue,
      seat_number: selectedSeats.join(","),
      date: formattedDate,
      time: formattedTime,
      movie_title: movie.title,      
      movie_image: movie.path        
    };

    try {
      console.log("🔹 Sending Booking Request with Token:", token);

      // Send booking request
      const bookingResponse = await fetch("http://localhost:8000/api/booking/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),  // Sending token inside the body
      });

      const bookingDataResponse = await bookingResponse.json();

      if (bookingResponse.ok) {
        console.log("✅ Booking successful:", bookingDataResponse);

        // Step 1: Clear selected seats immediately after booking
        setSelectedSeats([]);

        // **Directly update the bookedSeats state**
        setBookedSeats(prevSeats => [...prevSeats, ...selectedSeats]);

        setTimeout(() => {
          fetchBookedSeats(selectedVenue, selectedDate, selectedTime);
      }, 500);


        // Prepare venue update data (removing token for security)
        const venueUpdateData = { ...bookingData };
        delete venueUpdateData.token;  // Don't send token to venue update

        // Update the venue
        const venueUpdateResponse = await fetch("http://localhost:8000/api/venue/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(bookingData),  // Send same booking data for venue update
        });

        if (!venueUpdateResponse.ok) {
          console.error("Venue update failed");
          alert("Booking was successful, but venue update failed.");
        } else {
          console.log("Venue updated successfully");
        }

        // Clear selected seats (this is the fix!)
        setSelectedSeats([]);


        const ticket = {
          movie_title: movie.title,   
          movie_image: movie.path,   
          date: formattedDate,
          time: formattedTime,
          venue_name: `Venue ${selectedVenue}`,
          venue_number: selectedVenue,
          seats: selectedSeats.join(", "),  // Convert to string for consistency
        };
        
        console.log("Storing Ticket in Local Storage:", ticket);  // Debugging
        
        const existingTickets = JSON.parse(localStorage.getItem("userTickets")) || [];
        localStorage.setItem("userTickets", JSON.stringify([...existingTickets, ticket]));
        setBookedSeats(Array.isArray(bookingDataResponse.updated_booked_seats) ? bookingDataResponse.updated_booked_seats : []);
        
        setTimeout(() => {
          fetchBookedSeats(selectedVenue, selectedDate);
      }, 2000);

        // Show confirmation modal
        setShowModal(true);
      } else {
        console.error("Booking failed:", bookingDataResponse);
        alert(bookingDataResponse.error || "Booking failed. Please try again.");
      }
    } catch (error) {
      console.error("Error booking ticket:", error);
      alert("An error occurred while booking. Please try again.");
    }
  };

  const checkAuthStatus = async () => {
    const token = localStorage.getItem("authToken");
    console.log("🔹 Retrieved token from localStorage:", token);

    if (!token) {
      console.warn("No token found. User is not authenticated.");
      setIsAuthenticated(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/user/verify-token/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: token.replace("Token ", "") }), // Send only raw token
      });

      console.log("🔹 Response status from verify-token:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Token verification successful:", data);
        setIsAuthenticated(true);
      } else {
        console.warn("Token verification failed:", response.status);
        setIsAuthenticated(false);
        localStorage.removeItem("authToken");
      }
    } catch (error) {
      console.error("Error during token verification:", error);
      setIsAuthenticated(false);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/user/sign-out/", {
        method: "GET",
        headers: {
          Authorization: localStorage.getItem("authToken"),
        },
      });

      if (response.ok) {
        localStorage.removeItem("authToken");
        window.location.href = "/";
      } else {
        console.error("Logout failed");
      }
    } catch (error) {
      console.error("Error during sign out:", error);
    }
  };

  useEffect(() => {
    console.log("SeatSelection mounted. Checking auth status...");
    checkAuthStatus();
  }, []);

  const getValidTimeOptions = () => {
    const now = new Date();
    const today = new Date().toDateString(); // Get today's date as a string
  
    if (!selectedDate) return timeOptions; // If no date is selected, show all times
  
    // Convert selectedDate to a comparable format
    const selectedDateString = new Date(selectedDate).toDateString();
  
    // If the selected date is today, filter out past times
    if (selectedDateString === today) {
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();
  
      return timeOptions.filter((time) => {
        const timeParts = time.match(/(\d+):(\d+) (\w+)/); // Extract HH, MM, AM/PM
        let hours = parseInt(timeParts[1], 10);
        const minutes = parseInt(timeParts[2], 10);
        const period = timeParts[3].toUpperCase();
  
        // Convert 12-hour format to 24-hour format
        if (period === "PM" && hours < 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0; // Midnight case
  
        // Only keep times that are in the future
        return hours > currentHours || (hours === currentHours && minutes > currentMinutes);
      });
    }
  
    return timeOptions; // If a future date is selected, return all times
  };
  

  return (
    <div className="seat-selection-page">
      {/* Header */}
      <header className="seat-selection-header">
        <h1>Cine Sakkopoulos</h1>

        <div className="auth-buttons1">
          {isAuthenticated ? (
            <>
              <button className="profile-btn1" onClick={() => navigate("/user-profile")}>
                Profile
              </button>
              <button className="sign-out-btn1" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <button className="sign-in-btn" onClick={() => navigate("/")}>
              Sign In / Sign Up
            </button>
          )}
        </div>
      </header>

      {/* Movie Info */}
      <div className="movie-info">
        <h1>{movie.title}</h1>
        <p><strong>Duration:</strong> {movie.details.duration} <br />
          <strong>Release Date:</strong> {movie.details.date} <br />
          <strong>Rating:</strong> {movie.details.mpa}</p>
      </div>

      {/* Seat Selection */}
      <div className="seat-options">
        {/* Select Date */}
        <div className="dropdown">
          <button
            className="option-btn"
            onClick={() => setShowDateMenu((prev) => !prev)}
          >
            {selectedDate || "Select Date"}
          </button>
          {showDateMenu && (
            <div className="dropdown-menu">
              {dateOptions.map((date, index) => (
                <div
                  key={index}
                  className={`menu-item ${selectedDate === date ? "selected-item" : ""}`}
                  onClick={() => {
                    setSelectedDate(date);
                    setShowDateMenu(false);
                  }}
                >
                  {date}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Select Time */}
        <div className="dropdown">
          <button
            className="option-btn"
            onClick={() => setShowTimeMenu((prev) => !prev)}
          >
            {selectedTime || "Select Time"}
          </button>
          {showTimeMenu && (
            <div className="dropdown-menu">
              {getValidTimeOptions().map((time, index) => (
                <div
                  key={index}
                  className={`menu-item ${selectedTime === time ? "selected-item" : ""}`}
                  onClick={() => {
                    setSelectedTime(time);
                    setShowTimeMenu(false);
                  }}
                >
                  {time}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Select Venue */}
        <div className="dropdown">
          <button
            className="option-btn"
            onClick={() => setShowVenueMenu((prev) => !prev)}
          >
            {selectedVenue ? `Venue ${selectedVenue}` : "Select Venue"}
          </button>
          {showVenueMenu && (
            <div className="dropdown-menu">
              {venueOptions.map((venue, index) => (
                <div
                  key={index}
                  className={`menu-item ${selectedVenue === venue ? "selected-item" : ""}`}
                  onClick={() => {
                    setSelectedVenue(venue);
                    setShowVenueMenu(false);
                  }}
                >
                  Venue {venue}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Seat Map */}
      <div className="seat-map">
        <div className="screen">Screen</div>
        <div className="blocks-container">
          {blocks.map((block, blockIndex) => (
            <div key={blockIndex + 1} className="block">
              {block.map((row, rowIndex) => (
                <div key={rowIndex} className="seat-row">
                  {row.map((seat, seatIndex) => {
                            const seatId = `${blockIndex + 1}-${rowIndex + 1}-${seatIndex + 1}`;
                            const isSelected = selectedSeats.includes(seatId);
                            const isReserved = bookedSeats.includes(seatId);   // Check if the seat is booked
                          
                                
                    return (
                      <div
                        className={`seat ${isReserved ? "reserved" : isSelected ? "selected" : "available"}`}
                        onClick={() => !isReserved && handleSeatClick(blockIndex, rowIndex, seatIndex)}
                      ></div>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Seat Info */}
      <div className="seat-info">
        <span className="info available">Available</span>
        <span className="info reserved">Reserved</span>
        <span className="info selected">Selected</span>
      </div>

      {/* Purchase Info */}
      <div className="purchase-info">
        <p>
          <span>Date:</span> {selectedDate || "None"}
        </p>
        <p>
          <span>Time:</span> {selectedTime || "None"}
        </p>
        <p>
          <span>Venue:</span> {selectedVenue ? `Venue ${selectedVenue}` : "None"}
        </p>
        <p>Seat(s): {selectedSeats.join(", ")}</p>
        <p>Total: ${selectedSeats.length * 10}</p>
        <button
          className="buy-btn"
          disabled={!selectedDate || !selectedTime || !selectedVenue || !selectedSeats.length}
          onClick={handleBuy}
        >
          BUY
        </button>
      </div>
      {showModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>🎉 Thank You for Your Purchase! 🎉</h2>
            <p>Here are your booking details:</p>
            <div className="modal-details">
              <p><strong>Cinema:</strong> Cine Sakkopoulos</p>
              <p><strong>Movie:</strong> {movie.title}</p>
              <p><strong>Date:</strong> {selectedDate}</p>
              <p><strong>Time:</strong> {selectedTime}</p>
              <p><strong>Venue:</strong> {selectedVenue ? `Venue ${selectedVenue}` : "None"}</p>
              <p><strong>Seats:</strong> {selectedSeats.join(", ")}</p>
            </div>
            <p>We hope you enjoy your movie experience! 🍿</p> <br />
            <p id="ending">You can find your ticket in the profile section.</p>
            <button className="modal-close-btn" onClick={() => setShowModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeatSelection;