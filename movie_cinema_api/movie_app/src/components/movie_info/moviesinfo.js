import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./moviesinfo.css";

const MovieInfo = () => {
  const location = useLocation(); // Get state from navigation
  const movie = location.state; // Access the passed movie data
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Authentication Check (Same as MovieGrid)
  const checkAuthStatus = async () => {
    const token = localStorage.getItem("authToken");
    console.log("🔹 Retrieved token from localStorage:", token); // Debugging

    if (!token) {
      console.warn("No token found. User is not authenticated.");
      setIsAuthenticated(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/user/verify-token/", {
        method: "POST", // Use POST because our backend expects token in body
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: token.replace("Token ", "") }), // Send only the raw token
      });

      console.log("🔹 Response status from verify-token:", response.status); // Debugging

      if (response.ok) {
        const data = await response.json();
        console.log("Token verification successful:", data); // Debugging
        setIsAuthenticated(true);
      } else {
        console.warn("Token verification failed:", response.status);
        setIsAuthenticated(false);
        localStorage.removeItem("authToken"); // Remove invalid token
      }
    } catch (error) {
      console.error("Error during token verification:", error);
      setIsAuthenticated(false);
    }
  };

  // Logout Function (Same as MovieGrid)
  const handleLogout = async () => {
    try {
      const response = await fetch("http://localhost:8000/api/user/sign-out/", {
        method: "GET",
        headers: {
          Authorization: localStorage.getItem("authToken"),
        },
      });

      if (response.ok) {
        localStorage.removeItem("authToken"); // Remove token
        window.location.href = "/"; // Redirect to home
      } else {
        console.error("Logout failed");
      }
    } catch (error) {
      console.error("Error during sign out:", error);
    }
  };

  useEffect(() => {
    console.log("MovieInfo mounted. Checking auth status..."); // Debugging
    checkAuthStatus();
  }, []);

  const handleSeatSelection = () => {
    navigate(`/movies/seats/${movie.id}`, { state: movie });
  };

  return (
    <div className="movie-info-page">
      {/* Header */}
      <header className="movie-info-header">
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

      {/* Main Content */}
      <div className="movie-info-content">
        {/* Movie Poster */}
        <div className="movie-info-poster">
          <img src={movie.path} alt={movie.title} />
        </div>

        {/* Movie Details */}
        <div className="movie-info-details">
          <h1>{movie.title}</h1>
          <p>
            <strong>Release Year:</strong> {movie.details.date}
          </p>
          <p>
            <strong>Duration:</strong> {movie.details.duration}
          </p>
          <p>
            <strong>Rating:</strong> {movie.details.mpa}
          </p>
          <p>
            <strong>Director:</strong> {movie.director}
          </p>
          <p>
            <strong>Stars:</strong> {movie.stars}
          </p>
          <p className="movie-info-description">
            <strong>Description:</strong> {movie.description}
          </p>
          <button className="movie-info-button" onClick={handleSeatSelection}>
            BOOK NOW
          </button>
        </div>
      </div>
    </div>
  );
};

export default MovieInfo;
