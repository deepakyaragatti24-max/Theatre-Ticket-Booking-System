
const API = '/api/v1/theatre-bookings';

const $ = (id) => document.getElementById(id);

let currentBookings = [];

document.addEventListener('DOMContentLoaded', () => {

    // Update total when seats or ticket price changes
    $('seatsBooked').addEventListener('input', updatePreview);
    $('unitPrice').addEventListener('change', updatePreview);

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

    // Search by date
    $('dateSearch').addEventListener('click', () =>
        runReport(
            '/reports/date',
            { showDate: $('dateFilter').value },
            'Select a show date.'
        )
    );

    // Search by movie
    $('movieSearch').addEventListener('click', () =>
        runReport(
            '/reports/movie',
            { movieName: $('movieFilter').value.trim() },
            'Enter a movie name.'
        )
    );

    // Search by customer
    $('customerSearch').addEventListener('click', () =>
        runReport(
            '/reports/customer',
            { customerName: $('customerFilter').value.trim() },
            'Enter a customer name.'
        )
    );

    updatePreview();
    loadBookings();

});


// ======================================
// UPDATE TOTAL AMOUNT PREVIEW
// ======================================

function updatePreview() {

    const seats = Number($('seatsBooked').value || 0);

    const unitPrice = Number($('unitPrice').value || 0);

    const totalAmount = seats * unitPrice;

    $('totalPreview').textContent = money(totalAmount);

}


// ======================================
// CURRENCY FORMAT
// ======================================

function money(value) {

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(Number(value || 0));

}


// ======================================
// API REQUEST FUNCTION
// ======================================

async function request(url, options = {}) {

    const response = await fetch(url, options);

    if (response.status === 204) {

        if (!response.ok) {
            throw new Error('Request failed');
        }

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


// ======================================
// LOAD ALL BOOKINGS
// ======================================

async function loadBookings() {

    try {

        const data = await request(API);

        renderBookings(data);

        showAlert('', '');

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ======================================
// SAVE OR UPDATE BOOKING
// ======================================

async function saveBooking(event) {

    event.preventDefault();

    const id = $('bookingId').value;

    const seatsBooked = Number($('seatsBooked').value);

    const unitPrice = Number($('unitPrice').value);

    // Validate selected ticket price
    if (!unitPrice || unitPrice <= 0) {

        showAlert('Please select a valid ticket price.', 'warning');

        $('unitPrice').focus();

        return;
    }

    // Validate number of seats
    if (!seatsBooked || seatsBooked < 1) {

        showAlert('Please enter at least one seat.', 'warning');

        $('seatsBooked').focus();

        return;
    }

    const payload = {

        customerName: $('customerName').value.trim(),

        movieName: $('movieName').value.trim(),

        showDate: $('showDate').value,

        showTime: $('showTime').value,

        seatsBooked: seatsBooked,

        unitPrice: unitPrice

    };

    try {

        await request(id ? `${API}/${id}` : API, {

            method: id ? 'PUT' : 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(payload)

        });

        showAlert(

            id
                ? 'Booking updated successfully.'
                : 'Booking created successfully.',

            'success'

        );

        resetForm();

        await loadBookings();

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ======================================
// EDIT EXISTING BOOKING
// ======================================

async function editBooking(id) {

    try {

        const b = await request(`${API}/${id}`);

        if (!b) {

            throw new Error('Booking details were not returned.');

        }

        // Set booking ID
        $('bookingId').value = b.bookingId ?? b.id ?? id;

        // Fill existing booking details
        $('customerName').value = b.customerName ?? '';

        $('movieName').value = b.movieName ?? '';

        $('showDate').value = b.showDate ?? '';

        $('showTime').value = b.showTime ?? '';

        $('seatsBooked').value = b.seatsBooked ?? 1;

        // Get stored ticket price
        const price = Number(
            b.unitPrice ??
            (Number(b.totalAmount) / Number(b.seatsBooked))
        );

        const selectedPrice = Number.isFinite(price) && price > 0
            ? price
            : 150;

        // Check whether the saved price exists in dropdown
        const priceDropdown = $('unitPrice');

        const priceExists = Array.from(priceDropdown.options)
            .some(option => Number(option.value) === selectedPrice);

        // Add an option if the old booking has a different price
        if (!priceExists) {

            const option = document.createElement('option');

            option.value = selectedPrice;

            option.textContent = `₹${selectedPrice} (Existing price)`;

            priceDropdown.appendChild(option);

        }

        // Select the existing booking price
        priceDropdown.value = String(selectedPrice);

        $('formTitle').textContent = `Edit booking #${id}`;

        $('saveBtn').textContent = 'Update booking';

        updatePreview();

        // Scroll to the booking form
        $('bookingForm').scrollIntoView({

            behavior: 'smooth',

            block: 'center'

        });

        showAlert(
            `Editing booking #${id}. Make your changes and click Update booking.`,
            'info'
        );

    } catch (error) {

        showAlert('Unable to load booking: ' + error.message, 'danger');

    }

}


// ======================================
// DELETE / CANCEL BOOKING
// ======================================

async function deleteBooking(id) {

    if (!confirm(`Cancel booking #${id}? This action cannot be undone.`)) {

        return;

    }

    try {

        await request(`${API}/${id}`, {
            method: 'DELETE'
        });

        showAlert('Booking cancelled successfully.', 'success');

        if ($('bookingId').value === String(id)) {

            resetForm();

        }

        await loadBookings();

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ======================================
// REPORT SEARCH FUNCTION
// ======================================

async function runReport(path, params, validationMessage) {

    if (!Object.values(params)[0]) {

        showAlert(validationMessage, 'warning');

        return;

    }

    const query = new URLSearchParams(params);

    try {

        const data = await request(`${API}${path}?${query.toString()}`);

        renderBookings(data);

        showAlert(
            `Report returned ${data.length} booking(s).`,
            'info'
        );

    } catch (error) {

        showAlert(error.message, 'danger');

    }

}


// ======================================
// DISPLAY BOOKINGS
// ======================================

function renderBookings(bookings) {

    currentBookings = bookings;

    // Total bookings
    $('totalBookings').textContent = bookings.length;

    // Total seats
    $('totalSeats').textContent = bookings.reduce(

        (sum, b) => sum + Number(b.seatsBooked),

        0

    );

    // Total revenue
    $('totalRevenue').textContent = money(

        bookings.reduce(
            (sum, b) => sum + Number(b.totalAmount),
            0
        )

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

                    <div class="movie-cell">
                        ${escapeHtml(b.customerName)}
                    </div>

                    <div class="subline">
                        ${escapeHtml(b.movieName)}
                    </div>

                </td>

                <td>

                    <div>${escapeHtml(b.showDate)}</div>

                    <div class="subline">
                        ${escapeHtml(b.showTime)}
                    </div>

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


// ======================================
// HTML ESCAPE FUNCTION
// ======================================

function escapeHtml(value) {

    return String(value ?? '').replace(/[&<>"']/g, c => ({

        '&': '&amp;',

        '<': '&lt;',

        '>': '&gt;',

        '"': '&quot;',

        "'": '&#39;'

    })[c]);

}


// ======================================
// RESET BOOKING FORM
// ======================================

function resetForm() {

    $('bookingForm').reset();

    $('bookingId').value = '';

    $('seatsBooked').value = 1;

    // Default ticket price
    $('unitPrice').value = '150';

    $('formTitle').textContent = 'Add a booking';

    $('saveBtn').textContent = 'Save booking';

    updatePreview();

}


// ======================================
// DISPLAY ALERT MESSAGES
// ======================================

function showAlert(message, type) {

    $('alertArea').innerHTML = message

        ? `<div class="alert alert-${type} alert-dismissible fade show" role="alert">

            ${escapeHtml(message)}

            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>

          </div>`

        : '';

}


// ======================================
// CUSTOMER NAME VALIDATION
// ======================================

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
