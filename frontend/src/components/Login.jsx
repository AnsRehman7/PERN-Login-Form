import React, { useState } from "react";
import { Box, TextField, Button, Typography, Card, CardContent } from "@mui/material";
import GoogleIcon from '@mui/icons-material/Google';
import MicrosoftIcon from '@mui/icons-material/Microsoft';
import { NavLink, useNavigate } from "react-router-dom";
import axios from "axios";

const Login = () => {
    const navigate = useNavigate();
    const [message, setMessage] = useState("");
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleGoogleLogin = () => {
        window.location.href = "http://localhost:3000/auth/google";
    };

     const handleMicrosoftLogin = () => {
    window.location.href = "http://localhost:3000/microsoft/callback";
  };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post("http://localhost:3000/login", formData);
            alert("Login Successful");
            navigate("/dashboard", { state: { email: formData.email } });
        } catch (error) {
            if (error.response) {
                setMessage(error.response.data.error || "Login failed");
            } else {
                setMessage("Network error");
            }
        }
    }

    return (

        <Box
            sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
                backgroundColor: "#f4f6f8",
            }}
        >
            <Card sx={{ maxWidth: 400, width: "90%", boxShadow: 3 }}>
                <CardContent>
                    <Typography variant="h5" sx={{ mb: 2, textAlign: "center" }}>
                        Login Form
                    </Typography>

                    <TextField
                        fullWidth
                        label="Email"
                        name="email"
                        type="email"
                        value={formData.email}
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

                    <p>
                        Don't have an account?{" "}
                        <NavLink to="/signup">Signup</NavLink>
                    </p>

                    <Button onClick={handleSubmit} variant="contained" color="primary" fullWidth type="submit">
                        Submit
                    </Button>

                    <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2 }}>

                        <Button
                            onClick={handleGoogleLogin}
                            variant="outlined"
                            sx={{ minWidth: 0, padding: 1, borderRadius: 2 }}
                        >
                            <GoogleIcon />
                        </Button>

                        <Button
                            onClick={handleMicrosoftLogin}
                            variant="outlined"
                            sx={{ minWidth: 0, padding: 1, borderRadius: 2 }}
                        >
                            <MicrosoftIcon />
                        </Button>
                    </Box>

                </CardContent>
            </Card>
        </Box>
    );
}

export default Login;
