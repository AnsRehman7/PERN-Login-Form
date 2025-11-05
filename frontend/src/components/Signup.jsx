import React, { useState } from "react";
import axios from "axios";
import { Box, TextField, Button, Typography, Card, CardContent } from "@mui/material";
import GoogleIcon from '@mui/icons-material/Google';
import MicrosoftIcon from '@mui/icons-material/Microsoft';
import { NavLink, useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:3000/signup", formData);
      alert("Signup Successful");
      navigate('/dashboard');
      console.log(res.data);
    } catch (error) {
      if (error.response) {
        setMessage(error.response.data.error || "Signup failed");
      } else {
        setMessage("Network error");
      }
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:3000/auth/google";
  };

  const handleMicrosoftLogin = () => {
    window.location.href = "http://localhost:3000/microsoft/callback";
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f4f6f8",
        px: 2,
      }}
    >
      <Card sx={{ maxWidth: 400, width: "100%", boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h5" sx={{ mb: 3, textAlign: "center" }}>
            Signup Form
          </Typography>

          <TextField
            fullWidth label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            sx={{ mb: 2 }}
            required
          />

          <TextField
            fullWidth label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            sx={{ mb: 2 }} required
          />

          <TextField
            fullWidth
            label="Age"
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            sx={{ mb: 2 }}
            required
          />

          <TextField
            fullWidth
            label="Phone"
            type="number"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            sx={{ mb: 2 }}
            required
          />

          <TextField
            fullWidth
            type="password"
            label="Password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            sx={{ mb: 2 }}
            required
          />

          {message && <Typography sx={{ color: "green", textAlign: "center", mb: 2 }}>{message}</Typography>}

          <Button onClick={handleSubmit} variant="contained" color="primary" fullWidth sx={{ mb: 2 }}>
            Submit
          </Button>

          <Typography sx={{ textAlign: "center", mb: 2 }}>
            Already have an account? <NavLink to="/">Login</NavLink>
          </Typography>

          {/* Social Login Buttons */}
          <Box sx={{ display: "flex", justifyContent: "center", gap: 2, mt: 1 }}>
            <Button
              onClick={handleGoogleLogin}
              variant="outlined"
              sx={{ minWidth: 0, padding: 1, borderRadius: 2 }}>
              <GoogleIcon />
            </Button>

            <Button onClick={handleMicrosoftLogin}
              variant="outlined"
              sx={{ minWidth: 0, padding: 1, borderRadius: 2 }}>
              <MicrosoftIcon />
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Signup;
