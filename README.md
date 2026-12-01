https://gitdiagram.com/shalini-chaurasiya/the-caravan-chronicle

# 🏛️ Caravan Chronicle — Municipal Grievance Management System

A full-stack **Municipal Grievance Management System** that allows citizens to
submit and track complaints while providing administrators with a centralized
dashboard to manage complaints, staff, departments, and grievance-related
activities.

The project is designed to make municipal complaint management more organized,
transparent, and efficient.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [User Roles](#-user-roles)
- [Complaint Management Workflow](#-complaint-management-workflow)
- [SLA & Escalation Management](#-sla--escalation-management)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [Core Modules](#-core-modules)
- [Future Enhancements](#-future-enhancements)

---

## 🚀 Overview

Traditional municipal complaint systems often suffer from delayed responses,
lack of transparency, inefficient complaint allocation, and difficulty tracking
resolution progress.

Caravan Chronicle addresses these challenges by providing a centralized platform
where:

- Citizens can report civic problems from anywhere.
- Complaints can be automatically or systematically assigned to the appropriate
  departments.
- Municipal staff can manage and update assigned complaints.
- Administrators can monitor overall performance and manage municipal
  operations.
- SLA-based monitoring and escalation help prevent unnecessary delays.

The goal is to make municipal grievance redressal more efficient, transparent,
and accountable.

---

## ✨ Key Features

### 👤 1. Citizen Module

Empowers citizens to report and monitor civic issues.

- **User Authentication:** Secure registration and login.
- **Complaint Registration:** Submit complaints with relevant details.
- **Multiple Complaint Categories:** Select from predefined civic issue
  categories.
- **Image Upload:** Attach photographs as evidence of the reported issue.
- **Location Selection:** Specify the complaint location using map-based
  location selection or manual input.
- **Complaint Tracking:** Monitor the status and progress of submitted
  complaints.
- **Complaint History:** View previously submitted complaints.
- **Status Updates:** Stay informed about complaint progress.
- **Profile Management:** Manage personal account information.
- **Contact & Support:** Submit queries through the contact module.

### 🧑‍💼 2. Municipal Staff Module

Provides municipal employees with tools to manage assigned complaints.

- View complaints assigned to them.
- Access complaint details, descriptions, images, and locations.
- Update complaint progress and status.
- Manage ongoing and pending complaints.
- Update resolution information.
- Track assigned tasks and their deadlines.
- Work towards resolving complaints within the specified SLA.

### 🛡️ 3. Admin Dashboard

A centralized dashboard for monitoring and managing the entire grievance
redressal system.

**Dashboard Analytics:**

- Total registered complaints.
- Unassigned complaints.
- Complaints currently in progress.
- Successfully resolved complaints.
- Complaints approaching their SLA deadlines.
- Complaints exceeding their SLA deadlines.

**Administrative Capabilities:**

- Manage complaints across departments.
- Assign complaints to appropriate staff members.
- Manage municipal staff accounts.
- Manage departments.
- Monitor complaint resolution performance.
- Track SLA compliance.
- Monitor escalated complaints.
- Manage administrative profile information.

### ⏱️ 4. SLA & Escalation Management

One of the important modules of Caravan Chronicle.

The Service Level Agreement (SLA) mechanism defines the maximum time allowed to
resolve a complaint based on its category or priority.

**SLA Monitoring:**

- Define resolution deadlines for complaints.
- Monitor remaining resolution time.
- Identify complaints approaching their deadlines.
- Identify overdue complaints.
- Track SLA compliance.

Add any other environment variables required by your existing backend
configuration.

When a complaint is not resolved within its predefined SLA, it can be escalated
to a higher authority.

Typical escalation hierarchy:

1. **Level 1 – Assigned Staff:** The complaint is initially handled by the
   responsible municipal employee.
2. **Level 2 – Department Head:** Unresolved complaints can be escalated to the
   respective department head.
3. **Level 3 – Higher Authority/Admin:** Further delays can trigger escalation
   to higher administrative authorities.

This mechanism promotes accountability and ensures that unresolved complaints
receive appropriate attention.

### 🏢 5. Department Management

- Organize complaints according to municipal departments.
- Categorize complaints based on the type of civic issue.
- Assign complaints to the appropriate department.
- Support department-wise complaint monitoring.
- Improve coordination between municipal teams.

### 📍 6. Location-Based Complaint Reporting

- Allow citizens to specify the location of a civic issue.
- Support location selection through OpenStreetMap/Nominatim.
- Allow manual location entry.
- Help municipal authorities identify where action is required.

### 📸 7. Image Upload & Evidence Management

- Upload complaint-related photographs.
- Support JPG, JPEG, and PNG formats.
- Validate file size (maximum 5 MB).
- Store uploaded images using Cloudinary.
- Associate photographic evidence with individual complaints.

### 📧 8. Email & Authentication

- Secure password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control.
- Email functionality using Nodemailer.
- Password recovery and reset functionality.

---

## 🔄 Complaint Management Workflow

The general complaint lifecycle follows this process:

```text
       CITIZEN
          |
          v
   Register / Login
          |
          v
   Submit Complaint
          |
          v
Select Category & Location
          |
          v
    Upload Evidence
          |
          v
 Complaint Registered
          |
          v
Department Assignment
          |
          v
   Staff Assignment
          |
          v
  Complaint In Progress
          |
          v
    SLA Monitoring
          |
    +-----+------+
    |            |
 Within SLA   SLA Exceeded
    |            |
    v            v
Resolution   Escalation
    |            |
    |       Higher Authority
    |            |
    +-----+------+
          |
          v
    Complaint Resolved
          |
          v
   Status Updated
```

---

## ⏱️ SLA & Escalation Management

The platform monitors complaints against their respective resolution deadlines.

The admin dashboard provides an overview of complaints requiring attention.

**Illustrative dashboard indicators:**

| Metric                       | Count |
| ---------------------------- | ----: |
| Total Complaints             |   523 |
| Unassigned Complaints        |    32 |
| In Progress                  |   178 |
| Resolved                     |   213 |
| Action Required – Unassigned |    12 |
| Approaching SLA Deadline     |     5 |
| SLA Exceeded                 |     3 |

These figures represent sample dashboard data.

---

## 🛠️ Technology Stack

### Frontend

- React.js
- Vite
- Tailwind CSS
- JavaScript

### Backend

- Node.js
- Express.js
- RESTful APIs

### Database

- MongoDB
- MongoDB Atlas
- Mongoose

### Authentication & Security

- JSON Web Tokens (JWT)
- bcryptjs

### Cloud & Integrations

- Cloudinary – Image storage and management
- Nodemailer – Email notifications
- OpenStreetMap / Nominatim – Location services

### Development Tools

- Visual Studio Code
- Git & GitHub
- Postman
- MongoDB Atlas

| Method  | Endpoint                        | Description                                      |
| ------- | ------------------------------- | ------------------------------------------------ |
| `GET`   | `/api/admin/notifications`      | Get the latest 10 notifications and unread count |
| `PATCH` | `/api/admin/notifications/read` | Mark all notifications as read                   |

Both endpoints require an admin token. Complaint submissions, status changes,
and complaints that exceed an active department SLA with system notifications
enabled create admin notifications.

The project is organized into separate frontend and backend applications.

```text
The-Caravan-Chronicle/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── citizen/
│   │   │   ├── admin/
│   │   │   └── staff/
│   │   ├── App.jsx
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── routes/
│   │   ├── auth/
│   │   ├── contact/
│   │   ├── dashboard/
│   │   └── complaints/
│   ├── models/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   ├── package.json
│   └── ...
│
└── README.md
```

---

## 👨‍💼 Staff API

| Method   | Endpoint                | Description               |
| -------- | ----------------------- | ------------------------- |
| `GET`    | `/api/staff`            | Get all staff             |
| `GET`    | `/api/staff/:id`        | Get staff details         |
| `POST`   | `/api/staff`            | Add staff                 |
| `PUT`    | `/api/staff/:id`        | Edit staff                |
| `PATCH`  | `/api/staff/:id/status` | Activate/deactivate staff |
| `DELETE` | `/api/staff/:id`        | Delete staff              |

Staff management routes are protected using admin authentication.

---

## ⚙️ Installation & Setup

Follow these steps to run Caravan Chronicle locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Shalini-chaurasiya/The-Caravan-Chronicle.git
```

### 2. Navigate to the Project

```bash
cd The-Caravan-Chronicle
```

### 3. Set Up the Backend

```bash
cd backend
npm install
```

Configure the backend environment variables and start the server:

```bash
npm run dev
```

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 5. Access the Application

Open the local URL provided by Vite in your browser.

The frontend and backend should both be running for the application to work
correctly.

---

## 🔐 Environment Variables

Create a `.env` file in the backend directory and configure the required
credentials.

Example configuration:

````env
PORT=3000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

```text
          ┌──────────────────┐
          │     Citizen      │
          └────────┬─────────┘
                   │
                   ▼
          Submit Complaint
                   │
                   ▼
          ┌──────────────────┐
          │     Backend      │
          │  Node + Express  │
          └────────┬─────────┘
                   │
                   ▼
          ┌──────────────────┐
          │     MongoDB      │
          └────────┬─────────┘
                   │
                   ▼
          ┌──────────────────┐
          │  Admin Dashboard │
          └────────┬─────────┘
                   │
    ┌──────────────┼──────────────┐
    ▼              ▼              ▼
Complaints       Staff        Departments
    │              │
    └──────────────┼──────────────┘
                   ▼
          Complaint Assignment
                   │
                   ▼
             Status Update
                   │
                   ▼
             Resolution
````

**Important:**

- Replace the example values with your actual credentials.
- Never commit `.env` files or expose API keys and secrets publicly.
- Ensure the variable names match those used in your backend configuration.

---

## 🧩 Core Modules

| Module                 | Responsibility                              |
| ---------------------- | ------------------------------------------- |
| Authentication         | User registration, login and authorization  |
| Citizen Dashboard      | Complaint submission and tracking           |
| Staff Dashboard        | Assigned complaint management               |
| Admin Dashboard        | Centralized monitoring and administration   |
| Complaint Management   | Registration, categorization and assignment |
| Department Management  | Department-wise complaint organization      |
| SLA Management         | Deadline monitoring and compliance          |
| Escalation Management  | Handling overdue complaints                 |
| Location Services      | Geographic complaint identification         |
| Cloudinary Integration | Complaint image storage                     |
| Email Services         | Email communication and password recovery   |

---

## 🔮 Future Enhancements

Potential improvements to make the platform more intelligent and scalable:

- AI-powered complaint categorization.
- Automatic priority detection based on complaint severity.
- Real-time notifications for complaint status changes.
- Advanced geographical visualization of complaints.
- Interactive analytics and department performance reports.
- Citizen feedback and complaint rating system.
- Mobile application for citizens and municipal staff.
- Advanced SLA prediction and escalation analytics.

---

## 🎯 Project Objective

Caravan Chronicle aims to bridge the gap between citizens and municipal
authorities by digitizing the civic grievance redressal process.

By combining centralized complaint management, role-based access, location-based
reporting, SLA monitoring, and escalation mechanisms, the platform strives to
create a more transparent, responsive, and accountable municipal administration
system.

---

## 👩‍💻 Developed By

**Shalini Chaurasiya | Astha Singh | Vaishnavi Gupta | Usha Kumari**

**Shalini Chaurasiya** | **Vaishnavi Gupta** | **Astha Singh** | **Usha Kumari**

B.Tech — Electronics & Communication Engineering\
MNNIT Allahabad / Prayagraj

---

⭐ If you find this project interesting, consider giving the repository a star!

If you find this project useful, consider giving the repository a ⭐ on GitHub.
So this is the end of the project so next So this is the last of the project
Added new changes
