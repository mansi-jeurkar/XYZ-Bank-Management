# XYZ Bank Management System

A full stack web application for bank counter staff to manage accounts and transactions.

## Tech stack

- **Backend:** Java 21, Spring Boot, Spring Data JPA, Spring Security (HTTP Basic), MySQL
- **Frontend:** React, Vite, CSS
- **Testing:** JUnit 5

## Features

- Savings, Salary, Current and Loan accounts using inheritance
- Deposit, withdraw and money transfer with transaction slips
- Minimum balance (Savings/Salary) and overdraft limit (Current) rules
- Salary accounts freeze automatically after 2 months of inactivity; staff can reactivate them
- Scheduled interest: daily accrual with quarterly posting (Savings/Salary), monthly charge (Loan)
- Transaction history and day, month or year reports, downloadable as PDF, CSV (Excel) or Word (.doc)
- Staff login and responsive UI

## Screenshots

![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Transactions](screenshots/transactions.png)
![Reports](screenshots/reports.png)

## How to run

**Requirements:** JDK 21, MySQL 8, Node.js (LTS)

1. Create the database:

   ```sql
   CREATE DATABASE xyzbank;
   ```

2. Start the backend (PowerShell):

   ```powershell
   cd bank
   $env:DB_PASSWORD="your_mysql_password"
   .\mvnw spring-boot:run
   ```

3. Start the frontend in a second terminal:

   ```powershell
   cd bank-ui
   npm install
   npm run dev
   ```

4. Open http://localhost:5173

**Demo login:** `teller` / `teller123`

## Architecture

React → REST Controller → Service → Entities (business rules) → Repository → MySQL

## Possible improvements

- JWT authentication with Teller and Manager roles
- Users stored in the database
- API documentation with Swagger
- Deployment
