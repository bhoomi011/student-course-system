const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Course = require('../models/Course');

// Middleware: require authentication
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    return res.redirect('/login?msg=Please+login+to+continue');
  }
  next();
};

// Middleware: redirect if already logged in
const redirectIfAuth = (req, res, next) => {
  if (req.session.userId) {
    return res.redirect('/dashboard');
  }
  next();
};

// GET /
router.get('/', (req, res) => {
  if (req.session.userId) return res.redirect('/dashboard');
  res.redirect('/register');
});

// GET /register
router.get('/register', redirectIfAuth, (req, res) => {
  res.render('register', { errors: [], formData: {}, msg: req.query.msg || null });
});

// POST /register
router.post('/register', redirectIfAuth, [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('register', {
      errors: errors.array(),
      formData: req.body,
      msg: null
    });
  }

  try {
    const existingUser = await User.findOne({ email: req.body.email.toLowerCase() });
    if (existingUser) {
      return res.render('register', {
        errors: [{ msg: 'Email already registered. Please login.' }],
        formData: req.body,
        msg: null
      });
    }

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password
    });

    await user.save();

    res.redirect('/login?msg=Registered+successfully.+Please+login.');
  } catch (err) {
    console.error('Register error:', err);
    res.render('register', {
      errors: [{ msg: 'Server error. Please try again.' }],
      formData: req.body,
      msg: null
    });
  }
});

// GET /login
router.get('/login', redirectIfAuth, (req, res) => {
  res.render('login', { errors: [], msg: req.query.msg || null });
});

// POST /login
router.post('/login', redirectIfAuth, [
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('login', { errors: errors.array(), msg: null });
  }

  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() });
    if (!user) {
      return res.render('login', {
        errors: [{ msg: 'Invalid email or password' }],
        msg: null
      });
    }

    const isMatch = await user.comparePassword(req.body.password);
    if (!isMatch) {
      return res.render('login', {
        errors: [{ msg: 'Invalid email or password' }],
        msg: null
      });
    }

    req.session.userId = user._id;
    req.session.userName = user.name;
    res.redirect('/dashboard');
  } catch (err) {
    console.error('Login error:', err);
    res.render('login', { errors: [{ msg: 'Server error. Please try again.' }], msg: null });
  }
});

// GET /dashboard
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).populate('registeredCourses');
    if (!user) {
      req.session.destroy();
      return res.redirect('/login?msg=Session+expired.+Please+login+again.');
    }
    const allCourses = await Course.find({});
    const registeredIds = user.registeredCourses.map(c => c._id.toString());

    res.render('dashboard', {
      user,
      allCourses,
      registeredIds,
      msg: req.query.msg || null
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.redirect('/login');
  }
});

// POST /register-course
router.post('/register-course', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const user = await User.findById(req.session.userId);

    if (!user) {
      req.session.destroy();
      return res.redirect('/login?msg=Session+expired.+Please+login+again.');
    }

    if (user.registeredCourses.some(id => id.toString() === courseId)) {
      return res.redirect('/dashboard?msg=Already+registered+for+this+course');
    }

    const course = await Course.findById(courseId);
    if (!course) return res.redirect('/dashboard?msg=Course+not+found');

    if (course.enrolled >= course.capacity) {
      return res.redirect('/dashboard?msg=Course+is+full');
    }

    user.registeredCourses.push(courseId);
    course.enrolled += 1;

    await user.save();
    await course.save();

    res.redirect('/dashboard?msg=Successfully+registered+for+' + encodeURIComponent(course.courseName));
  } catch (err) {
    console.error('Register course error:', err);
    res.redirect('/dashboard?msg=Error+registering+for+course');
  }
});

// POST /drop-course
router.post('/drop-course', requireAuth, async (req, res) => {
  try {
    const { courseId } = req.body;
    const user = await User.findById(req.session.userId);

    if (!user) {
      req.session.destroy();
      return res.redirect('/login?msg=Session+expired.+Please+login+again.');
    }

    user.registeredCourses = user.registeredCourses.filter(id => id.toString() !== courseId);
    await user.save();

    const course = await Course.findById(courseId);
    if (course && course.enrolled > 0) {
      course.enrolled -= 1;
      await course.save();
    }

    res.redirect('/dashboard?msg=Course+dropped+successfully');
  } catch (err) {
    console.error('Drop course error:', err);
    res.redirect('/dashboard?msg=Error+dropping+course');
  }
});

// GET /logout
router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login?msg=Logged+out+successfully');
  });
});

module.exports = router;
