import React, { useState, useEffect } from "react";
import "./profile.css";
import { useNavigate } from "react-router-dom";

const ProfilePage = () => {
  const navigate = useNavigate();
  const [avatar, setAvatar] = useState(() => {
    return localStorage.getItem("userAvatar") || "https://via.placeholder.com/150";
  });

  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState("");
  const [tempUsername, setTempUsername] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [tempVerifyPassword, setTempVerifyPassword] = useState("");


  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) {
        console.warn("⚠ No token found! Redirecting to login...");
        navigate("/");
        return;
      }

      try {
        // Verify Token & Fetch User Data
        const verifyResponse = await fetch("http://localhost:8000/api/user/manage/", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Token ${token.replace("Token ", "")}`,
          },
        });

        if (!verifyResponse.ok) {
          console.warn("Invalid token! Redirecting to login...");
          localStorage.removeItem("authToken");
          navigate("/");
          return;
        }

        const userData = await verifyResponse.json();
        console.log("User data fetched:", userData);
        setUser(userData);
        setNewUsername(userData.name || "");

        // Fetch User Tickets
        const ticketsResponse = await fetch("http://localhost:8000/api/tickets/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: token.replace("Token ", "") }),
        });

        if (!ticketsResponse.ok) {
          console.error("Failed to fetch tickets!");
          setTickets([]);
          return;
        }

        const ticketsData = await ticketsResponse.json();

        // Fetch QR Code for each ticket
        const updatedTickets = await Promise.all(
          ticketsData.map(async (ticket) => {
            if (!ticket.booking_number) {
              console.error("Missing booking_number for ticket:", ticket);
              return { ...ticket, qrCode: null };
            }

            try {
              const qrResponse = await fetch(`http://localhost:8000/api/generate-qr/${ticket.booking_number}/`);
              if (!qrResponse.ok) {
                console.error(`Failed to fetch QR for ticket ${ticket.booking_number}`);
                return { ...ticket, qrCode: null };
              }
              const qrBlob = await qrResponse.blob();
              const qrUrl = URL.createObjectURL(qrBlob);
              return { ...ticket, qrCode: qrUrl };
            } catch (error) {
              console.error("Error fetching QR code:", error);
              return { ...ticket, qrCode: null };
            }
          })
        );

        setTickets(updatedTickets);
      } catch (error) {
        console.error("Error fetching data:", error);
        navigate("/");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleAvatarChange = () => {
    const newAvatar = prompt("Enter the URL of your new avatar:");
    if (newAvatar) {
      setAvatar(newAvatar);
      localStorage.setItem("userAvatar", newAvatar);
      alert("Avatar updated successfully!");
    }
  };

  const sendTicketEmail = async () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
      alert("You need to be signed in to send the ticket via email.");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/api/send-ticket-email/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token.replace("Token ", "")}`,
        },
        body: JSON.stringify({}),
      });

      const data = await response.json();
      if (response.ok) {
        alert("📧 Email sent successfully!");
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error("Error sending email:", error);
      alert("An error occurred while sending the email.");
    }
  };

  const handleUpdateProfile = async () => {
    if (!isEditing) return;
  
    if (newPassword && newPassword !== verifyPassword) {
      alert("Passwords do not match. Please verify your new password.");
      return;
    }
  
    const token = localStorage.getItem("authToken");
  
    if (!token) {
      alert("You need to be signed in to update your profile.");
      return;
    }
  
    const updateData = {
      name: newUsername,
      ...(newPassword && { password: newPassword }),
    };
  
    try {
      const response = await fetch("http://localhost:8000/api/user/manage/", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Token ${token.replace("Token ", "")}`,
        },
        body: JSON.stringify(updateData),
      });
  
      const data = await response.json();
      if (response.ok) {
        alert("Profile updated successfully!");
        setUser((prevUser) => ({ ...prevUser, name: newUsername }));
        setNewPassword("");
        setVerifyPassword("");
        setIsEditing(false); // Disable editing after update
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("An error occurred while updating your profile.");
    }
  };
  


  const handleEdit = () => {
    setIsEditing(true);
    setTempUsername(newUsername); // Store current username
    setTempPassword(newPassword); // Store current password
    setTempVerifyPassword(verifyPassword); // Store current verify password
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setNewUsername(tempUsername); // Reset to original
    setNewPassword(tempPassword); // Reset to original
    setVerifyPassword(tempVerifyPassword); // Reset to original
  };
  

  return (
    <div className={`profile-page ${!loading ? "loaded" : ""}`}>
      {/* Header */}
      <header className="profile-header">
        <h1>Cine Sakkopoulos</h1>
        <img
          src="/icons/return.png"
          alt="Return Icon"
          className="return-psg"
          onClick={() => navigate("/movies")}
        />
      </header>

      {/* Profile Section */}
      <div className="profile-content">
        <div className="profile-left">
          {/* Avatar */}
          <div className="avatar">
            <img
              src={avatar}
              alt="User Avatar"
              className="user-avatar"
              onClick={handleAvatarChange}
            />
            <h2>{user?.name || "User"}</h2>

            {/* Send Email Button */}
            <button className="send-email-btn" onClick={sendTicketEmail}>
              📧 Send My Ticket via Email
            </button>

            {/* Update Profile Fields */}
            <div className="update-profile">
              <h3>Update Profile</h3>

              <input
                type="text"
                placeholder="New Username"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                disabled={!isEditing}
              />
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={!isEditing}
              />
              <input
                type="password"
                placeholder="Verify New Password"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                disabled={!isEditing}
              />

              <div className="button-group">
                {!isEditing ? (
                  <button className="update-profile-btn" onClick={handleEdit}>
                    ✏ Edit
                  </button>
                ) : (
                  <>
                    <button className="update-profile-btn" onClick={handleUpdateProfile}>
                      🔄 Update
                    </button>
                    <button className="cancel-profile-btn" onClick={handleCancelEdit}>
                      ❌ Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tickets Section */}
        <div className="profile-right">
          <h3>My Tickets</h3>
          {loading ? (
            <p>Loading tickets...</p>
          ) : tickets.length > 0 ? (
            <div className="tickets-container">
              {tickets.map((ticket, index) => (
                <div key={index} className="ticket-card">
                  {/* Movie Poster */}
                  <img src={ticket.movie_image} alt={ticket.movie_title} className="ticket-image" />

                  {/* Ticket Details */}
                  <div className="ticket-details">
                    <p><strong>Movie:</strong> {ticket.movie_title}</p>
                    <p><strong>Date:</strong> {ticket.date}</p>
                    <p><strong>Time:</strong> {ticket.time}</p>
                    <p><strong>Venue:</strong> {ticket.venue_name} (#{ticket.venue_number})</p>
                    <p><strong>Seats:</strong> {ticket.seat_number}</p>
                  </div>

                  {/* QR Code Section */}
                  {ticket.qrCode && (
                    <div className="qr-container">
                      <img src={ticket.qrCode} alt="QR Code" className="qr-image" />
                      <p className="qr-instructions">📷 Scan to view ticket</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p>No tickets purchased yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
