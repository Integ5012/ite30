require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createUploader } = require('./src/utils/upload.js');
const uploadUserPic = createUploader("profilePic", "users");
const uploadPetPic = createUploader("petPic", "pets");
const uploadClinicPic = createUploader("clinicPic", "clinics");

const app = express();

const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection Pool
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test database connection
db.getConnection((err, connection) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to MySQL database');
    connection.release();
  }
});

// ==================== HELPER FUNCTIONS ====================

// Generate next userid
const getNextUserId = async () => {
  const [result] = await db.promise().query('SELECT MAX(userid) as maxId FROM user');
  return (result[0].maxId || 0) + 1;
};

// ==================== ROUTES ====================

// Register/Signup endpoint
app.post('/api/register', async (req, res) => {
  const { firstName, lastName, email, password, phoneNum } = req.body;

  // Validation
  if (!firstName || !lastName || !email || !password || !phoneNum) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  // Validate phone number (11 digits)
  if (phoneNum.length !== 11 || !/^\d+$/.test(phoneNum)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Phone number must be exactly 11 digits' 
    });
  }

  try {
    // Check if email already exists
    const [existingEmail] = await db.promise().query(
      'SELECT * FROM user WHERE email = ?',
      [email]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email already registered' 
      });
    }

    // Check if phone number already exists
    const [existingPhone] = await db.promise().query(
      'SELECT * FROM user WHERE phoneNum = ?',
      [phoneNum]
    );

    if (existingPhone.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Phone number already registered' 
      });
    }

    // Get next userid
    const userid = await getNextUserId();

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Start transaction
    await db.promise().query('START TRANSACTION');

    try {
      // Insert into user table
      await db.promise().query(
        'INSERT INTO user (userid, fname, lname, email, password, phoneNum) VALUES (?, ?, ?, ?, ?, ?)',
        [userid, firstName, lastName, phoneNum, email, hashedPassword]
      );

      // Commit transaction
      await db.promise().query('COMMIT');

      // Create JWT token
      const token = jwt.sign(
        { userId: userid, email: email },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token: token,
        user: {
          userid: userid,
          firstName: firstName,
          lastName: lastName,
          email: email,
          phoneNum: phoneNum
        }
      });

    } catch (error) {
      // Rollback on error
      await db.promise().query('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email and password are required' 
    });
  }

  try {
    // Find credentials by email
    const [credentials] = await db.promise().query(
      'SELECT * FROM user WHERE email = ?',
      [email]
    );

    if (credentials.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const cred = credentials[0];
    // Compare password
    const isPasswordValid = await bcrypt.compare(password, cred.password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid password' 
      });
    }

    // Get user details
    const [users] = await db.promise().query(
      'SELECT * FROM user WHERE userid = ?',
      [cred.userid]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const user = users[0];

    // Create JWT token
    const token = jwt.sign(
      { userId: user.userid, email: email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token: token,
      user: {
        userid: user.userid,
        firstName: user.fname,
        lastName: user.lname,
        email: email,
        phoneNum: user.phoneNum
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});

// Get user profile
app.get('/api/user/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    // Get user details
    const [users] = await db.promise().query(
      'SELECT userid, fname, lname, phoneNum, email, imagePath FROM user WHERE userid = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const user = users[0];

    // Get user's pets
    const [pets] = await db.promise().query(
      'SELECT * FROM pet WHERE userid = ?',
      [userId]
    );

    res.json({
      success: true,
      user: {
        userid: user.userid,
        firstName: user.fname,
        lastName: user.lname,
        email: user.email,
        phoneNum: user.phoneNum,
        imagePath: user.imagePath
      },
      pets: pets
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get all vet clinics
app.get('/api/vetclinics', async (req, res) => {
  try {
    const [clinics] = await db.promise().query('SELECT * FROM vetclinic');

    res.json({
      success: true,
      clinics: clinics
    });

  } catch (error) {
    console.error('Get vet clinics error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Get user's appointments
app.get('/api/appointments/:userid', async (req, res) => {
  const userId = req.params.userid;

  try {
    const [appointments] = await db.promise().query(
      `SELECT a.*, v.cname, v.location, p.pname, p.breed 
       FROM appointment a
       LEFT JOIN vetclinic v ON a.clinicid = v.clinicid
       LEFT JOIN pet p ON a.petid = p.petid
       WHERE a.userid = ?
       ORDER BY a.aptmtDateAndTime DESC`,
      [userId]
    );

    res.json({
      success: true,
      appointments: appointments
    });

  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Create appointment
app.post('/api/appointments', async (req, res) => {
  const { userid, clinicid, petid, aptmtDateAndTime, serviceid } = req.body;

  // Validation
  if (!userid || !clinicid || !petid || !aptmtDateAndTime) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  try {
    // Get next appointment id
    const [result] = await db.promise().query('SELECT MAX(aptmtid) as maxId FROM appointment');
    const aptmtid = (result[0].maxId || 0) + 1;
    const status = "pending";

    // Insert appointment
    await db.promise().query(
      'INSERT INTO appointment (aptmtid, aptmtDateAndTime, status, serviceid, userid, clinicid, petid) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [aptmtid, aptmtDateAndTime, status, serviceid, userid, clinicid, petid]
    );

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      aptmtid: aptmtid
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating appointment' 
    });
  }
});

// Add pet
app.post('/api/pets', async (req, res) => {
  uploadPetPic(req, res, async (err) => {
    if (err) {
      console.error("Image upload error:", err);
      return res.status(500).json({ success: false, message: "Image upload failed" });
    }

    const { userid, pname, species, breed, birthdate } = req.body;

    // Validation
    if (!userid || !pname || !species || !breed || !birthdate) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    // If an image was uploaded, multer adds req.file
    const imagePath = req.file ? `/uploads/pets/${req.file.filename}` : req.body.imagePath;

    try {
      // Get next pet id
      const [result] = await db.promise().query('SELECT MAX(petid) as maxId FROM pet');
      const petid = (result[0].maxId || 0) + 1;

      // Insert pet
      await db.promise().query(
        'INSERT INTO pet (petid, pname, species, breed, birthdate, imagePath, userid) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [petid, pname, species, breed, birthdate, imagePath, userid]
      );

      res.status(201).json({
        success: true,
        message: 'Pet added successfully',
        pet: {
          petid: petid,
          pname: pname,
          species: species,
          breed: breed,
          birthdate: birthdate,
          imagePath: imagePath,
        }
      });

    } catch (error) {
      console.error('Add pet error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Server error adding pet' 
      });
    }
  });

  

  
});

// Update user profile
app.put('/api/user/:id', (req, res) => {

  uploadUserPic(req, res, async (err) => {
    if (err) {
      console.error("Image upload error:", err);
      return res.status(500).json({ success: false, message: "Image upload failed" });
    }

    const userId = req.params.id;
    const firstName = req.body.firstName;
    const lastName = req.body.lastName;
    const phoneNum = req.body.phoneNum;

    // If an image was uploaded, multer adds req.file
    const imagePath = req.file ? `/uploads/users/${req.file.filename}` : req.body.imagePath;

    try {
      await db.promise().query(
        'UPDATE user SET fname = ?, lname = ?, phoneNum = ?, imagePath = ? WHERE userid = ?',
        [firstName, lastName, phoneNum, imagePath, userId]
      );

      return res.json({
        success: true,
        message: 'Profile updated successfully',
        imagePath: imagePath
      });

    } catch (error) {
      console.error('Update user error:', error);
      return res.status(500).json({
        success: false,
        message: 'Server error updating profile'
      });
    }
  });
});

app.get('/api/services', async (req, res) => {
  try {
    const [services] = await db.promise().query('SELECT * FROM service ORDER BY serviceName');
    res.json({
      success: true,
      services: services
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all services for a SPECIFIC clinic
app.get('/api/clinic/:id/services', async (req, res) => {
  const clinicId = req.params.id;
  try {
    const [services] = await db.promise().query(
      `SELECT serviceid, serviceName, serviceDesc 
       FROM service WHERE clinicid = ?`,
      [clinicId]
    );

    res.json({
      success: true,
      services: services
    });

  } catch (error) {
    console.error('Get clinic services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});