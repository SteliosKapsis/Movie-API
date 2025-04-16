import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./main.css";

const MovieGrid = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const checkAuthStatus = async () => {
    const token = localStorage.getItem("authToken");
    console.log("🔹 Retrieved token from localStorage:", token); // Debugging
  
    if (!token) {
      console.warn("⚠️ No token found. User is not authenticated.");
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

  // Logout function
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
    console.log("MovieGrid mounted. Checking auth status..."); // Debugging
    checkAuthStatus();
  }, []);

  const movies = [
    { id: 1, title: "John Wick 3", path: "/icons/John Wick.png", details: { duration: "2h 11m", date: 2019, mpa: "R" }, 
    description: "John Wick is on the run after killing a member of the international assassins' guild, and with a $14 million price tag on his head, he is the target of hit men and women everywhere.", 
    director: "Chad Stahelski", stars: "Keanu Reeves, Halle Berry, Ian McShane",},
    { id: 2, title: "Spider-Man: Across the Spider-Verse", path: "/icons/Spider-man.png", details: { duration: "2h 20m", date: 2023, mpa: "PG" }, 
    description: "Miles Morales catapults across the multiverse, where he encounters a team of Spider-People charged with protecting its very existence. When the heroes clash on how to handle a new threat, Miles must redefine what it means to be a hero.", 
    director: "Joaquim Dos Santos, Kemp Powers, Justin K. Thompson", stars: "Shameik Moore, Hailee Steinfeld, Brian Tyree Henry",  },
    { id: 3, title: "Poor Things", path: "/icons/Poor.png", details: { duration: "2h 21m", date: 2023, mpa: "R" }, 
    description: "An account of the fantastical evolution of Bella Baxter, a young woman brought back to life by the brilliant and unorthodox scientist Dr. Godwin Baxter.", 
    director: "Yorgos Lanthimos", stars: "Emma Stone, Mark Ruffalo, Willem Dafoe",  },
    { id: 4, title: "Nosferatu", path: "/icons/Nos.png", details: { duration: "2h 12m", date: 2024, mpa: "R" }, 
    description: "A gothic tale of obsession between a haunted young woman and the terrifying vampire infatuated with her, causing untold horror in its wake.", 
    director: "Robert Eggers", stars: "Lily-Rose Depp, Nicholas Hoult, Bill Skarsgård",  },
    { id: 5, title: "Gladiator II", path: "/icons/Glad.png", details: { duration: "2h 28m", date: 2024, mpa: "R" }, 
    description: "After his home is conquered by the tyrannical emperors who now lead Rome, Lucius is forced to enter the Colosseum and must look to his past to find strength to return the glory of Rome to its people.", 
    director: "Ridley Scott", stars: "Paul Mescal, Barry Keoghan, Denzel Washington", },
    { id: 6, title: "Wicked", path: "/icons/Wicked.png", details: { duration: "2h 40m", date: 2024, mpa: "PG" }, 
    description: "Elphaba, a misunderstood young woman because of her green skin, and Galinda, a popular girl, become friends at Shiz University in the Land of Oz. After an encounter with the Wonderful Wizard of Oz, their friendship reaches a crossroads.", 
    director: "Jon M. Chu", stars: "Cynthia Erivo, Ariana Grande, Jonathan Bailey",  },
    { id: 7, title: "Anora", path: "/icons/Anora.png", details: { duration: "2h 19m", date: 2024, mpa: "R" }, 
    description: "A young escort from Brooklyn meets and impulsively marries the son of a Russian oligarch. Once the news reaches Russia, her fairy tale is threatened as his parents set out for New York to get the marriage annulled.", 
    director: "Sean Baker", stars: "Mikey Madison, Paul Weissman, Yura Borisov", },
    { id: 8, title: "Sonic 3", path: "/icons/Sonic 3.png", details: { duration: "1h 50m", date: 2024, mpa: "PG" }, 
    description: "Sonic, Knuckles, and Tails reunite against a powerful new adversary, Shadow, a mysterious villain with powers unlike anything they have faced before. With their abilities outmatched, Team Sonic must seek out an unlikely alliance.", 
    director: "TBA", stars: "Ben Schwartz, Idris Elba, Colleen O'Shaughnessey", },
  ];

  return (
    <div className="movie-grid-page">
      <header className="header">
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

      <div className="grid-container">
        {movies.map((movie) => (
          <div key={movie.id} className="movie-card">
            <div
              className="movie-poster"
              onClick={() => navigate(`/movies/info/${movie.id}`, { state: movie })}
            >
              <img src={movie.path} alt={movie.title} className="poster-image" />
            </div>
            <h2 className="movie-title">{movie.title}</h2>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MovieGrid;