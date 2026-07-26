import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "../pages/Auth.css";
import bg from "../assets/bg.jpg";
import logo from "../assets/logo.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    // Check password format
    if (!passwordRegex.test(password)) {
      setError(
        "Password must contain 1 uppercase letter, 1 number and 1 special character ❌"
      );
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost/expense-backend/auth/login.php",
        {
          email: email.trim(),
          password: password
        },
        {
          headers: {
            "Content-Type": "application/json"
          }
        }
      );

      console.log("LOGIN RESPONSE:", res.data);

      if (
        res.data &&
        res.data.success === true &&
        res.data.user &&
        res.data.user.id
      ) {
        // Save logged-in user's information
        localStorage.setItem("user_id", String(res.data.user.id));
        localStorage.setItem(
          "username",
          res.data.user.username || ""
        );
        localStorage.setItem(
          "email",
          res.data.user.email || ""
        );

        console.log(
          "USER ID SAVED:",
          localStorage.getItem("user_id")
        );

        // Go to dashboard
        window.location.href = "/dashboard";
      } else {
        setError(
          res.data?.message || "Invalid email or password"
        );
      }
    } catch (err) {
      console.error("LOGIN ERROR:", err);

      if (err.response) {
        console.error("SERVER RESPONSE:", err.response.data);

        setError(
          err.response.data?.message || "Login failed ❌"
        );
      } else {
        setError("Server error ❌");
      }
    }
  };

  return (
    <div className="auth-container">

      <div className="auth-left">
        <img
          src={bg}
          alt="Background"
          className="auth-image"
        />
      </div>

      <div className="auth-right">

        <div className="auth-card">

          <img
            src={logo}
            alt="Expense Tracker Logo"
            className="logo"
          />

          <h2>Welcome Back</h2>

          <p className="subtitle">
            Sign in to manage your expenses
          </p>

          <form onSubmit={handleLogin}>

            <label>Email</label>

            <input
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="forgot">
              <Link to="/forgot">
                Forgot Password?
              </Link>
            </div>

            {error && (
              <p className="error">
                {error}
              </p>
            )}

            <button type="submit">
              Sign In
            </button>

          </form>

          <p className="bottom-text">
            Don't have an account?{" "}
            <Link to="/signup">
              Sign up
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;