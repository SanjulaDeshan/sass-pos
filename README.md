# SaaS POS System - Smart Retail Management

A modern, multi-tenant SaaS Point of Sale (POS) application designed for retail store owners and their cashiers. Built with a robust Spring Boot backend and a stunning, responsive React frontend featuring a premium Amethyst Dark UI.

## ✨ Features

- **Multi-Tenant Architecture**: Supports multiple stores and owners independently.
- **Role-Based Access Control**: Separate flows and permissions for `OWNER` (full access, reports, store management) and `EMPLOYEE` (cashier access, POS operations).
- **Modern POS Terminal**: A sleek, iPad-like interface for processing sales, searching products, and adding items to a smart cart.
- **Inventory Management**: Real-time stock tracking with low-stock threshold alerts.
- **Comprehensive Reporting**: View total revenue, average order value, daily trends, and export sales data to CSV.
- **Premium UI/UX**: Features a highly polished "Amethyst Dark" theme utilizing glassmorphism, micro-animations, and modern typography (Outfit font).
- **Printable Receipts**: Generate and print professional POS receipts and proforma bills directly from the browser.

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Shadcn UI, Recharts, Lucide Icons.
- **Backend**: Java 17, Spring Boot 3.2, Spring Security 6 (JWT Auth), Spring Data JPA, Hibernate.
- **Database**: MySQL 8.0.
- **Deployment**: Docker, Docker Compose (Frontend, Backend, and Database containerization).

## 🚀 Getting Started

### Prerequisites
- **Docker & Docker Compose** (Recommended for easiest setup)
- *OR* **Java 17**, **Node.js 18+**, and a local **MySQL** instance.

### Option 1: Run with Docker Compose (Recommended)

The entire stack (MySQL, Spring Boot Backend, Vite Frontend) can be started with a single command.

```bash
# From the root directory
docker-compose up -d --build
```
- Frontend will be available at `http://localhost:3000`
- Backend API will be available at `http://localhost:5000`

### Option 2: Run Locally (Development Mode)

#### 1. Database Setup
Ensure you have a local MySQL server running and create a database named `pos_bs`.
Default configured credentials in `application.yml` are `root` / `1234`.

#### 2. Backend Setup
```bash
cd backend
mvn spring-boot:run
```
*The server will start on `http://localhost:5000`.*
*Swagger UI Documentation: `http://localhost:5000/swagger-ui.html`*

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Access the app at `http://localhost:3000`.*

## 📂 Project Structure

```
saas-pos-system/
├── backend/                 # Spring Boot REST API
│   ├── src/main/java/       # Controllers, Services, Models, Security
│   ├── src/main/resources/  # application.yml
│   └── Dockerfile
├── frontend/                # React Application
│   ├── src/
│   │   ├── components/      # UI Components (Shadcn, Custom)
│   │   ├── pages/           # Pages (Dashboard, POS, Inventory, etc.)
│   │   ├── lib/             # API Axios instances
│   │   └── contexts/        # Auth Context
│   └── Dockerfile
├── docker-compose.yml       # Full stack container orchestration
└── README.md
```

## 🛡️ License
This project is licensed under the MIT License.
