# 🚀 ProjectFlow - Approval Workflow System

A modern, full-stack application built with **Laravel 11** and **React**, designed to streamline project submissions and approval workflows. It features dynamic role-based access control, queued email notifications, and data integrity via MySQL Stored Procedures.

---

## 🎥 Video Walkthroughs

* 🎬 **[Demo Video: User Perspective & Application Workflow](#)** *(Replace with your demo video link)*
* 💻 **[Code Walkthrough: Architecture, Stored Procedures & Logic](#)** *(Replace with your code explanation video link)*

---

## ✨ Key Features

### 👤 Role-Based Access Control (RBAC)
* **Regular Users:** Can submit new projects, upload supporting documents, and view a dashboard showing the real-time status of their submissions.
* **Admin Users:** Have access to an elevated dashboard to review the pending queue, approve, or reject projects with required reasoning.

### 🛠️ Backend Architecture (Laravel)
* **RESTful API:** Clean API endpoints built using Laravel API Resources for structured data delivery.
* **Sanctum Authentication:** Secure token-based API authentication.
* **Stored Procedures:** Implemented `sp_approve_project` MySQL stored procedure to ensure atomic transactional status updates and audit logging on an infrastructure level.
* **Queued Notifications:** Automated, background email notifications using Laravel Queues sent upon submission, approval, or rejection.

### 🎨 Frontend UI (React)
* **Dynamic Dashboard:** Real-time statistics panel displaying the percentage of pending, approved, and rejected projects, complete with visual charts (Recharts).
* **Responsive Design:** Premium "glassmorphism" aesthetic built with custom CSS that adapts to any screen size.
* **State Management:** Context API mapped flawlessly alongside Axios interceptors for a reliable user session.

---

## 💻 Tech Stack

* **Frontend:** React, React Router, Recharts, Axios, Lucide React
* **Backend:** Laravel 11, Sanctum (Auth), PHP 8+
* **Database:** MySQL (Structured with Foreign Keys & Stored Procedures)

---

## 🚀 Installation & Setup

### 1. Backend Setup (Laravel)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```
Update your `.env` with your database and SMTP credentials, then ensure `QUEUE_CONNECTION=database` or `sync`.
```bash
php artisan migrate
php artisan db:seed
```
*Note: Seeding creates the default admin user.*
```bash
# Start the local server
php artisan serve

# Open a new terminal to process the email queues:
php artisan queue:work
```

### 2. Frontend Setup (React)
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Default Credentials
* **Admin Account:** `admin@example.com` / `password`
* **User Account:** `user1@example.com` / `password`

---

> **Developer Note:** This project rigorously follows SOLID principles and MVC architecture to ensure scalability, security, and exceptional performance.
