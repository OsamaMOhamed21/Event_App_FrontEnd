import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useState } from 'react';
import HomePage from './pages/HomePage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import AdminPanel from './pages/AdminPanel';

function App() {
    const user = JSON.parse(localStorage.getItem('user'));
    const [showUserMenu, setShowUserMenu] = useState(false);
    
    // Check if current user is admin
    const isAdmin = user && user.email === '123@admin.com';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/'; // Force refresh to home
    };

    return (
        <Router>
            <nav style={{ 
                padding: '15px 40px', 
                marginBottom: '0',
                display: 'flex', 
                alignItems: 'center',
                justifyContent: 'space-between',
                maxWidth: '100%',
                position: 'relative'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                    <Link to="/" style={{ 
                        fontWeight: 'bold', 
                        fontSize: '1.5rem', 
                        textDecoration: 'none',
                        color: '#EAE0CF'
                    }}>
                        Events App
                    </Link>

                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        <Link to="/" style={{ 
                            padding: '8px 16px',
                            borderRadius: '6px',
                            transition: 'all 0.3s',
                            color: '#EAE0CF',
                            textDecoration: 'none',
                            fontWeight: '500'
                        }}>
                            Home
                        </Link>

                        {/* Admin Panel Link - Only visible to admin */}
                        {user && isAdmin && (
                            <Link to="/admin" style={{ 
                                color: '#EAE0CF', 
                                fontWeight: '600',
                                padding: '8px 16px',
                                borderRadius: '6px',
                                border: '2px solid #547792',
                                transition: 'all 0.3s',
                                textDecoration: 'none',
                                background: 'rgba(84, 119, 146, 0.2)'
                            }}>
                                🔐 Admin Panel
                            </Link>
                        )}
                    </div>
                </div>

                <div style={{ position: 'relative' }}>
                    {user ? (
                        <>
                            {/* Hamburger Menu Button */}
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                style={{
                                    background: 'transparent',
                                    border: '2px solid #547792',
                                    borderRadius: '8px',
                                    padding: '8px 12px',
                                    cursor: 'pointer',
                                    color: '#EAE0CF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    transition: 'all 0.3s'
                                }}
                            >
                                <span style={{ fontSize: '1.2rem' }}>☰</span>
                                <span style={{ fontWeight: '600' }}>{user.firstName}</span>
                            </button>

                            {/* Dropdown Menu */}
                            {showUserMenu && (
                                <>
                                    <div 
                                        style={{
                                            position: 'fixed',
                                            top: 0,
                                            left: 0,
                                            right: 0,
                                            bottom: 0,
                                            zIndex: 998
                                        }}
                                        onClick={() => setShowUserMenu(false)}
                                    />
                                    <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        right: 0,
                                        marginTop: '10px',
                                        background: '#213448',
                                        border: '2px solid #547792',
                                        borderRadius: '12px',
                                        padding: '10px 0',
                                        minWidth: '200px',
                                        boxShadow: '0 10px 30px rgba(33, 52, 72, 0.4)',
                                        zIndex: 999,
                                        overflow: 'hidden'
                                    }}>
                                        <Link 
                                            to="/profile" 
                                            onClick={() => setShowUserMenu(false)}
                                            style={{ 
                                                display: 'block',
                                                padding: '12px 20px',
                                                color: '#EAE0CF',
                                                textDecoration: 'none',
                                                transition: 'all 0.3s',
                                                fontWeight: '500'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = '#EAE0CF';
                                                e.currentTarget.style.color = '#213448';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = 'transparent';
                                                e.currentTarget.style.color = '#EAE0CF';
                                            }}
                                        >
                                            👤 Profile
                                        </Link>
                                        <button 
                                            onClick={() => {
                                                setShowUserMenu(false);
                                                handleLogout();
                                            }}
                                            style={{ 
                                                width: '100%',
                                                textAlign: 'left',
                                                padding: '12px 20px',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#d32f2f',
                                                cursor: 'pointer',
                                                fontWeight: '600',
                                                transition: 'all 0.3s',
                                                boxSizing: 'border-box'
                                            }}
                                            onMouseEnter={(e) => e.target.style.background = 'rgba(211, 47, 47, 0.2)'}
                                            onMouseLeave={(e) => e.target.style.background = 'transparent'}
                                        >
                                            🚪 Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </>
                    ) : (
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                            <Link to="/login" style={{ 
                                padding: '8px 16px',
                                borderRadius: '6px',
                                transition: 'all 0.3s',
                                color: '#EAE0CF',
                                textDecoration: 'none',
                                fontWeight: '500'
                            }}>
                                Login
                            </Link>
                            <Link to="/signup" style={{ 
                                padding: '8px 16px',
                                borderRadius: '6px',
                                background: '#547792',
                                color: '#EAE0CF',
                                fontWeight: '600',
                                transition: 'all 0.3s',
                                textDecoration: 'none'
                            }}>
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </nav>

            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPanel />} />
            </Routes>
        </Router>
    );
}

export default App;