
const API = '/api/v1/theatre-bookings';

const $ = (id) => document.getElementById(id);

let currentBookings = [];

document.addEventListener('DOMContentLoaded', () => {
    ['seatsBooked', 'unitPrice'].forEach(id => {
        $(id).addEventListener('input', updatePreview);
    });

    $('bookingForm').addEventListener('submit', saveBooking);
    $('resetBtn').addEventListener('click', resetForm);
    $('showAllBtn').addEventListener('click', loadBookings);

    // Handle Edit and Cancel buttons using event delegation
    $('bookingRows').addEventListener('click', (event) => {
        const button = event.target.closest('button[data-action]');
        if (!button) return;

        const id = button.dataset.id;

        if (button.dataset.action === 'edit') {
            editBooking(id);
        } else if (button.dataset.action === 'delete') {
            deleteBooking(id);
        }
    });

    $('dateSearch').addEventListener('click', () =>
        runReport('/reports/date',
            { showDate: $('dateFilter').value },
            'Select a show date.')
    );

    $('movieSearch').addEventListener('click', () =>
        runReport('/reports/movie',
            { movieName: $('movieFilter').value.trim() },
            'Enter a movie name.')
    );

    $('customerSearch').addEventListener('click', () =>
        runReport('/reports/customer',
            { customerName: $('customerFilter').value.trim() },
            'Enter a customer name.')
    );

    updatePreview();
    loadBookings();
});

function updatePreview() {
    const seats = Number($('seatsBooked').value || 0);
    const price = Number($('unitPrice').value || 0);
    $('totalPreview').textContent = money(seats * price);
}

function money(value) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(Number(value || 0));
}

async function request(url, options = {}) {
    const response = await fetch(url, options);

    if (response.status === 204) {
        if (!response.ok) throw new Error('Request failed');
        return null;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = typeof data === 'object'
            ? Object.values(data).join(', ')
            : 'Request failed';

        throw new Error(message || `HTTP ${response.status}`);
    }

    return data;
}

async function loadBookings() {
    try {
        const data = await request(API);
        renderBookings(data);
        showAlert('', '');
    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

async function saveBooking(event) {
    event.preventDefault();

    const id = $('bookingId').value;

    const payload = {
        customerName: $('customerName').value.trim(),
        movieName: $('movieName').value.trim(),
        showDate: $('showDate').value,
        showTime: $('showTime').value,
        seatsBooked: Number($('seatsBooked').value),
        unitPrice: Number($('unitPrice').value)
    };

    try {
        await request(id ? `${API}/${id}` : API, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        showAlert(
            id ? 'Booking updated successfully.' : 'Booking created successfully.',
            'success'
        );

        resetForm();
        await loadBookings();

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

async function editBooking(id) {
    try {
        const b = await request(`${API}/${id}`);

        if (!b) {
            throw new Error('Booking details were not returned.');
        }

        // Support either bookingId or id as the identifier
        $('bookingId').value = b.bookingId ?? b.id ?? id;

        $('customerName').value = b.customerName ?? '';
        $('movieName').value = b.movieName ?? '';
        $('showDate').value = b.showDate ?? '';
        $('showTime').value = b.showTime ?? '';
        $('seatsBooked').value = b.seatsBooked ?? 1;

        // Use stored unit price, or derive it from total amount
        const price = b.unitPrice ??
            (Number(b.totalAmount) / Number(b.seatsBooked));

        $('unitPrice').value = Number.isFinite(price) ? price : 150;

        $('formTitle').textContent = `Edit booking #${id}`;
        $('saveBtn').textContent = 'Update booking';

        updatePreview();

        // Scroll to the booking form
        $('bookingForm').scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        showAlert(`Editing booking #${id}. Make your changes and click Update booking.`, 'info');

    } catch (error) {
        showAlert('Unable to load booking: ' + error.message, 'danger');
    }
}

async function deleteBooking(id) {
    if (!confirm(`Cancel booking #${id}? This action cannot be undone.`)) {
        return;
    }

    try {
        await request(`${API}/${id}`, { method: 'DELETE' });

        showAlert('Booking cancelled successfully.', 'success');

        if ($('bookingId').value === String(id)) {
            resetForm();
        }

        await loadBookings();

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

async function runReport(path, params, validationMessage) {
    if (!Object.values(params)[0]) {
        showAlert(validationMessage, 'warning');
        return;
    }

    const query = new URLSearchParams(params);

    try {
        const data = await request(`${API}${path}?${query.toString()}`);
        renderBookings(data);

        showAlert(`Report returned ${data.length} booking(s).`, 'info');

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

function renderBookings(bookings) {
    currentBookings = bookings;

    $('totalBookings').textContent = bookings.length;

    $('totalSeats').textContent = bookings.reduce(
        (sum, b) => sum + Number(b.seatsBooked), 0
    );

    $('totalRevenue').textContent = money(
        bookings.reduce((sum, b) => sum + Number(b.totalAmount), 0)
    );

    $('resultCount').textContent =
        `${bookings.length} booking(s) displayed`;

    if (!bookings.length) {
        $('bookingRows').innerHTML =
            '<tr><td colspan="6" class="text-center text-secondary py-4">No bookings found.</td></tr>';
        return;
    }

    $('bookingRows').innerHTML = bookings.map(b => {
        const id = b.bookingId ?? b.id;

        return `
            <tr>
                <td class="fw-bold">#${escapeHtml(id)}</td>

                <td>
                    <div class="movie-cell">${escapeHtml(b.customerName)}</div>
                    <div class="subline">${escapeHtml(b.movieName)}</div>
                </td>

                <td>
                    <div>${escapeHtml(b.showDate)}</div>
                    <div class="subline">${escapeHtml(b.showTime)}</div>
                </td>

                <td>${escapeHtml(b.seatsBooked)}</td>

                <td class="fw-semibold">
                    ${money(b.totalAmount)}
                </td>

                <td class="text-nowrap">
                    <button
                        type="button"
                        class="btn btn-outline-primary action-btn"
                        data-action="edit"
                        data-id="${escapeHtml(id)}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="btn btn-outline-danger action-btn"
                        data-action="delete"
                        data-id="${escapeHtml(id)}">
                        Cancel
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[c]);
}

function resetForm() {
    $('bookingForm').reset();

    $('bookingId').value = '';
    $('seatsBooked').value = 1;
    $('unitPrice').value = 150;

    $('formTitle').textContent = 'Add a booking';
    $('saveBtn').textContent = 'Save booking';

    updatePreview();
}

function showAlert(message, type) {
    $('alertArea').innerHTML = message
        ? `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
             ${escapeHtml(message)}
             <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
           </div>`
        : '';
}

// ===== CUSTOMER NAME VALIDATION =====

const customerNameInput = document.getElementById("customerName");
const bookingForm = document.getElementById("bookingForm");

const namePattern = /^[A-Za-z][A-Za-z .'-]*$/;

// Check the name whenever the user types
customerNameInput.addEventListener("input", function () {
    const name = this.value.trim();

    if (name === "" || !namePattern.test(name)) {
        this.setCustomValidity(
            "Numbers and special characters are not allowed in customer name."
        );
    } else {
        this.setCustomValidity("");
    }
});

// Validate before the existing form submission handler runs
bookingForm.addEventListener("submit", function (event) {
    const name = customerNameInput.value.trim();

    if (!namePattern.test(name)) {
        event.preventDefault();
        event.stopImmediatePropagation();

        customerNameInput.setCustomValidity(
            "Please enter a valid customer name using letters only."
        );

        customerNameInput.reportValidity();
        customerNameInput.focus();
    } else {
        customerNameInput.setCustomValidity("");
    }
}, true);
