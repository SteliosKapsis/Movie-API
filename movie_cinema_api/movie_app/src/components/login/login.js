import React, { useState, useEffect } from "react";
import "./login.css";
import { FaFacebook, FaGoogle, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Check if Google redirected with a token
 // Capture Google Token from Redirected URL
 useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const googleToken = urlParams.get("token");

  if (googleToken) {
    console.log("🔹 Google token detected in URL:", googleToken);
    localStorage.setItem("authToken", `Token ${googleToken}`); // Store the token
    navigate("/movies"); // Redirect to main page after storing token
  }
}, [navigate]);


  // Normal Login (Email & Password)
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/api/user/token/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("authToken", `Token ${data.token}`); // Ensure "Token" prefix
        navigate("/movies"); // Redirect after successful login
      } else {
        setError("Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    }
  };

   // Google Authentication
   const handleGoogleAuth = () => {
    window.location.href = "http://localhost:8000/api/user/";
  };
  
  return (
    <div className="login-page">
      <div className="login-container">
        <h1 className="title">Cine Sakkopoulos</h1>

        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="input-field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="login-error">{error}</p>}
          <button type="submit" className="sign-in-btn1">
            Sign In
          </button>
        </form>

        <div className="separator">OR</div>

        <div className="social-buttons">
          <button className="social-btn create-account-btn" onClick={() => navigate("/signup")}>
            <FaUser className="icon" />
            Create an Account
          </button>
          {/* <button className="social-btn facebook-btn">
            <FaFacebook className="icon" />
            Continue with Facebook
          </button> */}
          <button className="social-btn google-btn" onClick={handleGoogleAuth}>
            <FaGoogle className="icon" />
            Continue with Google
          </button>
          <button className="social-btn guest-btn" onClick={() => navigate("/movies")}>
            Continue as Guest
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
