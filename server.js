const express = require('express');
const path = require('path');
const fs = require('fs'); // --- NEW --- Import the File System module
const app = express();
const PORT = 3000;

// --- NEW --- Define the path to our JSON database file
const BOOKINGS_FILE = path.join(__dirname, 'bookings.json');

// --- NEW --- Function to read bookings from the file
const readBookingsFromFile = () => {
    try {
        const data = fs.readFileSync(BOOKINGS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist or is empty, start with an empty array
        return [];
    }
};

// --- NEW --- Function to write bookings to the file
const writeBookingsToFile = (bookings) => {
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
};

// Load initial bookings from the file into memory
let bookings = readBookingsFromFile();
console.log(`Loaded ${bookings.length} bookings from file.`);

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Route to serve the admin page
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// --- API Endpoints (Now with file writing) ---

// Create a booking
app.post('/api/book', (req, res) => {
    const newBooking = req.body;
    if (!newBooking.name || !newBooking.service || !newBooking.date || !newBooking.time) {
        return res.status(400).json({ message: 'Please fill out all fields.' });
    }
    newBooking.id = Date.now().toString();
    newBooking.status = 'Booked';
    
    bookings.push(newBooking);
    writeBookingsToFile(bookings); // --- NEW --- Save to file
    
    console.log('New booking saved:', newBooking);
    res.status(201).json({ message: 'Booking successful!', booking: newBooking });
});

// Get all bookings
app.get('/api/bookings', (req, res) => {
    const sortedBookings = bookings.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json(sortedBookings);
});

// Update a booking
app.put('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    const updatedData = req.body;
    const bookingIndex = bookings.findIndex(b => b.id === id);

    if (bookingIndex === -1) {
        return res.status(404).json({ message: 'Booking not found.' });
    }

    bookings[bookingIndex] = { ...bookings[bookingIndex], ...updatedData };
    writeBookingsToFile(bookings); // --- NEW --- Save to file

    console.log(`Booking with id ${id} updated.`);
    res.status(200).json({ message: 'Booking updated successfully.', booking: bookings[bookingIndex] });
});

// Delete a booking
app.delete('/api/bookings/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = bookings.length;
    bookings = bookings.filter(booking => booking.id !== id);

    if (bookings.length < initialLength) {
        writeBookingsToFile(bookings); // --- NEW --- Save to file
        console.log(`Booking with id ${id} deleted.`);
        res.status(200).json({ message: 'Booking deleted successfully.' });
    } else {
        res.status(404).json({ message: 'Booking not found.' });
    }
});

// Automatic Cleanup Function
const cleanupOldBookings = () => {
    const now = new Date();
    const twelveHoursInMs = 12 * 60 * 60 * 1000;
    const initialLength = bookings.length;

    const filteredBookings = bookings.filter(booking => {
        if (booking.status !== 'Completed') return true;
        const bookingDateTime = new Date(`${booking.date} ${booking.time.replace(' AM', ':00').replace(' PM', ':00 PM')}`);
        const timeSinceBooking = now - bookingDateTime;
        return timeSinceBooking < twelveHoursInMs;
    });

    if (filteredBookings.length < initialLength) {
        bookings = filteredBookings;
        writeBookingsToFile(bookings); // --- NEW --- Save to file after cleanup
        console.log(`Cleanup complete. Removed ${initialLength - bookings.length} old bookings.`);
    }
};

setInterval(cleanupOldBookings, 60 * 60 * 1000);
console.log('Automatic booking cleanup service started.');

// Start the server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});