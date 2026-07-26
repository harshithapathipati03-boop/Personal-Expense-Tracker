import React, { useState } from "react";
import axios from "axios";
import "./Auth.css";
import bg from "../assets/bg.jpg";

function Signup() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password validation
    if (!passwordRegex.test(form.password)) {
      setMessage(
        "Password must contain 1 uppercase, 1 number, 1 special character ❌"
      );
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost/expense-backend/auth/register.php",
        form
      );

      console.log("Registration response:", res.data);

      // Registration successful
      if (res.data.success === true) {
        setMessage("Registered successfully ✅");

        setTimeout(() => {
          window.location.href = "/";
        }, 1500);
      } else {
        // Show the actual message returned by PHP
        setMessage(res.data.message + " ❌");
      }

    } catch (err) {
      console.error("Registration error:", err);
      setMessage("Server error ❌");
    }
  };

  return (
    <div className="auth-container">

      <div className="auth-left">
        <img src={bg} alt="bg" className="auth-image" />
      </div>

      <div className="auth-right">
        <div className="auth-card">

          <h2>Create Account</h2>
          <p className="subtitle">Sign up to manage your expenses</p>

          <form onSubmit={handleSubmit}>

            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            <button type="submit">Register</button>

          </form>

          <p className="msg">{message}</p>

        </div>
      </div>
    </div>
  );
}

export default Signup;