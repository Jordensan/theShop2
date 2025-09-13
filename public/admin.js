document.addEventListener('DOMContentLoaded', () => {
    const bookingList = document.getElementById('booking-list');
    const refreshBtn = document.getElementById('refresh-btn');
    const modal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const cancelBtn = document.getElementById('cancel-btn');

    const fetchAndRenderBookings = async () => {
        try {
            const response = await fetch('/api/bookings');
            if (!response.ok) throw new Error('Failed to fetch bookings.');
            const bookings = await response.json();
            
            bookingList.innerHTML = ''; 

            if (bookings.length === 0) {
                bookingList.innerHTML = '<p class="no-bookings-text">There are no upcoming bookings.</p>';
                return;
            }

            bookings.forEach(booking => {
                const item = document.createElement('div');
                item.className = `booking-item ${booking.status === 'Completed' ? 'completed' : ''}`;
                item.dataset.booking = JSON.stringify(booking); // Store booking data on the element

                item.innerHTML = `
                    <div class="details">
                        <span class="label">Date & Time</span>
                        <p>${booking.date} at ${booking.time}</p>
                    </div>
                    <div class="details">
                        <span class="label">Client</span>
                        <p>${booking.name}</p>
                    </div>
                    <div class="details">
                        <span class="label">Service</span>
                        <p>${booking.service}</p>
                    </div>
                    <div class="actions">
                        ${booking.status !== 'Completed' ? '<button class="btn complete-btn" title="Mark as Complete"><i class="fas fa-check"></i></button>' : ''}
                        <button class="btn edit-btn" title="Edit"><i class="fas fa-pencil-alt"></i></button>
                        <button class="btn delete-btn" title="Delete"><i class="fas fa-trash-alt"></i></button>
                    </div>
                `;
                bookingList.appendChild(item);
            });
        } catch (error) {
            bookingList.innerHTML = `<p class="no-bookings-text" style="color: red;">${error.message}</p>`;
        }
    };

    const openEditModal = (booking) => {
        document.getElementById('edit-id').value = booking.id;
        document.getElementById('edit-name').value = booking.name;
        document.getElementById('edit-service').value = booking.service;
        document.getElementById('edit-date').value = booking.date;
        document.getElementById('edit-time').value = booking.time;
        modal.style.display = 'flex';
    };

    const closeEditModal = () => {
        modal.style.display = 'none';
        editForm.reset();
    };

    bookingList.addEventListener('click', async (event) => {
        const button = event.target.closest('button');
        if (!button) return;

        const bookingItem = button.closest('.booking-item');
        const booking = JSON.parse(bookingItem.dataset.booking);

        if (button.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this booking?')) {
                await updateBooking(booking.id, null, 'DELETE');
            }
        } else if (button.classList.contains('edit-btn')) {
            openEditModal(booking);
        } else if (button.classList.contains('complete-btn')) {
            await updateBooking(booking.id, { status: 'Completed' }, 'PUT');
        }
    });

    editForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const id = document.getElementById('edit-id').value;
        const updatedData = {
            name: document.getElementById('edit-name').value,
            service: document.getElementById('edit-service').value,
            date: document.getElementById('edit-date').value,
            time: document.getElementById('edit-time').value,
        };
        await updateBooking(id, updatedData, 'PUT');

    });

    const updateBooking = async (id, data, method) => {
        try {
            const url = `/api/bookings/${id}`;
            const options = {
                method: method,
                headers: method !== 'DELETE' ? { 'Content-Type': 'application/json' } : {},
                body: data ? JSON.stringify(data) : null,
            };

            const response = await fetch(url, options);
            if (!response.ok) {
                const errorResult = await response.json();
                throw new Error(errorResult.message || `Failed to ${method.toLowerCase()} booking.`);
            }
            
            closeEditModal();
            fetchAndRenderBookings(); // Refresh the list
        } catch (error) {
            alert(error.message);
        }
    };
    
    cancelBtn.addEventListener('click', closeEditModal);
    refreshBtn.addEventListener('click', fetchAndRenderBookings);
    fetchAndRenderBookings();
});