🚨 Lost Child Detection System

AI-Powered Missing Child Identification & Monitoring Platform

🐳 Docker Installation (DO THIS FIRST)

This project is fully Dockerized. You only need Docker to run everything.

🔹 Step 1 — Install Docker

Download Docker Desktop:

👉 https://www.docker.com/products/docker-desktop

During Installation:

Enable WSL2 (Windows users)

Keep default settings

Restart system if required

🔹 Step 2 — Verify Installation

Open terminal and run:

docker --version
docker compose version


If both show version numbers → Docker is installed correctly.

🚀 Quick Start (5 Minutes Setup)

After extracting the project ZIP:

Step 1 — Open project root folder

Where docker-compose.yml exists.

Step 2 — Run:
docker compose up --build


Wait until both containers start.

🔹 Access the Application

Frontend:

http://localhost:5173


Backend:

http://localhost:8000


Swagger API:

http://localhost:8000/docs

🔹 Stop Project
docker compose down

📌 Project Overview

The Lost Child Detection System is an AI-based full-stack web application designed to help identify and monitor missing children using:

Face Recognition

CCTV Frame Processing

Video Analysis

Real-Time Alerts

Live Map Visualization

Role-Based Secure Authentication

This project demonstrates real-world integration of:

Computer Vision

Secure API Design

JWT Authentication

Docker Deployment

Full-Stack Development

🏗 System Architecture
React Frontend
        ↓
FastAPI Backend
        ↓
SQLite Database
        ↓
Face Recognition Engine (dlib)

🔧 Technologies Used
Frontend

React + TypeScript

Tailwind CSS

Framer Motion

Axios

Leaflet (Live Map)

Backend

FastAPI

SQLAlchemy

JWT Authentication

face_recognition (dlib)

OpenCV

Database

SQLite

Deployment

Docker + Docker Compose

🔐 User Roles
Role	Access
ADMIN	Full system control
OFFICER	Monitoring + Case Handling
PARENT	Register & view own child
Default Admin (Auto Created)

Email:

admin@example.com


Password:

admin123

🤖 How Face Recognition Works

Image uploaded

Face embedding (128D vector) extracted

Stored in database

New image converted to vector

Euclidean distance calculated

If distance < threshold → MATCH

Confidence Score:

100 - distance

📊 Features Implemented

✅ Secure JWT Authentication
✅ Role-Based Access Control
✅ Child Registration with Image
✅ Face Embedding Storage
✅ Image Recognition
✅ Video Recognition
✅ CCTV Frame Monitoring
✅ Real-Time Dashboard
✅ Flash Alert + Sound Alert
✅ Live Location Map
✅ Case Status Update
✅ Case Deletion
✅ Input Validation
✅ Dockerized Full Stack
✅ Auto Default Admin Creation

📁 Project Structure
detectchild/
│
├── backend/
│   ├── app/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── core/
│   │   ├── uploads/
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md

🌐 API Endpoints Summary
Endpoint	Purpose
POST /auth/login	Login
POST /users/	Create user (ADMIN only)
POST /children/	Register child
GET /children/	List children
PUT /children/{id}	Update child
PUT /children/{id}/status	Update status
DELETE /children/{id}	Delete child
POST /recognize/	Image match
POST /video/	Video match
POST /monitor/frame	CCTV frame
GET /alerts/	Alert history
GET /stats/	Dashboard stats
🗺 Real-Time Monitoring

When a match is detected:

Alert saved in database

Dashboard flashes red

Sound notification plays

Live map shows match location

Alert stored for audit

🎓 Viva Explanation Points

You can explain:

System uses 128-dimensional face embeddings.

Similarity measured using Euclidean distance.

JWT used for stateless secure authentication.

Docker ensures platform-independent deployment.

SQLite used for lightweight storage.

React frontend consumes REST APIs.

Role-based authorization protects endpoints.

⚠️ Limitations

SQLite not scalable for enterprise.

Single-face processing per frame.

Demo-level CCTV simulation.

Not cloud deployed.

🚀 Future Improvements

PostgreSQL migration

Cloud deployment (AWS/Azure)

SMS alert integration

Multi-face detection

Mobile app integration

Geo-fencing alerts

AI prediction for missing patterns

🏁 Conclusion

This system demonstrates:

Applied Computer Vision

Secure Backend Architecture

Real-Time Monitoring System

Production-Ready Docker Deployment

Full-Stack Integration

The entire project runs in under 5 minutes using Docker.