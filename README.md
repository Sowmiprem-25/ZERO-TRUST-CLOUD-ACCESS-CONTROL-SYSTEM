# Zero-Trust Cloud Access Control System (CACS)

A secure, role-based cloud access control demonstration platform utilizing **Zero-Trust architecture principles**. This repository implements User Authentication, continuous Policy Engine verification (ABAC/CBAC), granular Role-Based Access Control (RBAC), and automated Security & Audit Logging.

---

## 📁 Repository Structure

The project is structured into frontend and backend components as shown below:

```text
INFOZIANT/
├── ZERO TRUST CLOUD ACCESS CONTROL SYSTEM.pdf   # System documentation and slides
├── ZERO TRUST CLOUD ACCESS CONTROL SYSTEM.pptx  # Presentation slides
├── zero-trust-auth-module/
│   ├── client/                                  # Frontend Static Files
│   │   ├── login.html                           # User Login
│   │   ├── register.html                        # User Registration
│   │   ├── dashboard.html                       # General routing page
│   │   ├── cloud-dashboard.html                 # Main Cloud Services view
│   │   ├── files.html                           # Cloud File Storage panel (ABAC-protected)
│   │   ├── database.html                        # Cloud Database terminal panel (RBAC-protected)
│   │   ├── admin-dashboard.html                 # Admin center
│   │   ├── admin-monitor.html                   # Audit logging activity monitor
│   │   ├── security-dashboard.html              # High-risk security alerts console
│   │   ├── styles.css                           # Glassmorphism styling system
│   │   └── ...                                  # Other specific user role dashboards
│   │
│   └── server/                                  # Express.js Backend
│       ├── config/                              # Database and key configurations
│       ├── controllers/
│       │   └── authController.js                # Auth handlers (JWT, register, login)
│       ├── middleware/
│       │   ├── authMiddleware.js                # JWT protection and RBAC validation
│       │   ├── logMiddleware.js                 # Automatic endpoint activity logger
│       │   └── policyEngine.js                  # Zero-Trust ABAC policy validation engine
│       ├── models/
│       │   ├── userModel.js                     # User Schema (Bcrypt password hashing)
│       │   ├── logModel.js                      # Audit Logs Schema
│       │   └── policyLogModel.js                # Policy Decisions Schema
│       ├── routes/
│       │   ├── authRoutes.js                    # Auth API endpoints
│       │   ├── cloudRoutes.js                   # Secure Cloud assets endpoints
│       │   ├── logRoutes.js                     # Logging API endpoints
│       │   └── resourceRoutes.js                # User/Admin resources
│       ├── .env                                 # Environment configurations
│       └── server.js                            # App entry point
└── package.json                                 # Top-level configuration package
```

---

## 🛡️ Core Security Features & Architecture

This application models state-of-the-art Zero-Trust guidelines:

1. **Authentication Layer**: Token-based security using **JSON Web Tokens (JWT)**. Passwords are securely hashed with **bcryptjs** (using a salt factor of 12) before persistence.
2. **Granular RBAC**: Assigns distinct execution contexts for `admin`, `user`, and `guest` roles, locking pages and REST endpoints to specific clearance levels.
3. **Dynamic Policy Engine (ABAC & CBAC)**: Every request to protected cloud resources is evaluated on-the-fly:
   * **Context**: Checks for contextual factors like night maintenance hours (00:00 - 01:00) during which resources are locked for standard users.
   * **Rule-based**: Dynamically denies guest accounts, limits database access payload for standard users, and grants full clearance to admins.
4. **Audit Logs & Intrusion Detection**:
   * Logs every system action with HTTP status, action type, IP address, and identity.
   * Scans for system alerts: dynamically alerts admins when multiple unauthorized/denied access attempts (`status: 'Denied'`) occur in a short timespan.

---

## 📡 API Routing Reference

All server routes originate under the base URL (e.g., `http://localhost:5000`).

### 🔑 Authentication Routes
| Route | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/register` | `POST` | Public | Registers a new account (default role: `user`). |
| `/login` | `POST` | Public | Authenticates credentials and returns a JWT token. |
| `/api/dashboard` | `GET` | Private (All Roles) | Returns verified session data for the dashboard. |

### 📁 Protected Cloud Resource Routes (Subject to Policy Engine)
| Route | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/cloud/files` | `GET` | Private (ABAC) | Lists secure storage bucket files. |
| `/api/cloud/upload` | `POST` | Private (ABAC) | Uploads simulated files to the cloud bucket. |
| `/api/cloud/database` | `GET` | Private (ABAC/RBAC) | Database records (returns full details for admins, limited details for standard users). |
| `/api/cloud/services` | `GET` | Private (ABAC) | Lists active orchestration cloud services nodes. |

### 📝 Logs & Audits Routes (Admin-restricted)
| Route | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/logs` | `GET` | Private (`admin` only) | Retrieves all audit logs (last 100). |
| `/api/logs/user/:id` | `GET` | Private (`admin` only) | Retrieves logs related to a single user ID. |
| `/api/logs/security-alerts` | `GET` | Private (`admin` only) | Retrieves security alerts generated from denied accesses. |
| `/api/policy/logs` | `GET` | Private (`admin` only) | Lists the dynamic policy decisions history. |

### 👤 Profile & Admin Management Routes
| Route | Method | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/admin/create-user` | `POST` | Private (`admin` only) | Explicitly provisions a user with custom roles. |
| `/api/admin/logs` | `GET` / `POST` | Private (`admin` only) | Retrieves quick admin operational log status. |
| `/api/user/profile` | `GET` | Private (`admin`, `user`) | Fetches active profile metadata. |
| `/api/user/data` | `GET` | Private (`admin`, `user`) | Returns user cloud storage quotas. |
| `/api/public/info` | `GET` | Private (All Roles) | Fetches system uptime and version telemetry. |

---

## 🛠️ Installation & Setup

### Prerequisites
* **Node.js** (v14+ recommended)
* **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### Step 1: Clone and Configure environment
Navigate to the server directory:
```bash
cd zero-trust-auth-module/server
```

Create or verify the `.env` file containing:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/zero_trust_auth
JWT_SECRET=ZeroTrust@SuperSecretKey#2026!
JWT_EXPIRES_IN=1d
```

### Step 2: Install dependencies
Install all required Node modules:
```bash
npm install
```

### Step 3: Run the Server
* **For Production**:
  ```bash
  npm start
  ```
* **For Development** (runs node app with automatic restart via Nodemon):
  ```bash
  npm run dev
  ```

Once running, the backend server will automatically host the static frontend files and you can access the client interface at:
👉 **[http://localhost:5000](http://localhost:5000)**

---

## 📊 Database Models & Structures

### 1. User Schema (`User`)
* `name`: String, required
* `email`: String, unique, lowercase
* `password`: String, hashed (pre-save hook via bcrypt)
* `role`: String enum (`admin`, `user`, `guest`), default `user`
* `createdAt` / `updatedAt`: Timestamps automatically managed by Mongoose

### 2. Audit Log Schema (`Log`)
* `userId`: String (Mongoose ID or 'Anonymous')
* `role`: String (e.g., 'guest', 'user', 'admin')
* `action`: String (e.g., 'User Login', 'Access Cloud Files')
* `resource`: String (URL path requested)
* `ipAddress`: String (Origin IP address)
* `status`: String enum (`Allowed`, `Denied`)
* `timestamp`: Date, default `Date.now`

### 3. Policy Log Schema (`PolicyLog`)
* `userEmail`: String (Email of requesting identity)
* `role`: String (Active role)
* `resource`: String (Evaluated capability)
* `action`: String enum (`Allowed`, `Denied`)
* `reason`: String (Detailed engine validation text explaining the outcome)
* `ipAddress`: String
* `timestamp`: Date
