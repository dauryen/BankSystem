# BankFlow – Full-Stack Banking System

BankFlow is a full-stack banking application built with **Java Spring Boot** and **React TypeScript**. It provides secure user authentication and essential banking operations through a modern web interface.

## 🚀 Features

### Backend
- User registration and login
- JWT-based authentication
- Password encryption using BCrypt
- Role-based authorization (USER / ADMIN)
- Account creation and account management
- Deposit operations
- Withdrawal operations
- Money transfers between accounts
- Transaction history
- RESTful API architecture
- PostgreSQL database integration
- Input validation and global exception handling

### Frontend
- Modern banking dashboard
- User authentication interface
- Account management
- Deposit and withdrawal forms
- Money transfer interface
- Transaction history
- Mongolian and English language support
- Responsive user interface

## 🛠️ Tech Stack

**Backend**
- Java 17
- Spring Boot
- Spring Security
- Spring Data JPA
- JWT
- Maven
- PostgreSQL

**Frontend**
- React
- TypeScript
- Vite
- Axios
- React Router
- Lucide React
- CSS

## 📁 Project Structure

```text
BankSystem/
│
├── banking-system/          # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/banking_system/
│   │   │   │       ├── controller/
│   │   │   │       ├── dto/
│   │   │   │       ├── entity/
│   │   │   │       ├── exception/
│   │   │   │       ├── repository/
│   │   │   │       ├── security/
│   │   │   │       └── service/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
├── banking-frontend/        # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   ├── App.css
│   │   └── api.ts
│   └── package.json
│
└── README.md
```

## 📸 Screenshots

### Dashboard
![BankFlow Dashboard](screenshots/dashboard.webp)

### My Accounts
![My Accounts](screenshots/my-accounts.webp)

### Money Transfer
![Money Transfer](screenshots/transfer.webp)

### Transaction History
![Transactions](screenshots/transactions.webp)


## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- Java 17 or later
- Maven
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/dauryen/BankSystem.git
cd BankSystem
```

### 2. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE banking_db;
```

Configure your database credentials using environment variables.

### 3. Configure Backend

Set the following environment variables according to your `application.properties`:

```text
DB_USERNAME=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secret_key
```

Do not commit passwords or secret keys to GitHub.

### 4. Run Backend

Open a terminal:

```bash
cd banking-system
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8082
```

### 5. Run Frontend

Open another terminal:

```bash
cd banking-frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## 🔐 Security

- JWT-based authentication
- BCrypt password hashing
- Spring Security authorization
- Protected API endpoints
- Environment-based configuration for sensitive credentials

## 🎯 Project Purpose

This project was developed as a practical portfolio project to improve my skills in Java backend development, Spring Boot, REST APIs, database management, authentication, and frontend integration.

## 👨‍💻 Author

**Ulypkhan Dauryenai**

Computer Engineering and Software

GitHub: [@dauryen](https://github.com/dauryen)

---

⭐ If you find this project interesting, feel free to explore the repository.
