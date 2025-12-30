import React, { useState } from 'react';
import { authService } from '../api/services';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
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
            const data = await authService.login(formData);

            // Save the fake security token and user info
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            setSuccess("✅ Login Successful!");
            setTimeout(() => {
                navigate('/'); // Go back to Home Page
                window.location.reload(); // Refresh to update the Navbar
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || "Invalid email or password");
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
            <h2 style={{ color: '#EAE0CF', marginBottom: '20px', textAlign: 'center' }}>Login</h2>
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
                <input name="email" type="email" placeholder="Email" onChange={handleChange} required />
                <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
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
                    Login
                </button>
            </form>
        </div>
    );
};

export default LoginPage;