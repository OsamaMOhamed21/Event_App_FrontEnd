import React, { useState } from 'react';
import { authService } from '../api/services';
import { useNavigate } from 'react-router-dom';

const SignupPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '', // Added this
        lastName: '',  // Added this
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setSuccess('');
            await authService.register(formData);
            setSuccess("✅ Account created! Redirecting to login...");
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            console.error("Signup Error:", err);
            // Show the exact error message from the backend if available
            setError(err.response?.data?.message || "Registration failed. Please try again.");
        }
    };

    return (
        <div style={{ 
            maxWidth: '400px', 
            margin: '50px auto', 
            padding: '30px', 
            background: '#213448',
            border: '2px solid #547792',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(33, 52, 72, 0.3)'
        }}>
            <h2 style={{ color: '#EAE0CF', marginBottom: '20px', textAlign: 'center' }}>Sign Up</h2>
            {error && (
                <div style={{
                    background: '#d32f2f',
                    color: '#EAE0CF',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <span>❌ {error}</span>
                    <button 
                        onClick={() => setError('')}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#EAE0CF',
                            cursor: 'pointer',
                            fontSize: '18px',
                            padding: '0 8px'
                        }}
                    >
                        ×
                    </button>
                </div>
            )}
            {success && (
                <div style={{
                    background: '#2e7d32',
                    color: '#EAE0CF',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <span>{success}</span>
                    <button 
                        onClick={() => setSuccess('')}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#EAE0CF',
                            cursor: 'pointer',
                            fontSize: '18px',
                            padding: '0 8px'
                        }}
                    >
                        ×
                    </button>
                </div>
            )}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {/* New Fields for Name */}
                <input name="firstName" placeholder="First Name" onChange={handleChange} required />
                <input name="lastName" placeholder="Last Name" onChange={handleChange} required />

                <input name="username" placeholder="Username" onChange={handleChange} required />
                <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
                <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
                <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required />
                <button 
                    type="submit" 
                    style={{ 
                        padding: '12px', 
                        background: '#547792', 
                        color: '#EAE0CF',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                    }}
                >
                    Register
                </button>
            </form>
        </div>
    );
};

export default SignupPage;