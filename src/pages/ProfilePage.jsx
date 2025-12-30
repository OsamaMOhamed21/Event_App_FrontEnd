import React, { useEffect, useState } from 'react';
import { bookingService, authService } from '../api/services';

const ProfilePage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- EDIT MODE STATE ---
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ firstName: '', lastName: '', email: '' });

    // Custom Popups
    const [showConfirm, setShowConfirm] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Get user from LocalStorage
    const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));

    useEffect(() => {
        const fetchData = async () => {
            if (user) {
                setEditForm({ firstName: user.firstName, lastName: user.lastName, email: user.email });
                try {
                    const data = await bookingService.getMyBookings(user.id);
                    setBookings(data);
                } catch (err) { console.error("Failed"); }
                finally { setLoading(false); }
            }
        };
        fetchData();
    }, []);

    const handleSaveProfile = async () => {
        try {
            setError('');
            setSuccess('');
            const updatedUser = await authService.updateProfile(user.id, editForm);

            // Update LocalStorage and State so the page updates instantly
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsEditing(false);
            setSuccess("✅ Profile Updated Successfully!");
            setTimeout(() => {
                setSuccess('');
                window.location.reload(); // Refresh to update Navbar name
            }, 2000);
        } catch (err) {
            console.error('Error updating profile:', err);
            setError(err.response?.data?.message || "Failed to update profile. Please try again.");
            setTimeout(() => setError(''), 5000);
        }
    };

    const initiateCancel = (bookingId) => {
        setSelectedBookingId(bookingId);
        setShowConfirm(true);
    };

    const confirmCancel = async () => {
        await bookingService.cancelBooking(selectedBookingId);
        setBookings(bookings.filter(b => b.id !== selectedBookingId));
        setShowConfirm(false);
    };

    if (!user) return <div style={{ padding: '40px', textAlign: 'center' }}>Please Log in.</div>;
    if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;

    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
            {/* Error Message */}
            {error && (
                <div style={{
                    background: '#d32f2f',
                    color: '#EAE0CF',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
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
                            fontSize: '20px',
                            padding: '0 10px'
                        }}
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div style={{
                    background: '#2e7d32',
                    color: '#EAE0CF',
                    padding: '15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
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
                            fontSize: '20px',
                            padding: '0 10px'
                        }}
                    >
                        ×
                    </button>
                </div>
            )}

            {/* --- USER CARD (With Edit Mode) --- */}
            <div style={{
                background: 'linear-gradient(135deg, #213448, #547792)',
                padding: '30px',
                borderRadius: '20px',
                border: '2px solid #547792',
                boxShadow: '0 10px 30px rgba(33, 52, 72, 0.4)',
                marginBottom: '40px',
                textAlign: 'center',
                position: 'relative'
            }}>
                {/* GLOWING AVATAR */}
                <div style={{
                    width: '100px', height: '100px', background: '#547792', borderRadius: '50%',
                    margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '3rem', fontWeight: 'bold', boxShadow: '0 0 20px rgba(84, 119, 146, 0.5)',
                    color: '#EAE0CF', textShadow: '0 0 10px rgba(234, 224, 207, 0.5)'
                }}>
                    {user.firstName[0].toUpperCase()}
                </div>

                {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px', margin: '0 auto' }}>
                        <input value={editForm.firstName} onChange={e => setEditForm({...editForm, firstName: e.target.value})} placeholder="First Name" />
                        <input value={editForm.lastName} onChange={e => setEditForm({...editForm, lastName: e.target.value})} placeholder="Last Name" />
                        <input value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} placeholder="Email" />

                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                            <button onClick={handleSaveProfile} style={{ flex: 1, background: '#2e7d32', color: '#EAE0CF', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Save</button>
                            <button onClick={() => setIsEditing(false)} style={{ flex: 1, background: '#d32f2f', color: '#EAE0CF', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Cancel</button>
                        </div>
                    </div>
                ) : (
                    <>
                        <h1 style={{ margin: 0, color: '#EAE0CF' }}>{user.firstName} {user.lastName}</h1>
                        <p style={{ color: '#94B4C1' }}>{user.email}</p>

                        <button
                            onClick={() => setIsEditing(true)}
                            style={{
                                marginTop: '15px', background: 'transparent', border: '2px solid #547792',
                                color: '#547792', padding: '8px 20px', borderRadius: '20px', cursor: 'pointer',
                                fontWeight: '600',
                                transition: 'all 0.3s'
                            }}
                        >
                            ✏️ Edit Profile
                        </button>
                    </>
                )}
            </div>

            {/* --- MY TICKETS --- */}
            <h2 style={{ borderBottom: '2px solid #547792', paddingBottom: '10px', marginBottom: '20px', color: '#213448' }}>My Tickets 🎟</h2>
            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {bookings.map((booking) => (
                    <li key={booking.id} style={{ background: '#213448', padding: '20px', borderRadius: '12px', border: '2px solid #547792', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 style={{ margin: '0 0 5px 0', color: '#EAE0CF' }}>{booking.eventTitle}</h3>
                            <p style={{ margin: 0, color: '#94B4C1' }}>📅 {new Date(booking.bookedAt).toLocaleDateString()}</p>
                        </div>
                        <button onClick={() => initiateCancel(booking.id)} style={{ background: 'rgba(211, 47, 47, 0.1)', color: '#d32f2f', border: '2px solid #d32f2f', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                            Cancel
                        </button>
                    </li>
                ))}
            </ul>

            {/* --- DANGER CONFIRMATION MODAL --- */}
            {showConfirm && (
                <div className="modal-backdrop" onClick={() => setShowConfirm(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ borderColor: '#ef4444', boxShadow: '0 0 30px rgba(239, 68, 68, 0.2)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>⚠️</div>
                        <h2 style={{ color: '#ef4444' }}>Are you sure?</h2>
                        <p style={{ color: '#94a3b8' }}>This action cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
                            <button onClick={() => setShowConfirm(false)} style={{ background: '#334155', color: 'white', padding: '10px 20px', border: 'none' }}>Keep Ticket</button>
                            <button onClick={confirmCancel} style={{ background: '#ef4444', color: 'white', padding: '10px 20px', border: 'none' }}>Yes, Cancel it</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePage;