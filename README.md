# 🚨 ResQNet – Real-Time Disaster Management & Emergency Response Platform

<p align="center">
  <b>Connecting Emergency Response Teams, Saving Lives Through Technology.</b>
</p>

<p align="center">
  A real-time disaster management platform designed to connect headquarters coordinators and field volunteers through emergency alerts, live location tracking, rescue task management, and real-time communication.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Frontend-blue?logo=react" />
  <img src="https://img.shields.io/badge/Node.js-Backend-green?logo=node.js" />
  <img src="https://img.shields.io/badge/Express.js-Framework-black?logo=express" />
  <img src="https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb" />
  <img src="https://img.shields.io/badge/Socket.IO-Real--Time-black?logo=socket.io" />
  <img src="https://img.shields.io/badge/JWT-Authentication-purple?logo=jsonwebtokens" />
  <img src="https://img.shields.io/badge/Leaflet-Maps-brightgreen?logo=leaflet" />
</p>

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Problem Statement](#-problem-statement)
- [Project Objectives](#-project-objectives)
- [Key Features](#-key-features)
- [User Roles](#-user-roles)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Project Screenshots](#-project-screenshots)
- [Project Structure](#-project-structure)
- [Database Models](#-database-models)
- [Real-Time Communication](#-real-time-communication)
- [Authentication and Security](#-authentication-and-security)
- [Installation and Setup](#-installation-and-setup)
- [Environment Configuration](#-environment-configuration)
- [Running the Project](#-running-the-project)
- [Future Enhancements](#-future-enhancements)
- [Author](#-author)
- [Acknowledgements](#-acknowledgements)

---

## 🌍 About the Project

**ResQNet** is a full-stack disaster management and emergency response platform developed to improve coordination between headquarters teams and field volunteers during emergency situations.

During natural disasters and other emergencies, communication gaps, delayed information sharing, and inefficient resource allocation can make rescue operations more difficult.

ResQNet provides a centralized digital platform where coordinators can manage rescue operations while field volunteers can receive assignments, report incidents, share emergency alerts, and communicate with headquarters.

The platform combines real-time communication, location-based tracking, emergency management, and centralized resource coordination to support faster and more organized disaster response.

---

## ⚠️ Problem Statement

During disaster situations, emergency response teams often face challenges such as:

- Lack of real-time communication between headquarters and field teams.
- Difficulty tracking the locations of rescue volunteers.
- Delays in assigning emergency rescue tasks.
- Inefficient management of food, medicine, and other resources.
- Difficulty collecting and monitoring incident reports.
- Lack of centralized emergency information.

**ResQNet aims to address these challenges through a centralized and real-time disaster response management system.**

---

## 🎯 Project Objectives

1. Improve communication between headquarters and field volunteers.
2. Enable emergency SOS alerts and location sharing.
3. Support rescue task assignment and monitoring.
4. Provide real-time GPS-based location tracking.
5. Simplify disaster incident reporting.
6. Improve emergency resource management.
7. Create a centralized platform for rescue coordination.

---

## 🚀 Key Features

### 1. 👨‍💼 HQ Coordinator Dashboard

- Centralized rescue operation management.
- Monitor volunteer activities.
- Manage emergency incidents.
- Assign rescue tasks.
- Monitor resource requests.
- Coordinate field operations.

### 2. 🦺 Field Volunteer Dashboard

- Access assigned rescue tasks.
- View emergency information.
- Submit incident reports.
- Share location information.
- Send SOS alerts.
- Communicate with headquarters.

### 3. 🆘 Emergency SOS Alert System

- Send emergency SOS alerts.
- Share emergency location information.
- Notify the relevant response team.
- Support faster emergency coordination.

### 4. 📍 Live GPS Tracking

- Location-based volunteer tracking.
- Interactive map integration using Leaflet.js.
- Visual representation of field operations.
- Better coordination between headquarters and volunteers.

### 5. 📋 Rescue Task Management

- Create and assign rescue tasks.
- Manage task information.
- Monitor task progress.
- Coordinate rescue activities.

### 6. 📦 Resource Management

- Manage available emergency resources.
- Handle resource requests.
- Coordinate the distribution of essential supplies.
- Support resource monitoring.

### 7. 📝 Incident Reporting

- Submit disaster-related reports.
- Maintain incident information.
- Help headquarters monitor field situations.
- Support organized emergency response.

### 8. 💬 Real-Time Communication

- Socket.IO-based communication.
- Real-time event handling.
- Emergency updates between connected users.
- Improved coordination during rescue operations.

---

## 👥 User Roles

ResQNet supports role-based functionality for two major user categories.

| Role | Responsibilities |
|---|---|
| HQ Coordinator | Manage rescue operations, volunteers, tasks, incidents and resources. |
| Field Volunteer | Receive tasks, report incidents, share location and send emergency alerts. |

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modelling |
| Socket.IO | Real-time communication |
| JWT | Authentication |
| Leaflet.js | Interactive maps and location visualization |
| JavaScript | Application development |
| CSS | User interface styling |

---

## 🏗️ System Architecture

ResQNet follows a client-server architecture.

```text
             ┌─────────────────────────┐
             │       USERS             │
             │                         │
             │  HQ Coordinator         │
             │  Field Volunteer        │
             └────────────┬────────────┘
                          │
                          ▼
             ┌─────────────────────────┐
             │     REACT FRONTEND      │
             │                         │
             │  Login & Registration   │
             │  HQ Dashboard           │
             │  Volunteer Dashboard    │
             │  Interactive Map        │
             └────────────┬────────────┘
                          │
                  HTTP / REST API
                          │
                          ▼
             ┌─────────────────────────┐
             │    NODE.JS + EXPRESS    │
             │                         │
             │  Authentication         │
             │  API Routes             │
             │  Business Logic         │
             │  Authorization          │
             └────────────┬────────────┘
                          │
             ┌────────────┴────────────┐
             │                         │
             ▼                         ▼
    ┌─────────────────┐      ┌─────────────────┐
    │    MongoDB      │      │    Socket.IO    │
    │                 │      │                 │
    │ Users           │      │ Real-time       │
    │ Tasks           │      │ Events          │
    │ SOS             │      │ Communication   │
    │ Reports         │      │                 │
    │ Resources       │      │                 │
    └─────────────────┘      └─────────────────┘
```

---

## 📸 Project Screenshots

Screenshots of the actual application can be added below to demonstrate the user interface and major functionalities.

### 🔐 Login Page

![ResQNet Login Page](screenshots/login.png)

### 👨‍💼 HQ Coordinator Dashboard

![HQ Coordinator Dashboard](screenshots/hq-dashboard.png)

### 🦺 Field Volunteer Dashboard

![Volunteer Dashboard](screenshots/volunteer-dashboard.png)

### 📍 Live GPS Tracking Map

![Live GPS Tracking](screenshots/live-map.png)

### 🆘 Emergency SOS Interface

![Emergency SOS](screenshots/sos-alert.png)

> Note: Add actual screenshots with the filenames shown above inside the `screenshots` folder. Until those image files are added, these previews will not appear on GitHub.

---

## 📂 Project Structure

```text
ResQNet/
│
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   │
│   ├── models/
│   │   ├── Report.js
│   │   ├── Resource.js
│   │   ├── ResourceRequest.js
│   │   ├── SOS.js
│   │   ├── Task.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── auth.js
│   │   ├── reports.js
│   │   ├── resources.js
│   │   ├── sos.js
│   │   ├── tasks.js
│   │   └── users.js
│   │
│   ├── socket/
│   │   └── socketHandler.js
│   │
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── SocketContext.js
│   │   │
│   │   ├── pages/
│   │   │   ├── HQDashboard.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   └── VolunteerDashboard.js
│   │   │
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── offlineStorage.js
│   │   │
│   │   ├── App.js
│   │   └── index.js
│   │
│   └── package.json
│
├── .gitignore
├── README.md
└── start.bat
```

---

## 🗄️ Database Models

ResQNet uses MongoDB to store application data.

The backend contains the following primary models:

| Model | Description |
|---|---|
| User | Stores user and role-related information. |
| Task | Stores rescue task information. |
| SOS | Stores emergency SOS information. |
| Report | Stores incident reports. |
| Resource | Stores emergency resource information. |
| ResourceRequest | Stores requests for emergency resources. |

---

## ⚡ Real-Time Communication

ResQNet integrates **Socket.IO** to support real-time communication between connected clients and the backend.

The Socket.IO implementation is designed to support:

- Real-time event handling.
- Emergency-related updates.
- Communication between connected users.
- Live operational coordination.

This helps reduce communication delays during emergency response activities.

---

## 🔒 Authentication and Security

The backend includes JWT-based authentication and authentication middleware.

Security-related implementation includes:

- JWT-based user authentication.
- Protected backend routes.
- Role-based access control.
- Environment-based configuration.
- Separation of frontend and backend responsibilities.

---

## 💻 Installation and Setup

Follow these steps to run ResQNet locally.

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas account
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/jhaprashant07/ResQNet.git
```

### Step 2: Navigate to the Project

```bash
cd ResQNet
```

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 4: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

---

## 🔑 Environment Configuration

Create a `.env` file inside the backend directory.

Use the variable names documented in `backend/.env.example`.

Example configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
```

Replace the example values with your actual configuration.

**Important:** Never upload your actual `.env` file, database credentials, or JWT secret to GitHub.

---

## ▶️ Running the Project

### Start Backend

From the backend directory:

```bash
npm start
```

### Start Frontend

From the frontend directory:

```bash
npm start
```

The frontend development server will generally be available at:

```text
http://localhost:3000
```

The backend port and API configuration should match your environment settings.

---

## 🔮 Future Enhancements

Potential future improvements include:

- AI-based disaster risk analysis.
- Weather API integration.
- Push notifications.
- Advanced rescue operation analytics.
- PDF incident report generation.
- Multi-language support.
- Improved mobile responsiveness.
- Advanced resource allocation.
- Integration with external emergency services.

---

## 👨‍💻 Author

**Prashant Kumar Jha**

B.Tech – Computer Science and Engineering

### Connect With Me

- GitHub: [@jhaprashant07](https://github.com/jhaprashant07)
- Project Repository: [ResQNet](https://github.com/jhaprashant07/ResQNet)

---

## 🙏 Acknowledgements

Thanks to the open-source community and the developers of React, Node.js, Express.js, MongoDB, Socket.IO, JWT, and Leaflet.js for providing the technologies used in this project.

---

<p align="center">
  <b>ResQNet – Technology for Faster Emergency Response.</b>
</p>

<p align="center">
  Made with ❤️ by Prashant Kumar Jha
</p>
