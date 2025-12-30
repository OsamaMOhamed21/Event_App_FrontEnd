import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService, eventService, bookingService } from '../api/services';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [events, setEvents] = useState([]);
    const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', imageUrl: '' });
    const [imagePreview, setImagePreview] = useState(null);
    const [imageSource, setImageSource] = useState(null); // 'file' or 'url' or null
    const [editingEvent, setEditingEvent] = useState(null); // Event being edited
    const [editImagePreview, setEditImagePreview] = useState(null);
    const [editImageSource, setEditImageSource] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('events'); // 'events', 'users', 'bookings'
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteType, setDeleteType] = useState(null); // 'event', 'user', or 'booking'
    const [deleteId, setDeleteId] = useState(null);
    const [deleteName, setDeleteName] = useState('');

    // Check if user is admin
    useEffect(() => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) {
                setError('Please log in to access the admin panel.');
                setTimeout(() => navigate('/'), 2000);
                return;
            }
            
            const user = JSON.parse(userStr);
            if (!user || user.email !== '123@admin.com') {
                setError('Access denied. Admin only. Redirecting...');
                setTimeout(() => navigate('/'), 2000);
            } else {
                fetchAllData();
            }
        } catch (err) {
            setError('Error checking admin access. Please try logging in again.');
            console.error('Admin check error:', err);
        }
    }, [navigate]);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            setError('');
            const [usersData, bookingsData, eventsData] = await Promise.all([
                adminService.getAllUsers(),
                adminService.getAllBookings(),
                eventService.getAllEvents()
            ]);
            setUsers(usersData || []);
            setAllBookings(bookingsData || []);
            setEvents(eventsData || []);
        } catch (err) {
            console.error('Error fetching admin data:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to load admin data. Please check if the backend server is running.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const compressImage = (file, maxWidth = 1200, quality = 0.8) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    // Resize if too large
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob(
                        (blob) => {
                            if (blob) {
                                const compressedReader = new FileReader();
                                compressedReader.onloadend = () => {
                                    resolve(compressedReader.result);
                                };
                                compressedReader.onerror = reject;
                                compressedReader.readAsDataURL(blob);
                            } else {
                                reject(new Error('Failed to compress image'));
                            }
                        },
                        'image/jpeg',
                        quality
                    );
                };
                img.onerror = reject;
                img.src = e.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check if user already has a URL set
            if (imageSource === 'url' && newEvent.imageUrl && !newEvent.imageUrl.startsWith('data:')) {
                setError('Please remove the image URL first before uploading a file, or use only one method.');
                setTimeout(() => setError(''), 5000);
                e.target.value = ''; // Clear the file input
                return;
            }

            // Check if file is an image
            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image file.');
                setTimeout(() => setError(''), 5000);
                return;
            }
            
            // Check file size (max 10MB before compression)
            if (file.size > 10 * 1024 * 1024) {
                setError('Image size must be less than 10MB.');
                setTimeout(() => setError(''), 5000);
                return;
            }

            try {
                setError('');
                // Compress the image before converting to base64
                const compressedBase64 = await compressImage(file);
                setNewEvent({ ...newEvent, imageUrl: compressedBase64 });
                setImagePreview(compressedBase64);
                setImageSource('file');
            } catch (err) {
                console.error('Error processing image:', err);
                setError('Failed to process image. Please try a different image.');
                setTimeout(() => setError(''), 5000);
            }
        }
    };

    const handleRemoveImage = () => {
        setNewEvent({ ...newEvent, imageUrl: '' });
        setImagePreview(null);
        setImageSource(null);
        // Clear file input if it exists
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setSuccess('');
            console.log('Creating event with data:', newEvent); // Debug log
            const addedEvent = await eventService.addEvent(newEvent);
            console.log('Event created, response:', addedEvent); // Debug log
            setEvents([...events, addedEvent]);
            setNewEvent({ title: '', description: '', date: '', imageUrl: '' });
            setImagePreview(null);
            setImageSource(null);
            // Clear file input
            const fileInput = document.querySelector('input[type="file"]');
            if (fileInput) {
                fileInput.value = '';
            }
            setSuccess('Event created successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Error creating event:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to create event. Please try again.';
            setError(errorMessage);
            setTimeout(() => setError(''), 5000);
        }
    };

    const getUserName = (userId) => {
        const user = users.find(u => u.id == userId);
        return user ? `${user.firstName} ${user.lastName} (${user.email})` : `User ID: ${userId}`;
    };

    const getEventTitle = (eventId) => {
        const event = events.find(e => e._id == eventId);
        return event ? event.title : `Event ID: ${eventId}`;
    };

    const startEditingEvent = (event) => {
        setEditingEvent({ ...event });
        setEditImagePreview(event.imageUrl || null);
        setEditImageSource(event.imageUrl ? (event.imageUrl.startsWith('data:') ? 'file' : 'url') : null);
    };

    const cancelEdit = () => {
        setEditingEvent(null);
        setEditImagePreview(null);
        setEditImageSource(null);
        // Clear file inputs
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => input.value = '');
    };

    const handleEditImageUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check if user already has a URL set
            if (editImageSource === 'url' && editingEvent.imageUrl && !editingEvent.imageUrl.startsWith('data:')) {
                setError('Please remove the image URL first before uploading a file, or use only one method.');
                setTimeout(() => setError(''), 5000);
                e.target.value = '';
                return;
            }

            if (!file.type.startsWith('image/')) {
                setError('Please select a valid image file.');
                setTimeout(() => setError(''), 5000);
                return;
            }
            
            if (file.size > 10 * 1024 * 1024) {
                setError('Image size must be less than 10MB.');
                setTimeout(() => setError(''), 5000);
                return;
            }

            try {
                setError('');
                const compressedBase64 = await compressImage(file);
                setEditingEvent({ ...editingEvent, imageUrl: compressedBase64 });
                setEditImagePreview(compressedBase64);
                setEditImageSource('file');
            } catch (err) {
                console.error('Error processing image:', err);
                setError('Failed to process image. Please try a different image.');
                setTimeout(() => setError(''), 5000);
            }
        }
    };

    const handleRemoveEditImage = () => {
        setEditingEvent({ ...editingEvent, imageUrl: '' });
        setEditImagePreview(null);
        setEditImageSource(null);
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            if (input.closest('.edit-form-container')) {
                input.value = '';
            }
        });
    };

    const handleUpdateEvent = async (e) => {
        e.preventDefault();
        try {
            setError('');
            setSuccess('');
            const updatedEvent = await eventService.updateEvent(editingEvent._id, editingEvent);
            setEvents(events.map(e => e._id == editingEvent._id ? updatedEvent : e));
            cancelEdit();
            setSuccess('Event updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Error updating event:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to update event. Please try again.';
            setError(errorMessage);
            setTimeout(() => setError(''), 5000);
        }
    };

    const initiateDeleteEvent = (eventId, eventTitle) => {
        setDeleteType('event');
        setDeleteId(eventId);
        setDeleteName(eventTitle);
        setShowDeleteConfirm(true);
    };

    const initiateDeleteUser = (userId, userName) => {
        setDeleteType('user');
        setDeleteId(userId);
        setDeleteName(userName);
        setShowDeleteConfirm(true);
    };

    const initiateDeleteBooking = (bookingId, bookingInfo) => {
        setDeleteType('booking');
        setDeleteId(bookingId);
        setDeleteName(bookingInfo);
        setShowDeleteConfirm(true);
    };

    const confirmDelete = async () => {
        try {
            setError('');
            setShowDeleteConfirm(false);

            if (deleteType === 'event') {
                await eventService.deleteEvent(deleteId);
                setEvents(events.filter(e => e._id != deleteId));
                const bookingsData = await adminService.getAllBookings();
                setAllBookings(bookingsData || []);
                setSuccess(`Event "${deleteName}" deleted successfully!`);
            } else if (deleteType === 'user') {
                await adminService.deleteUser(deleteId);
                setUsers(users.filter(u => u.id != deleteId));
                const bookingsData = await adminService.getAllBookings();
                setAllBookings(bookingsData || []);
                setSuccess(`User "${deleteName}" deleted successfully!`);
            } else if (deleteType === 'booking') {
                await bookingService.cancelBooking(deleteId);
                setAllBookings(allBookings.filter(b => b.id != deleteId));
                setSuccess(`Booking deleted successfully!`);
            }

            setTimeout(() => setSuccess(''), 3000);
            setDeleteType(null);
            setDeleteId(null);
            setDeleteName('');
        } catch (err) {
            console.error('Error deleting:', err);
            const errorMessage = err.response?.data?.message || err.message || `Failed to delete ${deleteType}. Please try again.`;
            setError(errorMessage);
            setTimeout(() => setError(''), 5000);
            setDeleteType(null);
            setDeleteId(null);
            setDeleteName('');
        }
    };

    const cancelDelete = () => {
        setShowDeleteConfirm(false);
        setDeleteType(null);
        setDeleteId(null);
        setDeleteName('');
    };

    if (loading) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <h2>Loading Admin Panel...</h2>
            </div>
        );
    }

    return (
        <div style={{ padding: '40px', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2.5rem', color: '#213448', margin: 0 }}>🔐 Admin Panel</h1>
                <button 
                    onClick={fetchAllData}
                    disabled={loading}
                    style={{
                        background: '#547792',
                        color: '#EAE0CF',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '8px',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1
                    }}
                >
                    {loading ? 'Loading...' : '🔄 Refresh Data'}
                </button>
            </div>
            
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
                    <span>✅ {success}</span>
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

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '2px solid #547792' }}>
                <button
                    onClick={() => setActiveTab('events')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'events' ? '#547792' : 'transparent',
                        color: '#EAE0CF',
                        border: 'none',
                        cursor: 'pointer',
                        borderBottom: activeTab === 'events' ? '3px solid #547792' : '3px solid transparent'
                    }}
                >
                    📅 Manage Events
                </button>
                <button
                    onClick={() => setActiveTab('users')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'users' ? '#547792' : 'transparent',
                        color: '#EAE0CF',
                        border: 'none',
                        cursor: 'pointer',
                        borderBottom: activeTab === 'users' ? '3px solid #547792' : '3px solid transparent'
                    }}
                >
                    👥 All Users
                </button>
                <button
                    onClick={() => setActiveTab('bookings')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'bookings' ? '#547792' : 'transparent',
                        color: '#EAE0CF',
                        border: 'none',
                        cursor: 'pointer',
                        borderBottom: activeTab === 'bookings' ? '3px solid #547792' : '3px solid transparent'
                    }}
                >
                    🎟 All Bookings
                </button>
            </div>

            {/* Events Tab */}
            {activeTab === 'events' && (
                <div>
                    <h2 style={{ marginBottom: '20px' }}>Create New Event</h2>
                    <form onSubmit={handleCreateEvent} style={{ 
                        background: '#213448', 
                        padding: '25px', 
                        borderRadius: '12px', 
                        marginBottom: '40px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '15px',
                        maxWidth: '500px'
                    }}>
                        <input
                            placeholder="Event Title"
                            required
                            value={newEvent.title}
                            onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                            style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                        />
                        <input
                            placeholder="Description"
                            required
                            value={newEvent.description}
                            onChange={e => setNewEvent({...newEvent, description: e.target.value})}
                            style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                        />
                        <input
                            type="date"
                            required
                            value={newEvent.date}
                            onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                            style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                        />
                        {/* Image Upload Section */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <label style={{ color: '#94a3b8', fontSize: '14px' }}>
                                Event Image (optional)
                            </label>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    style={{ 
                                        padding: '8px', 
                                        borderRadius: '8px', 
                                        background: '#213448', 
                            color: '#EAE0CF',
                            border: '2px solid #547792',
                                        flex: 1
                                    }}
                                />
                                {newEvent.imageUrl && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        style={{
                                            padding: '8px 15px',
                                            background: '#ef4444',
                                            color: '#EAE0CF',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontSize: '12px'
                                        }}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                            {/* Image Preview */}
                            {imagePreview && (
                                <div style={{
                                    marginTop: '10px',
                                    borderRadius: '8px',
                                    overflow: 'hidden',
                                    border: '2px solid #547792'
                                }}>
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview" 
                                        style={{
                                            width: '100%',
                                            maxHeight: '200px',
                                            objectFit: 'cover',
                                            display: 'block'
                                        }}
                                    />
                                </div>
                            )}
                            {/* Or use URL */}
                            <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #547792' }}>
                                <label style={{ color: '#94a3b8', fontSize: '14px', display: 'block', marginBottom: '5px' }}>
                                    Or enter Image URL
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://example.com/image.jpg"
                                    value={newEvent.imageUrl && !newEvent.imageUrl.startsWith('data:') ? newEvent.imageUrl : ''}
                                    onChange={e => {
                                        const url = e.target.value;
                                        
                                        // Check if user already has a file uploaded
                                        if (imageSource === 'file' && newEvent.imageUrl && newEvent.imageUrl.startsWith('data:')) {
                                            setError('Please remove the uploaded file first before entering a URL, or use only one method.');
                                            setTimeout(() => setError(''), 5000);
                                            return;
                                        }
                                        
                                        setNewEvent({...newEvent, imageUrl: url});
                                        if (url) {
                                            setImagePreview(url);
                                            setImageSource('url');
                                        } else {
                                            setImagePreview(null);
                                            setImageSource(null);
                                        }
                                    }}
                                    style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: 'white', border: '1px solid #547792', width: '100%' }}
                                />
                            </div>
                        </div>
                        <button type="submit" style={{ 
                            background: '#547792', 
                            color: '#EAE0CF', 
                            padding: '12px', 
                            borderRadius: '8px',
                            border: 'none',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                        }}>
                            Create Event 🚀
                        </button>
                    </form>

                    <h2 style={{ marginBottom: '20px' }}>All Events ({events.length})</h2>
                    {events.length === 0 ? (
                        <div style={{ 
                            padding: '40px', 
                            textAlign: 'center', 
                            background: '#213448', 
                            borderRadius: '12px',
                            color: '#94a3b8'
                        }}>
                            No events found. Create your first event above!
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                            {events.map((event) => (
                                <div key={event._id} style={{
                                    background: '#213448',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    border: '2px solid #547792',
                                    position: 'relative'
                                }}>
                                    {event.imageUrl && (
                                        <div style={{
                                            height: '150px',
                                            borderRadius: '8px',
                                            marginBottom: '15px',
                                            background: `url(${event.imageUrl})`,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            backgroundRepeat: 'no-repeat'
                                        }}></div>
                                    )}
                                    <h3 style={{ marginBottom: '10px', color: '#EAE0CF' }}>{event.title}</h3>
                                    <p style={{ color: '#94B4C1', marginBottom: '10px' }}>{event.description}</p>
                                    <p style={{ color: '#60a5fa', fontWeight: 'bold', marginBottom: '15px' }}>📅 {event.date}</p>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button
                                            onClick={() => startEditingEvent(event)}
                                            style={{
                                                background: '#547792',
                                                color: '#EAE0CF',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                flex: 1
                                            }}
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => initiateDeleteEvent(event._id, event.title)}
                                            style={{
                                                background: '#ef4444',
                                                color: '#EAE0CF',
                                                border: 'none',
                                                padding: '8px 16px',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                flex: 1
                                            }}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div>
                    <h2 style={{ marginBottom: '20px' }}>All Users ({users.length})</h2>
                    <div style={{ 
                        background: '#213448', 
                        borderRadius: '12px', 
                        overflow: 'hidden',
                            border: '2px solid #547792'
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#213448', borderBottom: '2px solid #547792' }}>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>ID</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Name</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Email</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Username</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                                            No users found
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user.id} style={{ borderBottom: '1px solid #547792' }}>
                                            <td style={{ padding: '15px', color: '#94a3b8' }}>{user.id}</td>
                                            <td style={{ padding: '15px', color: '#EAE0CF' }}>{user.firstName} {user.lastName}</td>
                                            <td style={{ padding: '15px', color: '#94a3b8' }}>{user.email}</td>
                                            <td style={{ padding: '15px', color: '#94a3b8' }}>{user.username}</td>
                                            <td style={{ padding: '15px' }}>
                                                <button
                                                    onClick={() => initiateDeleteUser(user.id, `${user.firstName} ${user.lastName}`)}
                                                    style={{
                                                        background: '#ef4444',
                                                        color: '#EAE0CF',
                                                        border: 'none',
                                                        padding: '6px 12px',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                        fontSize: '12px'
                                                    }}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
                <div>
                    <h2 style={{ marginBottom: '20px' }}>All Bookings ({allBookings.length})</h2>
                    <div style={{ 
                        background: '#213448', 
                        borderRadius: '12px', 
                        overflow: 'hidden',
                            border: '2px solid #547792'
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#213448', borderBottom: '2px solid #547792' }}>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Booking ID</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>User</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Event</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Booked At</th>
                                    <th style={{ padding: '15px', textAlign: 'left', color: '#60a5fa' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allBookings.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                                            No bookings yet
                                        </td>
                                    </tr>
                                ) : (
                                    allBookings.map((booking) => {
                                        const userName = getUserName(booking.userId);
                                        const eventName = booking.eventTitle || getEventTitle(booking.eventId);
                                        const bookingInfo = `${userName} - ${eventName}`;
                                        return (
                                            <tr key={booking.id} style={{ borderBottom: '1px solid #547792' }}>
                                                <td style={{ padding: '15px', color: '#94a3b8' }}>{booking.id}</td>
                                                <td style={{ padding: '15px', color: '#EAE0CF' }}>{userName}</td>
                                                <td style={{ padding: '15px', color: '#EAE0CF' }}>{eventName}</td>
                                                <td style={{ padding: '15px', color: '#94a3b8' }}>
                                                    {new Date(booking.bookedAt).toLocaleString()}
                                                </td>
                                                <td style={{ padding: '15px' }}>
                                                    <button
                                                        onClick={() => initiateDeleteBooking(booking.id, bookingInfo)}
                                                        style={{
                                                            background: '#ef4444',
                                                            color: '#EAE0CF',
                                                            border: 'none',
                                                            padding: '6px 12px',
                                                            borderRadius: '6px',
                                                            cursor: 'pointer',
                                                            fontSize: '12px'
                                                        }}
                                                    >
                                                        🗑️ Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Edit Event Modal */}
            {editingEvent && (
                <div className="modal-backdrop" onClick={cancelEdit}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <button className="modal-close" onClick={cancelEdit}>×</button>
                        <h2 style={{ color: '#213448', marginBottom: '20px' }}>Edit Event</h2>
                        <form onSubmit={handleUpdateEvent} className="edit-form-container" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <input
                                placeholder="Event Title"
                                required
                                value={editingEvent.title}
                                onChange={e => setEditingEvent({...editingEvent, title: e.target.value})}
                                style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                            />
                            <input
                                placeholder="Description"
                                required
                                value={editingEvent.description}
                                onChange={e => setEditingEvent({...editingEvent, description: e.target.value})}
                                style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                            />
                            <input
                                type="date"
                                required
                                value={editingEvent.date}
                                onChange={e => setEditingEvent({...editingEvent, date: e.target.value})}
                                style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: '#EAE0CF', border: '2px solid #547792' }}
                            />
                            
                            {/* Image Upload Section */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                <label style={{ color: '#94a3b8', fontSize: '14px' }}>
                                    Event Image (optional)
                                </label>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleEditImageUpload}
                                        style={{ 
                                            padding: '8px', 
                                            borderRadius: '8px', 
                                            background: '#213448', 
                            color: '#EAE0CF',
                            border: '2px solid #547792',
                                            flex: 1
                                        }}
                                    />
                                    {editingEvent.imageUrl && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveEditImage}
                                            style={{
                                                padding: '8px 15px',
                                                background: '#ef4444',
                                                color: '#EAE0CF',
                                                border: 'none',
                                                borderRadius: '8px',
                                                cursor: 'pointer',
                                                fontSize: '12px'
                                            }}
                                        >
                                            Remove
                                        </button>
                                    )}
                                </div>
                                {/* Image Preview */}
                                {editImagePreview && (
                                    <div style={{
                                        marginTop: '10px',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        border: '2px solid #547792'
                                    }}>
                                        <img 
                                            src={editImagePreview} 
                                            alt="Preview" 
                                            style={{
                                                width: '100%',
                                                maxHeight: '200px',
                                                objectFit: 'cover',
                                                display: 'block'
                                            }}
                                        />
                                    </div>
                                )}
                                {/* Or use URL */}
                                <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #547792' }}>
                                    <label style={{ color: '#94a3b8', fontSize: '14px', display: 'block', marginBottom: '5px' }}>
                                        Or enter Image URL
                                    </label>
                                    <input
                                        type="url"
                                        placeholder="https://example.com/image.jpg"
                                        value={editingEvent.imageUrl && !editingEvent.imageUrl.startsWith('data:') ? editingEvent.imageUrl : ''}
                                        onChange={e => {
                                            const url = e.target.value;
                                            
                                            if (editImageSource === 'file' && editingEvent.imageUrl && editingEvent.imageUrl.startsWith('data:')) {
                                                setError('Please remove the uploaded file first before entering a URL, or use only one method.');
                                                setTimeout(() => setError(''), 5000);
                                                return;
                                            }
                                            
                                            setEditingEvent({...editingEvent, imageUrl: url});
                                            if (url) {
                                                setEditImagePreview(url);
                                                setEditImageSource('url');
                                            } else {
                                                setEditImagePreview(null);
                                                setEditImageSource(null);
                                            }
                                        }}
                                        style={{ padding: '12px', borderRadius: '8px', background: '#213448', color: 'white', border: '1px solid #547792', width: '100%' }}
                                    />
                                </div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button 
                                    type="button"
                                    onClick={cancelEdit}
                                    style={{ 
                                        background: '#547792', 
                                        color: '#EAE0CF', 
                                        padding: '12px', 
                                        borderRadius: '8px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        flex: 1
                                    }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    style={{ 
                                        background: '#547792', 
                                        color: '#EAE0CF', 
                                        padding: '12px', 
                                        borderRadius: '8px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        flex: 1
                                    }}
                                >
                                    Update Event ✨
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="modal-backdrop" onClick={cancelDelete}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ borderColor: '#d32f2f', boxShadow: '0 0 30px rgba(211, 47, 47, 0.3)' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>⚠️</div>
                        <h2 style={{ color: '#d32f2f' }}>Are you sure?</h2>
                        <p style={{ color: '#547792', marginBottom: '10px' }}>
                            {deleteType === 'event' 
                                ? `Delete the event "${deleteName}"?` 
                                : deleteType === 'user'
                                ? `Delete the user "${deleteName}"?`
                                : `Delete the booking "${deleteName}"?`}
                        </p>
                        <p style={{ color: '#547792', fontSize: '14px' }}>
                            {deleteType === 'event'
                                ? 'This will also delete all related bookings. This action cannot be undone.'
                                : deleteType === 'user'
                                ? 'This will also delete all their bookings. This action cannot be undone.'
                                : 'This action cannot be undone.'}
                        </p>
                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
                            <button 
                                onClick={cancelDelete} 
                                style={{ 
                                    background: '#547792', 
                                    color: '#EAE0CF', 
                                    padding: '10px 20px', 
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={confirmDelete} 
                                style={{ 
                                    background: '#d32f2f', 
                                    color: '#EAE0CF', 
                                    padding: '10px 20px', 
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer'
                                }}
                            >
                                Yes, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPanel;

