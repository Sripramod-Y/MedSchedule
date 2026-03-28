# 🏥 MediBook — Hospital Appointment Booking System

A full-stack MERN application with role-based access for **Patients**, **Doctors**, and **Admins**.

---

## 📁 Project Structure

```
hospital-app/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   ├── appointmentController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── doctors.js
│   │   ├── appointments.js
│   │   └── admin.js
│   ├── utils/
│   │   ├── sendEmail.js
│   │   └── reminderCron.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── context/AuthContext.js
    │   ├── utils/api.js
    │   ├── components/common/Navbar.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── patient/
    │   │   │   ├── Dashboard.js
    │   │   │   ├── BookAppointment.js
    │   │   │   └── MyAppointments.js
    │   │   ├── doctor/
    │   │   │   ├── Dashboard.js
    │   │   │   ├── Profile.js
    │   │   │   └── Appointments.js
    │   │   └── admin/
    │   │       ├── Dashboard.js
    │   │       ├── Users.js
    │   │       └── Appointments.js
    │   ├── App.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

---

## 🚀 Features

| Role    | Features |
|---------|----------|
| Patient | Register/Login · Browse doctors · Book appointments · View/cancel appointments · Email confirmation |
| Doctor  | Dashboard with today's schedule · View/confirm/complete/cancel appointments · Edit profile & availability |
| Admin   | View system stats · Manage all users · Monitor all appointments |

**Email Features (Nodemailer)**
- ✅ Booking confirmation email sent immediately after booking
- ⏰ Reminder email sent automatically 1 hour before appointment (via cron job, runs every minute)

---

## 🍃 Step 1 — Create a MongoDB Atlas Cluster

1. Go to **[https://cloud.mongodb.com](https://cloud.mongodb.com)** and sign up / log in.

2. Click **"Build a Database"** → Choose **"M0 Free"** (free tier).

3. Select a cloud provider and region (e.g., AWS / Mumbai for India).

4. Name your cluster (e.g., `HospitalCluster`) → Click **"Create"**.

5. **Create a Database User:**
   - Go to **Security → Database Access** → **Add New Database User**
   - Username: e.g., `hospitalAdmin`
   - Password: generate a strong password (save it!)
   - Role: **Atlas Admin** (or `readWriteAnyDatabase`)
   - Click **Add User**

6. **Allow Network Access:**
   - Go to **Security → Network Access** → **Add IP Address**
   - Click **"Allow Access from Anywhere"** (0.0.0.0/0) for development
   - For production, add your specific server IP

7. **Get your Connection String:**
   - Go to **Database → Connect** → **Connect your application**
   - Select **Node.js** driver
   - Copy the URI — it looks like:
     ```
     mongodb+srv://hospitalAdmin:<password>@hospitalcluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```
   - Replace `<password>` with your actual password
   - Add the database name: replace `/?retryWrites` with `/hospitalDB?retryWrites`

8. Paste the final URI into your `.env` file as `MONGO_URI`.

---

## ⚙️ Step 2 — Local Setup

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your values
npm install
npm run dev       # runs on http://localhost:5000
```

### Create the first Admin user
After starting the backend, register a user normally, then open MongoDB Atlas
→ Browse Collections → hospitalDB → users → find your user → change `role` from `"patient"` to `"admin"`.

Or use this one-time script in your backend folder:
```bash
# create-admin.js (run once)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI).then(async () => {
  await User.create({ name: 'Admin', email: 'admin@hospital.com', password: 'admin123', role: 'admin' });
  console.log('Admin created'); process.exit(0);
});
```
```bash
node create-admin.js
```

### Frontend

```bash
cd frontend
npm install
npm start         # runs on http://localhost:3000
```

---

## 📧 Gmail App Password Setup (Nodemailer)

1. Go to **[myaccount.google.com](https://myaccount.google.com)**
2. Enable **2-Step Verification** (required)
3. Go to **Security → App Passwords**
4. Select app: **Mail**, device: **Other** → type "MediBook" → click **Generate**
5. Copy the 16-character password → paste as `EMAIL_PASS` in `.env`
6. Set `EMAIL_USER` to your Gmail address

---

## ☁️ Step 3 — Deploy Backend to Azure App Service

### Prerequisites
- [Azure account](https://portal.azure.com) (free tier available)
- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed
- [Node.js](https://nodejs.org) installed locally

---

### Option A — Deploy via Azure CLI (recommended)

**1. Login to Azure**
```bash
az login
```

**2. Create a Resource Group**
```bash
az group create --name HospitalRG --location eastus
```

**3. Create an App Service Plan (Free tier)**
```bash
az appservice plan create \
  --name HospitalPlan \
  --resource-group HospitalRG \
  --sku F1 \
  --is-linux
```

**4. Create the Web App**
```bash
az webapp create \
  --name medibook-backend \
  --resource-group HospitalRG \
  --plan HospitalPlan \
  --runtime "NODE:18-lts"
```
> Note: `medibook-backend` must be globally unique. Your URL will be:
> `https://medibook-backend.azurewebsites.net`

**5. Set Environment Variables on Azure**
```bash
az webapp config appsettings set \
  --name medibook-backend \
  --resource-group HospitalRG \
  --settings \
    MONGO_URI="mongodb+srv://hospitalAdmin:yourpassword@hospitalcluster.xxxxx.mongodb.net/hospitalDB?retryWrites=true&w=majority" \
    JWT_SECRET="your_super_secret_jwt_key" \
    JWT_EXPIRE="7d" \
    EMAIL_HOST="smtp.gmail.com" \
    EMAIL_PORT="587" \
    EMAIL_USER="your_gmail@gmail.com" \
    EMAIL_PASS="your_app_password" \
    EMAIL_FROM="HospitalApp <your_gmail@gmail.com>" \
    CLIENT_URL="https://your-frontend-url.com" \
    NODE_ENV="production"
```

**6. Deploy the backend code**
```bash
cd backend
zip -r backend.zip . --exclude "node_modules/*" --exclude ".env"

az webapp deployment source config-zip \
  --name medibook-backend \
  --resource-group HospitalRG \
  --src backend.zip
```

**7. Verify deployment**
```bash
az webapp browse --name medibook-backend --resource-group HospitalRG
# Opens: https://medibook-backend.azurewebsites.net
# Should show: {"message":"Hospital API is running"}
```

---

### Option B — Deploy via GitHub Actions (CI/CD)

**1. Push your `backend/` folder to a GitHub repo**

**2. In Azure Portal:**
   - Go to your Web App → **Deployment Center**
   - Source: **GitHub** → Authorize → Select repo and branch
   - Azure auto-generates a GitHub Actions workflow

**3. The generated `.github/workflows/azure-webapps-node.yml` will auto-deploy on every push to `main`.**

---

### Add `web.config` for Azure IIS routing (important!)

Create `backend/web.config`:
```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <handlers>
      <add name="iisnode" path="server.js" verb="*" modules="iisnode"/>
    </handlers>
    <rewrite>
      <rules>
        <rule name="NodeInspector" patternSyntax="ECMAScript" stopProcessing="true">
          <match url="^server.js\/debug[\/]?" />
        </rule>
        <rule name="StaticContent">
          <action type="Rewrite" url="public{REQUEST_URI}"/>
        </rule>
        <rule name="DynamicContent">
          <conditions>
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="True"/>
          </conditions>
          <action type="Rewrite" url="server.js"/>
        </rule>
      </rules>
    </rewrite>
    <security>
      <requestFiltering>
        <hiddenSegments>
          <remove segment="bin"/>
        </hiddenSegments>
      </requestFiltering>
    </security>
    <httpErrors existingResponse="PassThrough" />
  </system.webServer>
</configuration>
```

---

## 🌐 Deploy Frontend to Azure Static Web Apps

**1. Build the React app**
```bash
cd frontend
# Update src/utils/api.js baseURL to your Azure backend URL:
# baseURL: 'https://medibook-backend.azurewebsites.net/api'
npm run build
```

**2. Create Static Web App**
```bash
az staticwebapp create \
  --name medibook-frontend \
  --resource-group HospitalRG \
  --source https://github.com/yourusername/yourrepo \
  --location "East US 2" \
  --branch main \
  --app-location "/frontend" \
  --output-location "build"
```

Or simply use **[Vercel](https://vercel.com)** or **[Netlify](https://netlify.com)** for the frontend — drag and drop the `build/` folder.

---

## 🔑 API Endpoints Reference

```
POST   /api/auth/register          Register (patient/doctor)
POST   /api/auth/login             Login
GET    /api/auth/me                Get current user

GET    /api/doctors                List all active doctors (public)
GET    /api/doctors/:id            Single doctor (public)
GET    /api/doctors/:id/slots?date=YYYY-MM-DD   Available slots
GET    /api/doctors/profile/me     Doctor's own profile [doctor]
PUT    /api/doctors/profile/me     Update profile [doctor]
GET    /api/doctors/appointments/me  Doctor's appointments [doctor]

POST   /api/appointments           Book appointment [patient]
GET    /api/appointments/me        Patient's appointments [patient]
PATCH  /api/appointments/:id/cancel  Cancel appointment [patient]
PATCH  /api/appointments/:id/status  Update status [doctor]

GET    /api/admin/stats            System stats [admin]
GET    /api/admin/users            All users [admin]
DELETE /api/admin/users/:id        Delete user [admin]
GET    /api/admin/appointments     All appointments [admin]
PATCH  /api/admin/doctors/:id/toggle  Toggle doctor active [admin]
```

---

## 🛡️ Environment Variables (.env)

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/hospitalDB?retryWrites=true&w=majority
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16char_app_password
EMAIL_FROM=MediBook <your_gmail@gmail.com>
CLIENT_URL=http://localhost:3000
```
