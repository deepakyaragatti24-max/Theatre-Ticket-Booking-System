# Theatre Ticket Booking Management System

Spring Boot 3.3.5 / Java 17 / MySQL / Spring Data JPA / Bootstrap 5 / Vanilla JavaScript.

## Features
- Create, list, retrieve, update and cancel theatre bookings.
- Reports by show date, movie name and customer name.
- Server-side validation for required fields, seats, ticket price and HH:mm show time.
- Total amount is calculated on the server: `seatsBooked * unitPrice`.
- Responsive frontend served from Spring Boot static resources.

## Import into Spring Tools for Eclipse
1. Extract `TheatreTicketBookingSystem.zip` to a folder.
2. Open Spring Tools for Eclipse.
3. Choose **File > Import > Maven > Existing Maven Projects**.
4. Browse to the extracted `TheatreTicketBookingSystem` folder.
5. Select the project and click **Finish**.
6. Wait for Maven dependencies to finish downloading.

## MySQL setup
The application uses database `theatre_booking_db`. It can be created automatically by the JDBC URL if the configured MySQL user has permission.

Open `src/main/resources/application.properties` and update:
- `spring.datasource.username`
- `spring.datasource.password`

Default configuration assumes MySQL on `localhost:3306`, username `root`, and an empty password. Change these values to match your installation.

The application creates/updates the `TheatreBookings` table using Hibernate (`ddl-auto=update`). The required columns from the project specification are present. An additional `UnitPrice DECIMAL(10,2)` column is included because the specification requires `TotalAmount = SeatsBooked × UnitPrice`, while UnitPrice is not listed among its original table columns.

## Run
Right-click `TheatreTicketBookingApplication.java` > **Run As > Spring Boot App**.

Open: http://localhost:8080/

## REST API
Base URL: `/api/v1/theatre-bookings`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/theatre-bookings` | Create booking |
| GET | `/api/v1/theatre-bookings` | List bookings |
| GET | `/api/v1/theatre-bookings/{id}` | Get booking |
| PUT | `/api/v1/theatre-bookings/{id}` | Update booking |
| DELETE | `/api/v1/theatre-bookings/{id}` | Cancel booking |
| GET | `/api/v1/theatre-bookings/reports/date?showDate=2026-11-25` | Report by date |
| GET | `/api/v1/theatre-bookings/reports/movie?movieName=Kantara` | Report by movie |
| GET | `/api/v1/theatre-bookings/reports/customer?customerName=Deepak` | Report by customer |

## Example POST JSON
```json
{
  "customerName": "Deepak",
  "movieName": "Kantara",
  "showDate": "2026-11-25",
  "showTime": "18:30",
  "seatsBooked": 2,
  "unitPrice": 180.00
}
```
`totalAmount` is calculated by the backend and does not need to be sent.

## Notes
- Show time must use 24-hour `HH:mm` format, for example `18:30`.
- DELETE returns HTTP 204 with an empty response body.
- Bootstrap is loaded from the jsDelivr CDN, so the frontend needs internet access for Bootstrap styling.
