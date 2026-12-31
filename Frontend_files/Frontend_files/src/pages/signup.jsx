// src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    userId: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

      // Register new user
      const res = await axios.post(`${apiBase}/register`, formData);

      if (res.data?.InvalidReq) {
        setError(res.data.InvalidReq);
        return;
      }

      if (res.data?.errMsg) {
        setError(res.data.errMsg);
        return;
      }

      if (res.data?.UserData) {
        alert("Signup successful!");
        navigate("/login");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="signup-container">
      <form className="signup-form" onSubmit={handleSubmit}>
        <h2>REGISTER</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}

        <label>Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={formData.name}
          onChange={handleChange}
          required
        />

        <label>User ID</label>
        <input
          type="text"
          name="userId"
          placeholder="Type a unique ID"
          value={formData.userId}
          onChange={handleChange}
          required
        />

        <label>Email ID</label>
        <input
          type="email"
          name="email"
          placeholder="Enter your Email ID"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <button type="submit">SUBMIT</button>
        <p style={{ marginTop: "1rem" }}>
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default Register;