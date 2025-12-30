import React, { useEffect, useState } from 'react';
import { eventService, bookingService } from '../api/services';

const HomePage = () => {
    const [events, setEvents] = useState([]);
    const [filteredEvents, setFilteredEvents] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    // --- MODAL STATES ---
    const [showSuccessModal, setShowSuccessModal] = useState(false); // For booking success
    const [error, setError] = useState(''); // For error messages

    const user = JSON.parse(localStorage.getItem('user'));

    useEffect(() => {
        const fetchEvents = async () => {
            const data = await eventService.getAllEvents();
            setEvents(data);
            setFilteredEvents(data);
        };
        fetchEvents();
    }, []);

    useEffect(() => {
        let result = events;
        if (searchTerm) result = result.filter(e => e.title.toLowerCase().includes(searchTerm.toLowerCase()));
        setFilteredEvents(result);
    }, [searchTerm, events]);

    const handleBook = async (eventId) => {
        if (!user) {
            setError("Please log in to book an event!");
            setTimeout(() => setError(''), 5000);
            return;
        }
        try {
            setError('');
            await bookingService.bookEvent({ userId: user.id, eventId });
            setShowSuccessModal(true);
        } catch (err) {
            console.error('Error booking event:', err);
            setError(err.response?.data?.message || 'Failed to book event. Please try again.');
            setTimeout(() => setError(''), 5000);
        }
    };

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto', minHeight: 'calc(100vh - 80px)' }}>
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

            <div style={{ marginBottom: '40px', textAlign: 'center' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '10px', color: '#213448' }}>Explore Events</h1>
                <p style={{ color: '#547792', fontSize: '1.1rem' }}>Find the coolest events happening around you.</p>

                <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <input 
                        type="text" 
                        placeholder="Search events..." 
                        value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                        style={{ width: '300px', maxWidth: '100%' }} 
                    />
                </div>
            </div>

            <div style={{ display: 'grid', gap: '25px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {filteredEvents.map((event) => (
                    <div key={event._id} className="event-card">
                        <div style={{ 
                            height: '150px', 
                            borderRadius: '12px', 
                            marginBottom: '15px',
                            background: event.imageUrl 
                                ? `url(${event.imageUrl})` 
                                : 'linear-gradient(45deg, #213448, #547792)',
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat'
                        }}></div>
                        <h3 style={{ color: '#EAE0CF' }}>{event.title}</h3>
                        <p style={{ color: '#94B4C1' }}>{event.description}</p>
                        <p style={{ marginTop: '10px', fontWeight: 'bold', color: '#547792' }}>📅 {event.date}</p>
                        <button 
                            onClick={() => handleBook(event._id)} 
                            style={{ 
                                marginTop: '15px', 
                                width: '100%', 
                                padding: '12px', 
                                background: user ? '#547792' : '#213448', 
                                color: '#EAE0CF', 
                                border: '2px solid #547792',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                transition: 'all 0.3s'
                            }}
                        >
                            {user ? "Book Ticket 🎟" : "Login to Book"}
                        </button>
                    </div>
                ))}
            </div>

            {/* --- COOL POPUP: SUCCESS BOOKING --- */}
            {showSuccessModal && (
                <div className="modal-backdrop" onClick={() => setShowSuccessModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div style={{ fontSize: '4rem', marginBottom: '10px' }}>✅</div>
                        <h2 style={{ color: '#EAE0CF' }}>Ticket Secured!</h2>
                        <p style={{ color: '#94a3b8' }}>You have successfully booked this event.</p>
                        <button onClick={() => setShowSuccessModal(false)} style={{ marginTop: '20px', background: '#22c55e', color: 'white', padding: '10px 30px' }}>
                            Awesome
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default HomePage;