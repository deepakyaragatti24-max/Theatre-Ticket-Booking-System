# 🎬 Theatre Ticket Booking Management System

A full-stack web application developed using **Spring Boot, Java, MySQL, HTML, CSS, Bootstrap, and JavaScript** to manage theatre ticket bookings efficiently.

The application allows users to create bookings, view booking details, update existing bookings, cancel bookings, and generate booking reports.

## 🌐 Live Demo

**Live Website:** https://theatre-ticket-booking-system-production.up.railway.app/

**GitHub Repository:** https://github.com/deepakyaragatti24-max/Theatre-Ticket-Booking-System

## 📌 Project Overview

The Theatre Ticket Booking Management System is designed to simplify the process of managing movie ticket reservations.

It provides a user-friendly interface for booking movie tickets and managing customer booking information. The backend is developed using Spring Boot REST APIs, while MySQL is used to store booking records.

## ✨ Features

- **Movie Selection:** Choose from a dropdown containing 20 movie names.
- **Book Tickets:** Enter customer details and book movie tickets.
- **View Bookings:** Display all available booking records.
- **Update Bookings:** Edit existing booking information.
- **Cancel Bookings:** Delete unwanted bookings.
- **Automatic Calculation:** Calculate the total booking amount based on seats and ticket price.
- **Booking Reports:** Generate reports based on:
  - Booking date
  - Movie name
  - Customer name
- **Input Validation:** Validate customer and booking details.
- **Responsive Interface:** User-friendly interface built with Bootstrap 5.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Java 17 | Backend programming |
| Spring Boot 3.3.5 | Backend framework |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
| MySQL | Database |
| HTML5 | Webpage structure |
| CSS3 | Styling |
| Bootstrap 5 | Responsive UI |
| JavaScript | Frontend functionality |
| Maven | Build and dependency management |
| Railway | Cloud deployment |
| Git & GitHub | Version control |

## 🏗️ Project Architecture

The project follows a layered architecture.

```text
Frontend (HTML, CSS, Bootstrap, JavaScript)
                    |
                    v
          Spring Boot REST API
                    |
                    v
              Controller
                    |
                    v
                Service
                    |
                    v
               Repository
                    |
                    v
             MySQL Database
```

## 📂 Project Structure

```text
TheatreTicketBookingSystem/
│
├── src/
│   └── main/
│       ├── java/
│       │   └── com/theatre/booking/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── exception/
│       │       ├── repository/
│       │       ├── service/
│       │       └── TheatreTicketBookingApplication.java
│       │
│       └── resources/
│           ├── static/
│           │   ├── css/
│           │   │   └── style.css
│           │   ├── js/
│           │   │   └── app.js
│           │   └── index.html
│           │
│           └── application.properties
│
├── Dockerfile
├── .gitignore
└── pom.xml
```

## 🗄️ Database Details

**Database Name:** `theatre_booking_db`

**Main Table:** `TheatreBookings`

| Column | Description |
|---|---|
| BookingID | Primary key, auto-increment |
| CustomerName | Customer's name |
| MovieName | Selected movie |
| ShowDate | Movie show date |
| ShowTime | Movie show time |
| SeatsBooked | Number of seats |
| UnitPrice | Price per seat |
| TotalAmount | Total booking amount |

**Total Amount Calculation:**

```text
TotalAmount = SeatsBooked × UnitPrice
```

## 🔗 REST API Endpoints

Base URL:

```text
/api/v1/theatre-bookings
```

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/theatre-bookings` | Create a booking |
| GET | `/api/v1/theatre-bookings` | Get all bookings |
| GET | `/api/v1/theatre-bookings/{id}` | Get booking by ID |
| PUT | `/api/v1/theatre-bookings/{id}` | Update a booking |
| DELETE | `/api/v1/theatre-bookings/{id}` | Delete a booking |

### Report Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/theatre-bookings/reports/date?showDate=YYYY-MM-DD` | Report by date |
| GET | `/api/v1/theatre-bookings/reports/movie?movieName=...` | Report by movie |
| GET | `/api/v1/theatre-bookings/reports/customer?customerName=...` | Report by customer |

## ⚙️ Installation and Setup

### Prerequisites

Install the following software:

- Java Development Kit (JDK) 17
- Spring Tools for Eclipse (STS) or Eclipse
- MySQL Server
- MySQL Workbench
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/deepakyaragatti24-max/Theatre-Ticket-Booking-System.git
```

### Step 2: Open the Project

Import the project into Spring Tools for Eclipse as an existing Maven project.

### Step 3: Create the Database

Open MySQL Workbench and execute:

```sql
CREATE DATABASE theatre_booking_db;
```

### Step 4: Configure Database Connection

Set your local MySQL connection details using environment variables:

```text
MYSQLHOST=localhost
MYSQLPORT=3306
MYSQLDATABASE=theatre_booking_db
MYSQLUSER=root
MYSQLPASSWORD=your_local_mysql_password
```

Do not commit actual database passwords to GitHub.

### Step 5: Run the Application

Run:

```text
TheatreTicketBookingApplication.java
```

Select **Run As → Spring Boot App**.

### Step 6: Open the Application

```text
http://localhost:8080/
```

## 🚀 Deployment

The application is deployed using **Railway**.

Deployment architecture:

- Spring Boot application hosted on Railway.
- MySQL database hosted on Railway.
- GitHub repository connected to Railway.
- Automatic deployment triggered by GitHub commits.

**Live Application:** https://theatre-ticket-booking-system-production.up.railway.app/

## 🔒 Security

- Database credentials are managed through environment variables.
- Passwords and sensitive configuration values should not be committed to GitHub.
- Input validation is implemented for booking information.

## 🎯 Future Enhancements

- User authentication and login.
- Online payment integration.
- Multiple theatre and screen management.
- Seat selection with a visual seating layout.
- Email or SMS booking confirmation.

## 👨‍💻 Developer

**Deepak P Yaragatti**

Computer Science and Engineering

Developed as a college mini-project using Java, Spring Boot, and MySQL.

---

⭐ If you find this project useful, consider giving the repository a star!


**Home Page**

<img width="1610" height="966" alt="image" src="https://github.com/user-attachments/assets/90b741da-1de8-4ba4-a40a-1b2b5f26d179" />

**Add Booking**

<img width="442" height="687" alt="image" src="https://github.com/user-attachments/assets/683ad50a-9b32-45e3-aad9-371a45676b3d" />

**Booking Records**

<img width="887" height="451" alt="image" src="https://github.com/user-attachments/assets/9892007b-93fb-4519-ace1-14d3bba8d971" />

**Booking Reports**

<img width="860" height="227" alt="image" src="https://github.com/user-attachments/assets/2773000e-5db6-4ab8-a2ff-d0b620304f7f" />

**Booking Reports Result**

<img width="863" height="385" alt="image" src="https://github.com/user-attachments/assets/0fdfb16b-584f-4428-93f2-dd563d80cbc3" />









