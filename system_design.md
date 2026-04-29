# System Design: PESCE Leave Management System

## 1. Overview
The PESCE Leave Management System is a robust, institutional-grade web application designed to automate faculty leave requests, substitution tracking, and administrative oversight. It leverages the MERN stack (MongoDB, Express, React, Node.js) to provide a real-time, scalable solution for over 200+ faculty members.

## 2. Architecture
The system follows a **Client-Server architecture** with a decoupled frontend and backend.

### Frontend (React + Vite)
- **State Management:** React Context API (`AuthContext`, `SocketContext`).
- **UI Components:** Custom premium CSS with glassmorphism and modern typography (Inter/Roboto).
- **Icons:** Lucide-React.
- **Charts:** Recharts for dynamic analytics.
- **Exports:** jsPDF and SheetJS (XLSX) for reporting.

### Backend (Node.js + Express)
- **API Style:** RESTful API.
- **Authentication:** JWT (JSON Web Tokens) with Role-Based Access Control (RBAC).
- **Real-time:** Socket.io for instant substitution alerts and conflict notifications.
- **Automation:** Node-Cron for scheduled report generation and database maintenance.

### Database (MongoDB Atlas)
- **NoSQL Schema:** Document-based storage optimized for quick aggregation queries (Analytics).

---

## 3. Data Models

### User Model
Stores identity and leave balances.
- `role`: [Faculty, HOD, Principal]
- `department`: (e.g., Computer Science, MBA)
- `leaveBalance`: { casual: Number, sick: Number }
- `profilePicture`: URL string.

### Leave Model
Tracks the lifecycle of a request.
- `faculty`: Reference to User.
- `adjustments`: Array of substitutions (Time slot, class, substitute faculty).
- `status`: [Pending, Approved_by_HOD, Final_Approved, Rejected].
- `documentUrl`: Path to uploaded medical certificates.

### Holiday Model
- `date`: Unique Date.
- `description`: String.

---

## 4. Key Workflows

### A. Leave Application & Substitution
1. Faculty applies for leave, specifying dates and types.
2. If classes are scheduled, Faculty must assign **substitute faculty** for each slot.
3. Substitutes receive a request; if they **decline**, a real-time alert is fired to the Principal's dashboard via WebSockets to highlight a potential "Academic Conflict."

### B. Approval Hierarchy
1. **HOD Level:** HOD reviews departmental requests. Upon approval, the faculty's **leave balance is immediately deducted** to ensure data integrity for overlapping requests.
2. **Principal Level:** Principal provides final oversight. If the Principal rejects a previously approved HOD request, the system automatically **refunds** the deducted days to the faculty member.

### C. Analytics Engine
- Uses MongoDB **Aggregation Pipelines** to calculate real-time statistics.
- HODs see individual faculty usage.
- Principal sees a categorized "Global View" of all 13+ departments.

---

## 5. Automation & Specialized Tools

### PESCE Scraper (`scrapePESCE.js`)
- Uses `Axios` and `Cheerio` to crawl the official college website.
- Automatically maps HODs and Faculty to the database, ensuring the system is populated with real institutional data.

### Email Notification Service (`utils/sendEmail.js`)
- Integrated with `Nodemailer`.
- Triggers emails on application (to HOD) and on status change (to Faculty).

### Multi-Format Reporting
- Generates professional PDF reports with auto-tables.
- Generates Excel spreadsheets for administrative filing.

---

## 6. Security Measures
- **Password Security:** Salted hashing using `bcryptjs`.
- **Route Protection:** Middleware verifies JWT signatures on every request.
- **RBAC:** A specialized `authorizeRoles` middleware ensures that Faculty cannot access HOD reports, and HODs cannot modify institution-wide Holiday settings.
