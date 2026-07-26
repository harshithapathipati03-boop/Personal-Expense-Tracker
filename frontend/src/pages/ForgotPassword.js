import React, { useState } from "react";
import axios from "axios";
import "./Auth.css";
import bg from "../assets/bg.jpg";

function ForgotPassword() {

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const passwordRegex =
    /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    // Check password format
    if (!passwordRegex.test(newPassword)) {
      setMessage(
        "Password must contain 1 uppercase, 1 number and 1 special character ❌"
      );
      return;
    }

    // Check whether passwords match
    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match ❌");
      return;
    }

    try {

      const res = await axios.post(
        "http://localhost/expense-backend/auth/reset.php",
        {
          email: email,
          newPassword: newPassword
        }
      );

      console.log("Reset response:", res.data);

      if (res.data.success === true) {

        setMessage("Password updated successfully ✅");

        // Redirect to login page
        setTimeout(() => {
          window.location.href = "/";
        }, 1500);

      } else {

        setMessage(
          res.data.message || "Unable to update password ❌"
        );

      }

    } catch (err) {

      console.error("Reset password error:", err);

      setMessage("Server error ❌");
    }
  };

  return (
    <div className="auth-container">

      <div className="auth-left">
        <img
          src={bg}
          alt="bg"
          className="auth-image"
        />
      </div>

      <div className="auth-right">

        <div className="auth-card">

          <h2>Reset Password</h2>

          <p className="subtitle">
            Enter your details to reset password
          </p>

          <form onSubmit={handleSubmit}>

            <input
              type="email"
              placeholder="Enter Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(e.target.value)
              }
              required
            />

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              required
            />

            <button type="submit">
              Update Password
            </button>

          </form>

          {message && (
            <p className="msg">
              {message}
            </p>
          )}

        </div>

      </div>

    </div>
  );
}

export default ForgotPassword;