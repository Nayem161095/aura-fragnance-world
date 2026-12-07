# 🌸 Aura Fragrance World — Full-Stack E-Commerce Platform

> **Next.js** • **Python FastAPI** • **PostgreSQL / SQLite** • **SQLAlchemy ORM** • **JWT & RBAC**

Official E-commerce platform for **Aura Fragrance World** (*CSE 3391: Web Engineering*), featuring decoupled frontend and backend architecture, secure role-based authentication, and dynamic fragrance catalog management.

---

## 🏗️ System Architecture & Tech Stack

| Layer | Technologies | Responsibilities |
| :--- | :--- | :--- |
| **Frontend** | Next.js • TypeScript • Tailwind CSS | Editorial UI, Auth Slider, Customer Dashboard, Admin Views |
| **Backend API** | Python • FastAPI • Pydantic • JWT | RESTful APIs, Authentication, Role-Based Access Control (RBAC) |
| **Database** | PostgreSQL / SQLite • SQLAlchemy ORM | Relational data modeling for Users, Categories, Brands & Perfumes |
| **Collaboration** | Git • GitHub • Jira | Feature branching, Pull Requests, and Agile sprint tracking |

---

## ✨ Key Backend Features
- 🔐 **Authentication & Security:** Secure registration and login with **JWT Bearer Tokens** and **bcrypt** password hashing.
- 🛡️ **Role-Based Access Control (RBAC):** Strict access separation between **Customer** and **Admin** roles (403 Forbidden protection).
- 🧴 **Fragrance Catalog & Filtering:** Separate endpoints and dynamic filtering by **Category**, **Brand**, and **Gender (Men / Women / Unisex)**.
- 📖 **Interactive API Docs:** Auto-generated **Swagger UI** available at /docs.

---

## 🚀 Backend API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | /register | Public | Register a new Customer or Admin account |
| POST | /login | Public | Authenticate user and receive a JWT access token |
| GET | /profile | Authenticated | Retrieve logged-in user profile |
| PUT | /profile | Authenticated | Update user profile details |
| GET | /categories | Public | List all fragrance categories |
| GET | /brands | Public | List all perfume brands |
| GET | /products | Public | Filter perfumes by category, rand, or gender |
| GET | /products/men | Public | Browse Men's fragrance collection |
| GET | /products/women | Public | Browse Women's fragrance collection |
| POST | /admin/products | Admin Only | Add a new perfume (auto-creates Brand & Category) |
| GET | /admin/customers | Admin Only | View all registered customers |

---

## ⚙️ Quick Start (Backend Server)

`ash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
`
Open **http://127.0.0** in your browser to test all endpoints.

---

## 👥 Team Contributors (MiniBytes)
- **Md. Abu Nayem** — *Frontend Developer* (Frontend-developer)
- **Musaffa (ID: 24103069)** — *Backend & Database Developer* (Backend-&-Database-Developer)
- **Polin Islam** — *API & Integration Developer* (Api-And-Testing-Developer)
