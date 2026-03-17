require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();
const PORT = process.env.PORT || 3000;

async function startServer() {
  let MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    console.log('🛠️  No MONGODB_URI found! Starting in-memory MongoDB for local development...');
    const mongoServer = await MongoMemoryServer.create();
    MONGODB_URI = mongoServer.getUri();
  }

  // ─── MongoDB Connection ───────────────────────────────────────────
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected');
    await seedCourses();
  } catch (err) {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  }

  // ─── Middleware ───────────────────────────────────────────────────
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));
  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback_dev_secret_change_in_prod',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: MONGODB_URI,
      touchAfter: 24 * 3600
    }),
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
    }
  }));

  // ─── Routes ──────────────────────────────────────────────────────
  app.use('/', require('./routes/auth'));

  // 404 handler
  app.use((req, res) => {
    res.status(404).render('login', {
      errors: [{ msg: 'Page not found. Please login.' }],
      msg: null
    });
  });

  // Error handler
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something went wrong!');
  });

  // ─── Start Server ─────────────────────────────────────────────────
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

// ─── Seed Sample Courses ──────────────────────────────────────────
async function seedCourses() {
  const Course = require('./models/Course');
  const count = await Course.countDocuments();
  if (count > 0) return;

  const sampleCourses = [
    {
      courseName: 'Introduction to Computer Science',
      courseCode: 'CS101',
      instructor: 'Dr. Alan Turing',
      schedule: 'Mon / Wed / Fri — 9:00 AM',
      credits: 3,
      description: 'Fundamentals of programming, algorithms, and computational thinking.',
      capacity: 40,
      enrolled: 12,
      category: 'Computer Science'
    },
    {
      courseName: 'Data Structures & Algorithms',
      courseCode: 'CS201',
      instructor: 'Prof. Ada Lovelace',
      schedule: 'Tue / Thu — 11:00 AM',
      credits: 4,
      description: 'Arrays, linked lists, trees, graphs, sorting, and searching algorithms.',
      capacity: 35,
      enrolled: 20,
      category: 'Computer Science'
    },
    {
      courseName: 'Web Development',
      courseCode: 'CS301',
      instructor: 'Dr. Tim Berners-Lee',
      schedule: 'Mon / Wed — 2:00 PM',
      credits: 3,
      description: 'HTML, CSS, JavaScript, Node.js, and full-stack web application development.',
      capacity: 30,
      enrolled: 28,
      category: 'Computer Science'
    },
    {
      courseName: 'Calculus I',
      courseCode: 'MATH101',
      instructor: 'Prof. Isaac Newton',
      schedule: 'Daily — 8:00 AM',
      credits: 4,
      description: 'Limits, derivatives, integrals, and the fundamental theorem of calculus.',
      capacity: 50,
      enrolled: 35,
      category: 'Mathematics'
    },
    {
      courseName: 'Linear Algebra',
      courseCode: 'MATH201',
      instructor: 'Dr. Emmy Noether',
      schedule: 'Tue / Thu — 1:00 PM',
      credits: 3,
      description: 'Vectors, matrices, linear transformations, eigenvalues and eigenvectors.',
      capacity: 40,
      enrolled: 18,
      category: 'Mathematics'
    },
    {
      courseName: 'Machine Learning Fundamentals',
      courseCode: 'CS401',
      instructor: 'Dr. Geoffrey Hinton',
      schedule: 'Wed / Fri — 3:00 PM',
      credits: 4,
      description: 'Supervised learning, neural networks, model evaluation, and AI ethics.',
      capacity: 25,
      enrolled: 22,
      category: 'Computer Science'
    },
    {
      courseName: 'Database Management Systems',
      courseCode: 'CS302',
      instructor: 'Prof. Edgar Codd',
      schedule: 'Mon / Wed / Fri — 10:00 AM',
      credits: 3,
      description: 'Relational databases, SQL, NoSQL, normalization, and database design.',
      capacity: 35,
      enrolled: 15,
      category: 'Computer Science'
    },
    {
      courseName: 'Physics I: Mechanics',
      courseCode: 'PHY101',
      instructor: 'Dr. Richard Feynman',
      schedule: 'Tue / Thu — 9:00 AM',
      credits: 4,
      description: 'Kinematics, dynamics, energy, momentum, and rotational mechanics.',
      capacity: 45,
      enrolled: 30,
      category: 'Science'
    }
  ];

  await Course.insertMany(sampleCourses);
  console.log('🌱 Sample courses seeded successfully');
}

startServer();
