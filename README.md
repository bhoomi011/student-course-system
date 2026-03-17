# 🎓 Student Course Registration System

A full-stack web app for student course management with an **animated character UI** — built with Node.js, Express, MongoDB Atlas, and EJS.

---

## ✨ Features

- **Animated 2D Character** — Canvas-drawn character that reacts to form input
  - Covers eyes when typing passwords
  - Happy expression on valid input
  - Typing animation when filling fields
- **Secure Authentication** — bcrypt hashing + Express sessions
- **Course Management** — Browse, enroll, and drop courses
- **Responsive Design** — Works on mobile and desktop
- **Clean Dashboard** — Stats, course grid with search, enrolled table

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB Atlas |
| Templating | EJS |
| Auth | express-session + bcryptjs |
| Animation | Canvas 2D API (custom character) |
| Styling | Pure CSS3 with animations |

---

## 📁 Project Structure

```
student-course-system/
├── public/
│   ├── css/
│   │   ├── auth.css          # Login/Register styles
│   │   └── dashboard.css     # Dashboard styles
│   └── js/
│       ├── character.js      # Animated canvas character
│       ├── register.js       # Register form interactions
│       ├── login.js          # Login form interactions
│       └── dashboard.js      # Dashboard interactivity
├── views/
│   ├── register.ejs          # Registration page
│   ├── login.ejs             # Login page
│   └── dashboard.ejs         # Student dashboard
├── models/
│   ├── User.js               # User schema (name, email, phone, password, courses)
│   └── Course.js             # Course schema (name, instructor, schedule, credits)
├── routes/
│   └── auth.js               # All routes (register, login, dashboard, etc.)
├── server.js                 # Main entry point
├── package.json
├── .env.example
└── .gitignore
```

---

## ⚙️ Environment Variables

Create a `.env` file (copy from `.env.example`):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/student-courses?retryWrites=true&w=majority
SESSION_SECRET=your_64_char_minimum_random_secret_string_here_change_this
NODE_ENV=production
```

---

## 🚀 Local Development

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and session secret

# 3. Start development server
npm run dev   # requires nodemon
# or
npm start

# 4. Visit http://localhost:3000
```

---

## ☁️ MongoDB Atlas Setup

1. **Create account** at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. **Create a free cluster** (M0 Sandbox — free forever)
3. **Create database user:**
   - Go to: Database Access → Add New Database User
   - Username: `studentapp`
   - Password: generate a secure password
   - Role: `readWriteAnyDatabase`
4. **Whitelist IP for Render:**
   - Go to: Network Access → Add IP Address
   - Click **Allow Access from Anywhere** (`0.0.0.0/0`)
5. **Get connection string:**
   - Go to: Clusters → Connect → Connect your application
   - Copy the URI: `mongodb+srv://studentapp:<password>@cluster0.xxxxx.mongodb.net/`
   - Add database name: `...mongodb.net/student-courses?retryWrites=true&w=majority`

---

## 🌐 Render Deployment

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Student Course Registration System"
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

### Step 2: Create Render Web Service

1. Go to [render.com](https://render.com) and sign in
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name:** `student-course-system`
   - **Region:** Choose closest to your users
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

### Step 3: Add Environment Variables

In Render dashboard → Your Service → **Environment**:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `SESSION_SECRET` | A random 64+ character string |
| `NODE_ENV` | `production` |

> 💡 Generate a secure SESSION_SECRET: run `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` in your terminal.

### Step 4: Deploy

Click **Manual Deploy** → **Deploy latest commit**

Your app will be live at: `https://your-app-name.onrender.com`

---

## 📡 API Routes

| Method | Route | Description | Auth Required |
|--------|-------|-------------|---------------|
| GET | `/` | Redirect to register/dashboard | No |
| GET | `/register` | Registration page | No (redirects if logged in) |
| POST | `/register` | Create account | No |
| GET | `/login` | Login page | No (redirects if logged in) |
| POST | `/login` | Authenticate user | No |
| GET | `/dashboard` | Student dashboard | ✅ Yes |
| POST | `/register-course` | Enroll in a course | ✅ Yes |
| POST | `/drop-course` | Drop a course | ✅ Yes |
| GET | `/logout` | Destroy session | No |

---

## 🗄 MongoDB Schemas

### User
```js
{
  name: String,          // Required, min 2 chars
  email: String,         // Required, unique, lowercase
  phone: String,         // Required, validated format
  password: String,      // Hashed with bcrypt (salt 12)
  registeredCourses: [ObjectId],  // refs to Course
  createdAt: Date
}
```

### Course
```js
{
  courseName: String,    // Required
  courseCode: String,    // Required, unique, uppercase
  instructor: String,    // Required
  schedule: String,      // e.g. "Mon / Wed — 9:00 AM"
  credits: Number,       // 1–6
  description: String,
  capacity: Number,      // Default 30
  enrolled: Number,      // Default 0
  category: String,      // Enum
  createdAt: Date
}
```

---

## 🌱 Sample Data

8 courses are automatically seeded on first run:
- Introduction to Computer Science (CS101)
- Data Structures & Algorithms (CS201)
- Web Development (CS301)
- Calculus I (MATH101)
- Linear Algebra (MATH201)
- Machine Learning Fundamentals (CS401)
- Database Management Systems (CS302)
- Physics I: Mechanics (PHY101)

---

## 🎨 Character Animation States

The canvas character reacts to user actions:

| State | Trigger | Character Behavior |
|-------|---------|-------------------|
| `idle` | Page load / no focus | Gentle bob, looks around |
| `typing` | Typing in text fields | Focused expression, arm movement |
| `password` | Password field focused | Covers eyes with hands |
| `happy` | Valid input / submit | Big smile, raised eyebrows |

---

## 🔒 Security Notes

- Passwords hashed with bcrypt (cost factor 12)
- HTTP-only session cookies
- Secure cookies in production
- Sessions stored in MongoDB (not memory)
- Input validation on both client and server
- Form CSRF mitigated via session
- In production, consider adding helmet.js and rate limiting
