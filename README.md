# 🩸 LifeLine – Blood Donation & Management Platform

**LifeLine** is a full-stack MERN application designed to connect patients, blood donors, and blood banks through a centralized blood donation and management platform.

The platform simplifies blood requests, donor coordination, blood bank inventory management, and donation tracking through role-based dashboards and location-based search.

---

## 📌 Problem Statement

During medical emergencies, finding compatible blood donors and checking blood availability can be challenging and time-consuming.

LifeLine aims to simplify this process by providing a centralized platform where patients can find nearby donors and blood banks, donors can respond to requests, and blood banks can manage their available blood inventory.

---

## ✨ Key Features

### 🔐 Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Secure password hashing using bcryptjs.
- HTTP-only cookie-based authentication.
- Role-based access control.
- Protected routes and dashboards.

### 🏥 Patient Module
- Create and manage blood requests.
- Specify blood group, required units, hospital details, urgency, and required date.
- View and manage submitted requests.
- Cancel blood requests.
- Search nearby eligible blood donors.
- Search nearby blood banks based on blood group availability.
- View donor responses.
- Confirm donation completion.
- Track blood request progress through a timeline.

### 🩸 Donor Module
- Create and update donor profiles.
- Manage donor availability.
- View incoming blood requests.
- Accept or reject blood requests.
- View donation statistics.
- Access donation history.
- Receive notifications about relevant blood requests.

### 🏦 Blood Bank Module
- Register as a blood bank.
- Submit registration details for admin verification.
- Manage blood inventory.
- Update available units for different blood groups.
- View verification and account status.

### 🛡️ Admin Module
- View and manage registered donors.
- Verify donor accounts.
- Manage donor account status.
- View registered blood banks.
- Approve or reject blood bank verification requests.
- Activate or deactivate blood bank accounts.

### 🔔 Notification System
- Notifications for new blood requests.
- Donor response notifications.
- Donation completion notifications.
- Blood request cancellation notifications.
- Read and unread notification management.

### 📍 Location-Based Search
- Find nearby eligible donors.
- Search nearby verified blood banks.
- Geospatial queries using MongoDB.
- Location-based matching within a defined search radius.

### 📊 Blood Request Tracking
- Track blood request status.
- View donor acceptance and rejection events.
- Monitor completed and remaining units.
- View request activity through a chronological timeline.

---

## 👥 User Roles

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

## 🏗️ Project Architecture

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

## ⚙️ Installation & Setup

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

## 🔑 Environment Variables

The backend requires the following environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key used for JWT authentication |

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets publicly.

---

## 🔌 API Modules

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

## 🔒 Security

LifeLine incorporates several security practices:

- Password hashing using bcryptjs.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Protected backend routes.
- Role-based authorization.
- Environment variables for sensitive configuration.
- User account status validation.

---

## 🚀 Future Enhancements

Potential improvements for future development:

- Real-time notifications using WebSockets.
- Deployment with cloud hosting.
- Advanced analytics and reporting dashboard.
- Improved automated testing.
- Enhanced emergency blood request coordination.
- Additional notification delivery channels.

---

## 👨‍💻 Author

**Dhruv**

GitHub: [@dpk2023](https://github.com/dpk2023)

Project Repository: [LifeLine](https://github.com/dpk2023/LifeLine)

---

## 📄 License

This project is currently available for educational and portfolio purposes.