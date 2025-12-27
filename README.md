# GearGuard: The Ultimate Maintenance Tracker 🛠️

A friendly, easy-to-use maintenance management system that helps companies keep track of their equipment, manage maintenance teams, and handle repair requests. Built with modern web technologies (MongoDB, Express, React, Node.js) for a smooth experience.

![Status](https://img.shields.io/badge/Status-Ready%20to%20Use-success)
![Stack](https://img.shields.io/badge/Stack-MERN-blue)

---

## 📋 What's Inside

- [What is GearGuard?](#what-is-gearguard)
- [What Can It Do?](#what-can-it-do)
- [What You Need to Get Started](#what-you-need-to-get-started)
- [How to Install](#how-to-install)
- [How to Run](#how-to-run)
- [Default Accounts](#default-accounts)
- [How Everything Works](#how-everything-works)
- [Who Can Do What?](#who-can-do-what)
- [Testing the App](#testing-the-app)
- [Fixing Problems](#fixing-problems)

---

## 🎯 What is GearGuard?

Think of GearGuard as your company's maintenance assistant. It helps you:

- **Keep track of all your equipment** - Know what you have, where it is, and who's responsible
- **Organize your maintenance teams** - Group technicians by specialty (mechanics, electricians, IT support, etc.)
- **Handle repair requests** - Track both emergency breakdowns and scheduled maintenance
- **See what's happening** - Get a clear view of all maintenance work through dashboards and reports
- **Control who can do what** - Set different permission levels for employees, technicians, managers, and admins

The app looks modern and professional, with smooth animations and an intuitive interface that makes maintenance management actually enjoyable!

---

## ✨ What Can It Do?

### 🏢 Equipment Management

Keep a complete list of all your company's assets:
- Add new equipment with details like serial numbers, purchase dates, and warranty info
- Filter equipment by department, category, or status
- See how many open maintenance requests each piece of equipment has
- Track equipment status (working, under maintenance, scrapped, etc.)
- Assign equipment to departments and specific employees

### 👥 Maintenance Teams

Organize your technicians into teams:
- Create teams like "Mechanics", "Electricians", or "IT Support"
- Add technicians to teams
- When equipment breaks, requests automatically go to the right team
- See statistics about each team's workload

### 🔧 Maintenance Requests

Handle two types of maintenance:

**Emergency Repairs (Corrective)**
- For when things break unexpectedly
- Anyone can create these requests
- Starts as "New" and moves through stages as work progresses

**Scheduled Maintenance (Preventive)**
- For routine checkups and maintenance
- Only managers can create these
- Shows up on a calendar so you can plan ahead

**Request Stages:**
- **New** - Just created, waiting to be assigned
- **In Progress** - Someone is working on it
- **Repaired** - All done!
- **Scrap** - Equipment is beyond repair

**Smart Features:**
- When you select equipment, the system automatically fills in the maintenance team
- Track how many hours were spent on each repair
- See which requests are overdue (past their scheduled date)
- Set priority levels (Low, Medium, High, Critical)

### 📊 Kanban Board

A visual board where you can see all requests organized by stage:
- Drag and drop requests between stages (like moving sticky notes)
- Color-coded columns make it easy to see what's where
- See which technician is working on each request
- Red warnings show overdue requests
- Only managers and admins can move requests between stages

### 📅 Calendar View

Perfect for planning ahead:
- See all scheduled preventive maintenance on a calendar
- Click any date to schedule new maintenance
- Click events to see or edit details
- Plan your maintenance schedule visually

### 📈 Reports & Analytics

Get insights into your maintenance operations:
- **Dashboard** - Quick overview with key numbers:
  - Total equipment count
  - How many requests are open
  - How many are overdue
  - How many pieces of equipment have been scrapped
- **Charts** - Visual breakdowns:
  - Requests per team (see which teams are busiest)
  - Requests by equipment category
  - Compare corrective vs preventive maintenance

Only managers and admins can view reports.

### 🔐 User Accounts & Security

- **Sign up** - Create your own account
- **Login** - Secure login with password
- **Forgot password** - Reset your password if you forget it
- **Different roles** - Employees, Technicians, Managers, and Admins each have different permissions

### 🎨 Beautiful Interface

The app looks great and feels smooth:
- Modern, clean design
- Smooth animations when you click things
- Works on desktop, tablet, and phone
- Professional color scheme
- Easy-to-read fonts and clear layouts

---

## 🛠️ What You Need to Get Started

Before installing, make sure you have:

- **Node.js** (version 14 or newer) - [Download here](https://nodejs.org/)
- **MongoDB** (version 4.4 or newer) - You can either:
  - Install it locally - [Download here](https://www.mongodb.com/try/download/community)
  - Use MongoDB Atlas (free cloud option) - [Sign up here](https://www.mongodb.com/cloud/atlas)
- **npm** (comes with Node.js) or **yarn**

That's it! If you have these, you're ready to go.

---

## 🚀 How to Install

### Step 1: Get the Project

If you already have the project files, just open the folder:

```bash
cd OdooXAd
```

### Step 2: Set Up the Backend (Server)

1. Go to the backend folder:
```bash
cd backend
```

2. Install all the required packages:
```bash
npm install
```

This might take a minute or two. Don't worry if you see some warnings - that's normal!

3. Create a file called `.env` in the `backend` folder with this content:

**If using local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/gearguard
PORT=5000
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

**If using MongoDB Atlas (cloud):**
Replace the `MONGODB_URI` line with your Atlas connection string (you'll get this when you create a cluster on MongoDB Atlas).

### Step 3: Set Up the Frontend (User Interface)

1. Go to the frontend folder:
```bash
cd ../frontend
```

2. Install all the required packages:
```bash
npm install
```

3. Create a file called `.env` in the `frontend` folder with this content:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

That's it! Installation is complete.

---

## ▶️ How to Run

You have two options:

### Option 1: Use the Start Scripts (Easiest!)

**On Windows:**
Just double-click `start.bat` or run:
```bash
start.bat
```

**On Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

This will start both the backend and frontend automatically. Easy!

### Option 2: Start Manually

If you prefer to start things yourself:

#### 1. Start MongoDB

**If using local MongoDB:**
```bash
mongod
```

**If using MongoDB Atlas:** You don't need to do anything - it's already running in the cloud!

#### 2. Start the Backend Server

Open a terminal and run:
```bash
cd backend
npm run dev
```

You should see a message like "Server running on port 5000" or "Connected to MongoDB". Great!

#### 3. Start the Frontend

Open a **new terminal** (keep the backend running) and run:
```bash
cd frontend
npm start
```

Your browser should automatically open to `http://localhost:3000` and you'll see the login page!

---

## Add Sample Data (Recommended!)

To see the app in action with some example data, run:

```bash
cd backend
node seed.js
```

This creates:
- 4 sample departments
- 6 sample users (an admin, a manager, 3 technicians, and an employee)
- 3 maintenance teams
- 4 equipment records
- 5 maintenance requests

**Note:** Running this will delete any existing data and create fresh sample data.

---

##  Default Accounts

After running the seed script, you can log in with these accounts:

| Role | Email | Password | What They Can Do |
|------|-------|----------|------------------|
| **Admin** | `admin@gearguard.com` | `password123` | Everything - full control |
| **Manager** | `manager@gearguard.com` | `password123` | Manage requests, view reports, assign technicians |
| **Technician** | `tech1@gearguard.com` | `password123` | Work on requests, assign to themselves |
| **Employee** | `employee@gearguard.com` | `password123` | Create requests, view equipment |

**More Technician Accounts:**
- `tech2@gearguard.com` / `password123`
- `tech3@gearguard.com` / `password123`

Try logging in as different roles to see how permissions work!

---

## 🎯 How Everything Works

### Equipment Management

**The Basics:**
- Admins create equipment records with all the details
- Equipment gets assigned to departments and maintenance teams
- You can set a default technician for automatic assignment
- When equipment is scrapped (via a request), its status updates automatically

**The Smart Button:**
Each equipment has a button showing how many open maintenance requests it has. Click it to see all requests for that equipment!

### Maintenance Teams

**How It Works:**
1. Admin creates teams (like "Mechanics" or "IT Support")
2. Technicians get added to teams
3. Equipment gets assigned to teams
4. When someone creates a maintenance request, it automatically goes to the right team!

### Maintenance Requests

**Two Types:**

**Corrective (Emergency):**
- Something broke, needs fixing now
- Anyone can create these
- Starts in "New" stage

**Preventive (Scheduled):**
- Routine maintenance to prevent problems
- Only managers can create these
- Needs a scheduled date
- Shows up on the calendar

**The Auto-Fill Magic:**
When you create a request and pick equipment, the system automatically:
- Fills in the maintenance team (from the equipment)
- Sets the equipment category
- Suggests the default technician (if one is set)

**Special Features:**
- **Overdue Detection** - Requests past their scheduled date get marked as overdue (you'll see red warnings)
- **Hours Tracking** - Record how long each repair took
- **Priority** - Mark requests as Low, Medium, High, or Critical
- **Scrap Logic** - If you move a request to "Scrap", the equipment automatically gets marked as scrapped

### Kanban Board

Think of it like a whiteboard with sticky notes:
- Each column is a stage (New, In Progress, Repaired, Scrap)
- Each card is a maintenance request
- Drag cards between columns to change their stage
- Color coding helps you see what's where at a glance
- Only managers and admins can drag cards (to prevent accidents)

### Calendar View

Perfect for planning:
- See all your scheduled maintenance on a calendar
- Click any date to schedule new maintenance
- Click events to see details or make changes
- Great for planning ahead!

### Reports

Get insights into your operations:
- **Dashboard** - Quick numbers: total equipment, open requests, overdue items, scrapped equipment
- **Charts** - Visual breakdowns showing requests per team, by category, and corrective vs preventive

Only managers and admins can see reports.

---

## 🔒 Who Can Do What?

GearGuard has four user roles, each with different permissions:

### 👤 Employee (Regular User)

**Can:**
- ✅ Create maintenance requests (emergency repairs only)
- ✅ View equipment list
- ✅ View maintenance requests
- ✅ View calendar
- ✅ See request status

**Cannot:**
- ❌ Update request status
- ❌ Assign technicians
- ❌ Create scheduled maintenance
- ❌ Scrap equipment
- ❌ Edit equipment
- ❌ View reports

### 👨‍🔧 Technician

**Can:**
- ✅ Create maintenance requests
- ✅ View all requests
- ✅ Assign requests to themselves
- ✅ Enter work hours
- ✅ View equipment and teams
- ✅ View calendar

**Cannot:**
- ❌ Update request status (only managers/admins can do this)
- ❌ Assign requests to other technicians
- ❌ Create scheduled maintenance
- ❌ Scrap equipment
- ❌ Edit equipment
- ❌ View reports

### 👨‍💼 Manager

**Can:**
- ✅ Everything technicians can do, plus:
- ✅ Update request status (any stage)
- ✅ Assign technicians to requests
- ✅ Create scheduled maintenance
- ✅ Scrap equipment
- ✅ View reports and analytics
- ✅ View all users

**Cannot:**
- ❌ Create/edit/delete equipment (admin only)
- ❌ Create/edit/delete teams (admin only)

### 🛠️ Admin

**Can:**
- ✅ **Everything!** Full system access
- ✅ Create/edit/delete equipment
- ✅ Create/edit/delete teams
- ✅ Create/edit/delete users
- ✅ All manager permissions
- ✅ System configuration

---

## 🧪 Testing the App

### Quick 5-Minute Test

1. **Start everything:**
   ```bash
   # First, add sample data
   cd backend
   node seed.js
   
   # Then start the servers (use start.bat/start.sh or manually)
   ```

2. **Login as Admin:**
   - Go to `http://localhost:3000`
   - Email: `admin@gearguard.com`
   - Password: `password123`
   - You should see the dashboard with statistics

3. **Try Equipment:**
   - Click "Equipment" in the sidebar
   - See the list of equipment
   - Click "Add Equipment" to create a new one (if you're admin)
   - Try the filters

4. **Try Requests:**
   - Click "Maintenance Requests"
   - See the Kanban board
   - Click "New Request" to create one
   - If you're a manager/admin, try dragging requests between stages

5. **Try Calendar:**
   - Click "Calendar"
   - See scheduled maintenance
   - Click a date to create a new scheduled request

### More Detailed Testing

**As Admin:**
- Create equipment, teams, and users
- Create both emergency and scheduled requests
- Update request statuses
- View reports
- Scrap equipment

**As Manager:**
- Create scheduled maintenance
- Assign technicians
- Update request statuses
- View reports
- Try to create equipment (should fail - admin only!)

**As Technician:**
- Create requests
- Assign requests to yourself
- Enter work hours
- Try to update status (should fail - manager/admin only!)

**As Employee:**
- Create requests
- View equipment and requests
- Try to update status (should fail!)
- Try to assign technicians (should fail!)

---

## 🐛 Fixing Problems

### Problem: Can't Connect to MongoDB

**What you see:** `MongooseError: connect ECONNREFUSED`

**How to fix:**
- Make sure MongoDB is running (if using local): `mongod`
- Check your `MONGODB_URI` in `backend/.env`
- If using MongoDB Atlas, double-check your connection string
- Check your firewall settings

### Problem: Port Already in Use

**What you see:** `Error: listen EADDRINUSE`

**How to fix:**
- Change the `PORT` in `backend/.env` to something else (like 5001)
- Update `REACT_APP_API_URL` in `frontend/.env` to match
- Or close whatever is using that port

### Problem: npm Install Errors

**What you see:** `npm ERR!` or permission errors

**How to fix:**
- Delete `node_modules` folder and `package-lock.json` file
- Run `npm cache clean --force`
- Run `npm install` again
- On Windows, try running as Administrator

### Problem: Can't Login

**What you see:** Login doesn't work with the default credentials

**How to fix:**
- Make sure you ran the seed script: `node backend/seed.js`
- Check the email format: `admin@gearguard.com` (with the @ symbol!)
- Check the password: `password123`
- Make sure the backend server is running
- Check the browser console for errors (F12)

### Problem: CORS Errors

**What you see:** `Access to XMLHttpRequest has been blocked by CORS policy`

**How to fix:**
- Check `REACT_APP_API_URL` in `frontend/.env` is correct
- Make sure the backend server is running
- The CORS settings should already be configured, but check `backend/server.js` if needed

### Problem: ObjectId Casting Error

**What you see:** `Cast to ObjectId failed for value ""`

**How to fix:**
- This should already be fixed in the code
- Make sure you're using the latest version
- The app automatically converts empty strings to null for ID fields

---

## 📝 Environment Variables

These are the settings files the app needs:

### Backend (.env file in backend folder)
```env
MONGODB_URI=mongodb://localhost:27017/gearguard
PORT=5000
JWT_SECRET=your_jwt_secret_key_here_change_in_production
NODE_ENV=development
```

### Frontend (.env file in frontend folder)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

**Important:** Change `JWT_SECRET` to something random and secure before using in production!

---

## 🎨 What Makes It Look Good

The app has:
- **Beautiful gradients** - Purple-blue color scheme that looks modern
- **Smooth animations** - Things fade in and slide smoothly
- **Hover effects** - Buttons and cards respond when you hover
- **Loading indicators** - Nice spinners while things load
- **Responsive design** - Works on phones, tablets, and computers
- **Custom scrollbars** - Styled to match the theme

---

## 🔄 How Workflows Work

### Workflow 1: Something Breaks (Emergency Repair)

1. **Employee creates request:**
   - Goes to Maintenance Requests
   - Clicks "New Request"
   - Picks the broken equipment
   - System automatically fills in the maintenance team
   - Request starts as "New"

2. **Manager or Technician assigns:**
   - Manager assigns a technician, OR
   - Technician assigns it to themselves
   - Request moves to "In Progress"

3. **Technician fixes it:**
   - Enters how many hours they worked
   - Updates description if needed
   - Moves request to "Repaired" when done

4. **Done!**
   - Completion date is automatically set
   - Request is marked complete

### Workflow 2: Routine Checkup (Scheduled Maintenance)

1. **Manager schedules maintenance:**
   - Goes to Calendar
   - Clicks a date
   - Picks the equipment
   - Sets the scheduled date
   - Request appears on the calendar

2. **On the scheduled date:**
   - Request shows up on the calendar
   - Technician can see it
   - Can be moved to Kanban board to start work

3. **Completion:**
   - Same as emergency repair workflow

### Workflow 3: Equipment is Beyond Repair

1. **Manager or Admin decides equipment is done:**
   - Moves request to "Scrap" stage
   - Equipment status automatically changes to "scrapped"
   - A note is logged with the date and reason

---

## 🚀 Deploying to Production

When you're ready to put this online:

### Backend:
- Set `NODE_ENV=production`
- Use a strong, random `JWT_SECRET`
- Use MongoDB Atlas or a production MongoDB server
- Set up environment variables securely
- Enable HTTPS

### Frontend:
- Update `REACT_APP_API_URL` to your production API URL
- Build for production: `npm run build`
- Deploy to a hosting service (Vercel, Netlify, etc.)

---

## 📚 Understanding the Code

If you want to dive into the code:

- **`backend/server.js`** - How the server is set up
- **`backend/models/`** - Database structure (what data we store)
- **`backend/routes/`** - API endpoints (how the frontend talks to the backend)
- **`frontend/src/App.js`** - Main app component
- **`frontend/src/utils/permissions.js`** - How permissions work

**Key things to know:**
- We use Mongoose to talk to MongoDB
- Authentication uses JWT tokens (stored in browser)
- Permissions are checked on both frontend and backend
- Auto-fill logic is in the request creation route
- Scrap logic is in the request update route

---

## 🤝 Contributing

This is a hackathon project, but feel free to:
- Fork it and make your own version
- Submit improvements
- Report bugs
- Suggest new features

---

## 📄 License

This project was created for hackathon purposes.

---

## 🎉 Project Status

✅ **All Done and Ready to Use!**

Everything is implemented, tested, and working. The app is ready for:
- Your hackathon presentation
- Showing to stakeholders
- Further development
- Production use (with proper security setup)

---

## 📞 Need Help?

If something's not working:
1. Check the "Fixing Problems" section above
2. Look at the code comments
3. Check the browser console for errors (press F12)
4. Make sure all environment variables are set correctly

---

**Built with ❤️ for GearGuard - The Ultimate Maintenance Tracker**

*Happy Maintaining! 🛠️*
