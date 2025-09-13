document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('booking-form');
    const confirmationMessage = document.getElementById('confirmation-message');
    const dateInput = document.getElementById('date');

    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);

    form.addEventListener('submit', async (event) => {
        event.preventDefault(); 

        confirmationMessage.textContent = '';
        confirmationMessage.className = 'message';

        const formData = new FormData(form);
        const bookingData = Object.fromEntries(formData.entries());

        try {
            const response = await fetch('/api/book', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingData),
            });

            const result = await response.json();

            if (response.ok) {
                confirmationMessage.textContent = `Success! You are booked for a ${result.booking.service} on ${result.booking.date} at ${result.booking.time}.`;
                confirmationMessage.classList.add('success');
                form.reset();
                dateInput.setAttribute('min', today);
            } else {
                throw new Error(result.message || 'An error occurred.');
            }
        } catch (error) {
            confirmationMessage.textContent = error.message;
            confirmationMessage.classList.add('error');
        }
    });
});