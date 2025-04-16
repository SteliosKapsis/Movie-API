import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./sign_up.css";

const Signup = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState("");
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);


  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
  
    if (password !== repeatPassword) {
      setError("Passwords do not match!");
      return;
    }
  
    try {
      const response = await fetch("http://localhost:8000/api/user/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          name: username,
          password: password,
        }),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        console.log("User created successfully:", data);
  
        // Save token for authentication
        localStorage.setItem("authToken", data.token);
  
        // Show success popup
        setShowSuccessPopup(true);
  
        // Wait 2 seconds, then navigate to movies
        setTimeout(() => {
          navigate("/movies");
        }, 2000);
      } else {
        setError(data.error || "Signup failed. Please try again. Make sure you are using a unique and valid email.");
      }
    } catch (err) {
      console.error("Signup error:", err);
      setError("Something went wrong. Please try again later.");
    }
  };
  

  return (
    <div className="unique-signup-container">
      <h1 className="unique-signup-title">Cine Sakkopoulos</h1>

      <form className="unique-signup-form" onSubmit={handleSignup}>
        <input
          type="email"
          placeholder="Email"
          className="unique-signup-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Username"
          className="unique-signup-input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="unique-signup-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Repeat Password"
          className="unique-signup-input"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
          required
        />
        {error && <p className="signup-error">{error}</p>}
        <button type="submit" className="unique-signup-button">Sign Up</button>
      </form>
      {/* Success Popup */}
      {showSuccessPopup && (
        <div className="success-popup">
          🎉 Registration Successful! Redirecting...
        </div>
      )}


      <p className="unique-signup-login-redirect">
        Have an account? <span onClick={() => navigate("/")}>Sign In</span>
      </p>
    </div>
  );
};

export default Signup;
