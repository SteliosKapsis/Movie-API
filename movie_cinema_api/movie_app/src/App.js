import React from "react";
import { BrowserRouter as Router, Routes, Route, } from "react-router-dom";
import Login from "./components/login/login.js";
import MovieGrid from "./components/mainscreen/main.js";
import MovieInfo from "./components/movie_info/moviesinfo.js";
import SeatSelection from "./components/seats/seats.js";
import ProfilePage from "./components/profile/profile.js";
import Signup from "./components/sign-up/sign_up.js";


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} /> {/* Default Login Page */}
        <Route path="/movies" element={<MovieGrid />} /> {/* Main Page */}
        <Route path="/movies/info/:id" element={<MovieInfo />} /> 
        <Route path="/movies/seats/:id" element={<SeatSelection />} />
        <Route path="/user-profile" element={<ProfilePage />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </Router>
  );
}

export default App;
