# 🩸 LifeLine – Blood Donation & Management Platform

**LifeLine** is a full-stack MERN application designed to connect patients, blood donors, and blood banks through a centralized blood donation and management platform.

The platform simplifies blood requests, donor coordination, blood bank inventory management, and donation tracking through role-based dashboards and location-based search.

---

##  Problem Statement

During medical emergencies, finding compatible blood donors and checking blood availability can be challenging and time-consuming.

LifeLine aims to simplify this process by providing a centralized platform where patients can find nearby donors and blood banks, donors can respond to requests, and blood banks can manage their available blood inventory.

---

##  Key Features

###  Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcryptjs.
- HTTP-only cookie-based authentication.
- Role-based access control.
- Protected routes and dashboards.

###  Patient Module
- Create and manage blood requests.
- Specify blood group, required units, hospital details, urgency, and required date.
- View and manage submitted requests.
- Cancel blood requests.
- Search nearby eligible blood donors.
- Search nearby blood banks based on blood group availability.
- View donor responses.
- Confirm donation completion.
- Track blood request progress through a timeline.

###  Donor Module
- Create and update donor profiles.
- Manage donor availability.
- View incoming blood requests.
- Accept or reject blood requests.
- View donation statistics.
- Access donation history.
- Receive notifications about relevant blood requests.

### Blood Bank Module
- Register as a blood bank.
- Submit registration details for admin verification.
- Manage blood inventory.
- Update available units for different blood groups.
- View verification and account status.

###  Admin Module
- View and manage registered donors.
- Verify donor accounts.
- Manage donor account status.
- View registered blood banks.
- Approve or reject blood bank verification requests.
- Activate or deactivate blood bank accounts.

###  Notification System
- Notifications for new blood requests.
- Donor response notifications.
- Donation completion notifications.
- Blood request cancellation notifications.
- Read and unread notification management.

###  Location-Based Search
- Find nearby eligible donors.
- Search nearby verified blood banks.
- Geospatial queries using MongoDB.
- Location-based matching within a defined search radius.

### Blood Request Tracking
- Track blood request status.
- View donor acceptance and rejection events.
- Monitor completed and remaining units.
- View request activity through a chronological timeline.

---

##  User Roles

LifeLine supports four user roles:

| Role | Responsibilities |
|---|---|
| Patient | Create blood requests, find donors and blood banks, track requests |
| Donor | Manage donor profile, respond to requests, maintain donation history |
| Blood Bank | Register blood bank and manage blood inventory |
| Admin | Verify donors and blood banks and manage accounts |

---

## 🛠️ Tech Stack

### Frontend
- React 19
- Vite
- React Router DOM
- Axios
- Lucide React
- Socket.IO Client

### Backend
- Node.js
- Express.js 5
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- Cookie Parser
- CORS
- dotenv

### Development Tools
- Git
- GitHub
- Visual Studio Code
- Nodemon

---

## Project Architecture

LifeLine follows a client-server architecture.

```text
LifeLine/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   └── package.json
│
└── README.md
```

### Application Workflow

1. Users register and log in according to their roles.
2. Patients create blood requests.
3. Eligible nearby donors receive relevant requests.
4. Donors accept or reject requests.
5. Patients can track donor responses and confirm completed donations.
6. Blood banks maintain their blood inventory.
7. Patients can search nearby blood banks for available blood units.
8. Admins verify donors and blood banks.

---
## 📸 Application Screenshots
###1. User Registration
<img width="1812" height="827" alt="Screenshot 2026-12-20 184321" src="https://github.com/user-attachments/assets/4bb9848d-0245-46b2-a6dc-622554ddc859" />



###2. Patient Dashboard
<img width="1825" height="722" alt="Screenshot 2026-12-20 184109" src="https://github.com/user-attachments/assets/cf31db28-6d8d-4a5e-99a9-b85cc80acf37" />
<img width="1752" height="568" alt="Screenshot 2026-12-20 184251" src="https://github.com/user-attachments/assets/84bd7d95-65d1-472d-9cf5-4094e3090947" />

<img width="1827" height="713" alt="Screenshot 2026-12-20 184128" src="https://github.com/user-attachments/assets/2b0b5829-860d-416f-ae8e-c689e93167be" />




###3. Donor Dashboard
<img width="1817" height="965" alt="image" src="https://github.com/user-attachments/assets/209fa409-a597-4700-ad56-799d139c063f" />
<img width="1820" height="941" alt="image" src="https://github.com/user-attachments/assets/a4bad612-ba28-4f11-bb3e-180f25ff6f74" />




###4. Blood Bank Dashboard
<img width="1822" height="858" alt="image" src="https://github.com/user-attachments/assets/9c6dda75-4b30-4c2c-8792-487cb3601bae" />
<img width="1826" height="602" alt="image" src="https://github.com/user-attachments/assets/60094c6d-626a-402c-89f5-c2c689acce52" />



###5. Admin Dashboard
<img width="1820" height="803" alt="image" src="https://github.com/user-attachments/assets/67321c89-367b-42fa-b20e-8234fa20a101" />
<img width="1810" height="707" alt="image" src="https://github.com/user-attachments/assets/acc216dd-adf8-4596-b66c-09d491a3d852" />


###6. Nearby Blood Bank Search
<img width="1783" height="617" alt="image" src="https://github.com/user-attachments/assets/9ab6576d-f4de-4b42-9d10-6b2c7a146ed4" />
<img width="1781" height="630" alt="image" src="https://github.com/user-attachments/assets/b628f787-fb7a-46d4-b6e9-45a2742b7fc6" />



##  Installation & Setup

Follow these steps to run LifeLine locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/dpk2023/LifeLine.git
```

```bash
cd LifeLine
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend directory.

Add the following environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

---

##  Environment Variables

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |


---

##  API Modules

The backend exposes REST API modules for the following functionalities:

| Module | Base Route | Description |
|---|---|---|
| Authentication | `/api/auth` | User authentication |
| Donors | `/api/donors` | Donor profiles and nearby donor search |
| Blood Requests | `/api/blood-requests` | Blood request management and tracking |
| Blood Banks | `/api/blood-banks` | Blood bank registration and management |
| Blood Inventory | `/api/blood-inventory` | Inventory management and availability search |
| Notifications | `/api/notifications` | Notification management |
| Admin | `/api/admin` | Administrative operations |

All protected endpoints require valid authentication and appropriate role permissions.

---

##  Security

LifeLine incorporates several security practices:

- Password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- Role-based authorization.
- Environment variables for sensitive configuration.
- User account status validation.

---

## Future Enhancements

Potential improvements for future development:

- Real-time notifications using WebSockets.
- Deployment with cloud hosting.
- Advanced analytics and reporting dashboard.
- Improved automated testing.
- Enhanced emergency blood request coordination.
- Additional notification delivery channels.

---
## AI Development Experience – Code0

During the development of LifeLine, I used Code0, an AI-powered VS Code extension, as a development assistant to support different stages of the application development process.
Code0 helped me understand existing code, explore implementation approaches, generate suggestions, and identify potential issues during development.
I used AI assistance while working on backend APIs, frontend components, database integration, and debugging. However, I reviewed the generated suggestions, made necessary modifications, and independently verified the implementation through application testing.
The primary goal was to use AI as a productivity tool while maintaining control over the application's architecture, implementation decisions, and overall functionality.

## Specific Development Activities Where Code0 Helped
### 1. Backend API Development
Used Code0 to explore API implementation approaches and understand backend route and controller structure.
### 2. Authentication and Authorization
Used AI assistance to understand JWT-based authentication, protected routes, and role-based access control.
### 3. Frontend Component Development
Used Code0 to explore React component structure and implementation approaches for dashboard interfaces.
### 4. Database Integration
Used AI assistance to understand MongoDB and Mongoose schema design and database operations.
### 5. Debugging and Code Refactoring
Used Code0 to investigate potential errors, understand code issues, and explore possible improvements. Changes were reviewed and tested independently.

