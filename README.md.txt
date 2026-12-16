# 📋 Attendance Management System

Full-stack attendance system with **face recognition**, **salary calculation**, and **admin dashboard**.

## 🚀 Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Spring Boot 3, Spring Data JPA, Hibernate |
| Database | MySQL 8 |
| Frontend | React 18 (Vite), axios, react-router |
| Face Recognition | face-api.js (browser-based) |
| Camera | getUserMedia / react-webcam |

## ✨ Features

### 👤 Admin
- Login (pre-inserted credentials)
- Add employee with **5 face angles** (left/right/up/front+smile/down)
- Edit / delete employees
- View attendance by date
- Calendar view per employee (Present / Late / Half Day / Absent / Sunday)
- Salary report with print option

### 👤 Employee
- Face recognition attendance via camera
- Employee ID fallback
- Duplicate prevention
- Half-day confirmation modal

### ⏰ Attendance Rules
- Before **10:16 AM** → Present
- **10:16 AM – 12:00 PM** → Late
- After **12:00 PM** → Half Day
- Sunday → Holiday (paid)

### 💰 Salary Rules
- First absent → no deduction (grace)
- Second+ absent → 1 full day salary deducted each
- First 3 late marks → ignored
- Every 3 late marks after → half-day salary deducted
- Half day → half day salary deducted
- Salary refreshes daily

## 🏃 Run Locally

### Backend
```bash
cd backend
mvn spring-boot:run
