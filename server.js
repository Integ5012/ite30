const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
['users', 'pets', 'clinics'].forEach(folder => {
  const folderPath = path.join(uploadsDir, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
});
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let folder = 'uploads';
    if (file.fieldname === 'profilePic') {
      folder = path.join(__dirname, 'uploads', 'users');
    } else if (file.fieldname === 'petPic') {
      folder = path.join(__dirname, 'uploads', 'pets');
    } else if (file.fieldname === 'clinicPic') {
      folder = path.join(__dirname, 'uploads', 'clinics');
    }
    
    // Create folder if it doesn't exist
    if (!fs.existsSync(folder)) {
      fs.mkdirSync(folder, { recursive: true });
    }
    
    cb(null, folder);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const prefix = file.fieldname === 'profilePic' ? 'profile' : 
                   file.fieldname === 'petPic' ? 'pet' : 'clinic';
    cb(null, prefix + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Fix for React Native's malformed multipart content-type
app.use((req, res, next) => {
  if (req.headers['content-type'] && req.headers['content-type'].includes('multipart/formdata')) {
    req.headers['content-type'] = req.headers['content-type'].replace('multipart/formdata', 'multipart/form-data');
  }
  next();
});

app.use('/uploads', express.static(uploadsDir)); // Serve uploaded files

// Azure / load balancer health — avoids blank errors while debugging deploy
app.get('/', (req, res) => {
  res.type('text/plain').send('NestVet API is running');
});

app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'nestvet-api' });
});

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
    console.error('❌ Database connection failed:', err);
  } else {
    console.log('✅ Connected to MySQL database');
    connection.release();
  }
});

// ==================== MIDDLEWARE ====================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

const isAdmin = async (req, res, next) => {
  try {
    const [users] = await db.promise().query(
      'SELECT role FROM user WHERE userid = ? AND role = ?',
      [req.user.userId, 'admin']
    );

    if (users.length === 0) {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    next();
  } catch (error) {
    console.error('Admin check error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ==================== HELPER FUNCTIONS ====================

const getNextUserId = async () => {
  const [result] = await db.promise().query('SELECT MAX(userid) as maxId FROM user');
  return (result[0].maxId || 0) + 1;
};

const getNextClinicId = async () => {
  const [result] = await db.promise().query('SELECT MAX(clinicid) as maxId FROM vetclinic');
  return (result[0].maxId || 0) + 1;
};

const getNextPetId = async () => {
  const [result] = await db.promise().query('SELECT MAX(petid) as maxId FROM pet');
  return (result[0].maxId || 0) + 1;
};

const getNextHomeVisitId = async () => {
  const [result] = await db.promise().query('SELECT MAX(visitid) as maxId FROM home_visit');
  return (result[0].maxId || 0) + 1;
};

const getNextRecordId = async () => {
  const [result] = await db.promise().query('SELECT MAX(recordid) as maxId FROM pet_health_record');
  return (result[0].maxId || 0) + 1;
};

// ==================== AUTH ROUTES ====================

app.post('/api/register', async (req, res) => {
  const { 
    firstName, 
    lastName, 
    email, 
    password, 
    phoneNum, 
    role = 'client',
    clinicid,
    newClinic 
  } = req.body;

  if (!firstName || !lastName || !email || !password || !phoneNum) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  if (phoneNum.length !== 11 || !/^\d+$/.test(phoneNum)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Phone number must be exactly 11 digits' 
    });
  }

  if (!['admin', 'client'].includes(role)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid role' 
    });
  }

  try {
    // Check existing email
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

    // Check existing phone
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

    const userid = await getNextUserId();
    const hashedPassword = await bcrypt.hash(password, 10);

    await db.promise().query('START TRANSACTION');

    try {
      if (role === 'client') {
        // Regular client registration
        await db.promise().query(
          'INSERT INTO user (userid, fname, lname, email, password, phoneNum, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [userid, firstName, lastName, email, hashedPassword, phoneNum, 'client']
        );

        await db.promise().query('COMMIT');

        const token = jwt.sign(
          { userId: userid, email: email, role: 'client' },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        return res.status(201).json({
          success: true,
          message: 'User registered successfully',
          token: token,
          user: {
            userid: userid,
            firstName: firstName,
            lastName: lastName,
            email: email,
            phoneNum: phoneNum,
            role: 'client'
          }
        });

      } else if (role === 'admin' && clinicid) {
        // Admin joining existing clinic - needs approval
        await db.promise().query(
          'INSERT INTO user (userid, fname, lname, email, password, phoneNum, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [userid, firstName, lastName, email, hashedPassword, phoneNum, 'admin']
        );

        // Create pending admin request
        await db.promise().query(
          'INSERT INTO clinic_admin (userid, clinicid, status, is_owner) VALUES (?, ?, ?, ?)',
          [userid, clinicid, 'pending', 0]
        );

        await db.promise().query('COMMIT');

        return res.status(201).json({
          success: true,
          message: 'Admin request submitted for approval',
          requiresApproval: true
        });

      } else if (role === 'admin' && newClinic) {
        // New clinic owner - auto-approved for MVP
        const newClinicId = await getNextClinicId();

        // Create clinic
        await db.promise().query(
          'INSERT INTO vetclinic (clinicid, cname, location) VALUES (?, ?, ?)',
          [newClinicId, newClinic.name, newClinic.location]
        );

        // Create admin user with clinic
        await db.promise().query(
          'INSERT INTO user (userid, fname, lname, email, password, phoneNum, role, clinicid) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [userid, firstName, lastName, email, hashedPassword, phoneNum, 'admin', newClinicId]
        );

        // Create clinic_admin record as owner
        await db.promise().query(
          'INSERT INTO clinic_admin (userid, clinicid, status, is_owner) VALUES (?, ?, ?, ?)',
          [userid, newClinicId, 'approved', 1]
        );

        await db.promise().query('COMMIT');

        const token = jwt.sign(
          { userId: userid, email: email, role: 'admin', clinicid: newClinicId },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        return res.status(201).json({
          success: true,
          message: 'Clinic and admin account created successfully',
          token: token,
          user: {
            userid: userid,
            firstName: firstName,
            lastName: lastName,
            email: email,
            phoneNum: phoneNum,
            role: 'admin',
            clinicid: newClinicId
          }
        });

      } else {
        throw new Error('Invalid admin registration data');
      }

    } catch (error) {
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

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email and password are required' 
    });
  }

  try {
    const [users] = await db.promise().query(
      'SELECT * FROM user WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    const user = users[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Check if admin has pending approval - check clinic_admin table instead
    if (user.role === 'admin') {
      const [adminStatus] = await db.promise().query(
        'SELECT status, clinicid FROM clinic_admin WHERE userid = ? AND status = "approved" LIMIT 1',
        [user.userid]
      );

      if (adminStatus.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Your admin account is pending approval. Please wait for clinic admin approval.'
        });
      }

      // Use clinicid from clinic_admin table
      user.clinicid = adminStatus[0].clinicid;
    }

    const token = jwt.sign(
      { userId: user.userid, email: email, role: user.role || 'client', clinicid: user.clinicid },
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
        email: user.email,
        phoneNum: user.phoneNum,
        role: user.role || 'client',
        clinicid: user.clinicid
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

// ==================== CLIENT ROUTES ====================

app.get('/api/user/:id', async (req, res) => {
  const userId = req.params.id;

  try {
    const [users] = await db.promise().query(
      'SELECT * FROM user WHERE userid = ?',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const user = users[0];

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
        role: user.role || 'client',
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

app.put('/api/user/:id', upload.single('profilePic'), async (req, res) => {
  const userId = req.params.id;
  const { firstName, lastName, phoneNum } = req.body;

  try {
    let imagePath = null;

    if (req.file) {
      // Use relative path from uploads folder
      imagePath = '/uploads/users/' + req.file.filename;

      // Delete old profile picture
      const [oldUser] = await db.promise().query(
        'SELECT imagePath FROM user WHERE userid = ?',
        [userId]
      );

      if (oldUser.length > 0 && oldUser[0].imagePath) {
        const oldImagePath = path.join(__dirname, oldUser[0].imagePath);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      await db.promise().query(
        'UPDATE user SET fname = ?, lname = ?, phoneNum = ?, imagePath = ? WHERE userid = ?',
        [firstName, lastName, phoneNum, imagePath, userId]
      );
    } else {
      await db.promise().query(
        'UPDATE user SET fname = ?, lname = ?, phoneNum = ? WHERE userid = ?',
        [firstName, lastName, phoneNum, userId]
      );
    }

    res.json({ 
      success: true, 
      message: 'Profile updated successfully',
      imagePath: imagePath 
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
});

app.get('/api/vetclinics', async (req, res) => {
  try {
    const [clinics] = await db.promise().query('SELECT * FROM vetclinic');
    res.json({ success: true, clinics: clinics });
  } catch (error) {
    console.error('Get vet clinics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/services', async (req, res) => {
  try {
    const [services] = await db.promise().query(
      'SELECT serviceid, serviceName, description FROM service ORDER BY serviceName'
    );
    res.json({ success: true, services });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/pets', upload.single('petPic'), async (req, res) => {
  const { userid, pname, species, breed, birthdate } = req.body;

  if (!userid || !pname || !species || !breed || !birthdate) {
    return res.status(400).json({
      success: false,
      message: 'All pet fields are required'
    });
  }

  try {
    const petid = await getNextPetId();
    const imagePath = req.file ? `/uploads/pets/${req.file.filename}` : null;

    await db.promise().query(
      `INSERT INTO pet (petid, pname, species, breed, birthdate, userid, imagePath)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [petid, pname, species, breed, birthdate, userid, imagePath]
    );

    res.status(201).json({
      success: true,
      message: 'Pet added successfully',
      pet: { petid, pname, species, breed, birthdate, userid, imagePath }
    });
  } catch (error) {
    console.error('Add pet error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding pet'
    });
  }
});

// Get services for a specific clinic (CORRECTED)
app.get('/api/clinic/:clinicId/services', async (req, res) => {
  const clinicId = req.params.clinicId;

  try {
    const [services] = await db.promise().query(
      `SELECT s.serviceid, s.serviceName, s.description as serviceDesc
       FROM clinic_service cs
       INNER JOIN service s ON cs.serviceid = s.serviceid
       WHERE cs.clinicid = ?
       ORDER BY s.serviceName`,
      [clinicId]
    );

    res.json({ success: true, services });
  } catch (error) {
    console.error('Get clinic services error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

app.get('/api/appointments/:userid', async (req, res) => {
  const userId = req.params.userid;

  try {
    const [appointments] = await db.promise().query(
      `SELECT a.*, v.cname, v.location, p.pname, p.breed, s.serviceName
       FROM appointment a
       LEFT JOIN vetclinic v ON a.clinicid = v.clinicid
       LEFT JOIN pet p ON a.petid = p.petid
       LEFT JOIN service s ON a.serviceid = s.serviceid
       WHERE a.userid = ?
       ORDER BY a.aptmtDateAndTime DESC`,
      [userId]
    );

    res.json({ success: true, appointments: appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/appointments', async (req, res) => {
  try {
    const { userid, clinicid, petid, aptmtDateAndTime, serviceid } = req.body;

    console.log('Received appointment data:', { userid, clinicid, petid, aptmtDateAndTime, serviceid });

    if (!userid || !clinicid || !petid || !aptmtDateAndTime || !serviceid) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }

    const [result] = await db.promise().query('SELECT MAX(aptmtid) as maxId FROM appointment');
    const aptmtid = (result[0].maxId || 0) + 1;

    await db.promise().query(
      'INSERT INTO appointment (aptmtid, aptmtDateAndTime, status, serviceid, userid, clinicid, petid) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [aptmtid, aptmtDateAndTime, 'pending', serviceid, userid, clinicid, petid]
    );

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      aptmtid: aptmtid
    });

  } catch (error) {
    console.error('Create appointment error:', error);
    if (!res.headersSent) {
      res.status(500).json({ 
        success: false, 
        message: 'Server error creating appointment',
        error: error.message 
      });
    }
  }
});

app.post('/api/home-visits', async (req, res) => {
  const { userid, petid, preferredDateTime, notes, address } = req.body;

  if (!userid || !petid || !preferredDateTime || !address) {
    return res.status(400).json({
      success: false,
      message: 'User, pet, preferred date/time, and address are required'
    });
  }

  try {
    const visitid = await getNextHomeVisitId();
    await db.promise().query(
      `INSERT INTO home_visit
      (visitid, userid, petid, preferredDateTime, notes, address, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [visitid, userid, petid, preferredDateTime, notes || null, address]
    );

    res.status(201).json({
      success: true,
      message: 'Home visit request submitted',
      visitid
    });
  } catch (error) {
    console.error('Create home visit error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating home visit'
    });
  }
});

app.get('/api/home-visits/:userid', async (req, res) => {
  const userId = req.params.userid;

  try {
    const [visits] = await db.promise().query(
      `SELECT hv.*, p.pname, p.species, p.breed
       FROM home_visit hv
       LEFT JOIN pet p ON hv.petid = p.petid
       WHERE hv.userid = ?
       ORDER BY hv.createdAt DESC`,
      [userId]
    );

    res.json({ success: true, visits });
  } catch (error) {
    console.error('Get home visits error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error loading home visits'
    });
  }
});

app.get('/api/pet-records/:petid', async (req, res) => {
  const petId = req.params.petid;

  try {
    const [records] = await db.promise().query(
      `SELECT recordid, petid, recordType, description, visitDate, createdBy, createdAt
       FROM pet_health_record
       WHERE petid = ?
       ORDER BY visitDate DESC, createdAt DESC`,
      [petId]
    );
    res.json({ success: true, records });
  } catch (error) {
    console.error('Get pet records error:', error);
    res.status(500).json({ success: false, message: 'Server error loading records' });
  }
});

app.post('/api/pet-records', async (req, res) => {
  const { petid, recordType, description, visitDate, createdBy } = req.body;

  if (!petid || !recordType || !description || !visitDate) {
    return res.status(400).json({
      success: false,
      message: 'Pet, record type, description, and visit date are required'
    });
  }

  try {
    const recordid = await getNextRecordId();
    await db.promise().query(
      `INSERT INTO pet_health_record
      (recordid, petid, recordType, description, visitDate, createdBy, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [recordid, petid, recordType, description, visitDate, createdBy || null]
    );

    res.status(201).json({
      success: true,
      message: 'Pet health record stored successfully',
      recordid
    });
  } catch (error) {
    console.error('Create pet record error:', error);
    res.status(500).json({ success: false, message: 'Server error creating record' });
  }
});

app.post('/api/chat', async (req, res) => {
  const { message, conversation = [], userName = 'Pet Owner' } = req.body;
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!message || !message.trim()) {
    return res.status(400).json({ success: false, message: 'Message is required' });
  }

  if (!apiKey) {
    return res.status(500).json({
      success: false,
      message: 'Chat service is not configured on the server'
    });
  }

  const safetyPrompt = `You are NestVet AI, a pet health assistant.
You provide general, non-diagnostic advice for pet owners.
Never claim to replace a veterinarian.
If symptoms appear urgent, clearly advise immediate in-person veterinary care.
Keep responses concise, friendly, and practical.
Address the user as ${userName}.`;

  try {
    const recentConversation = Array.isArray(conversation)
      ? conversation.slice(-6).map((item) => ({
          role: item.sender === 'user' ? 'user' : 'assistant',
          content: item.text
        }))
      : [];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://nestvet.app',
        'X-Title': 'NestVet'
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: safetyPrompt },
          ...recentConversation,
          { role: 'user', content: message.trim() }
        ],
        temperature: 0.4,
        max_tokens: 350
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || 'Chat provider request failed');
    }

    const assistantMessage = data?.choices?.[0]?.message?.content;
    if (!assistantMessage) {
      throw new Error('Invalid chat response from provider');
    }

    res.json({
      success: true,
      message: assistantMessage
    });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      message: 'AI assistant is currently unavailable'
    });
  }
});

// Global error handler for multer
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.error('Multer error:', error);
    return res.status(400).json({
      success: false,
      message: 'File upload error: ' + error.message
    });
  } else if (error) {
    console.error('Other error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Unknown error occurred'
    });
  }
  next();
});

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/appointments', authenticateToken, isAdmin, async (req, res) => {
  const { clinicid } = req.query;

  try {
    let query = `
      SELECT a.*, 
             v.cname, v.location, 
             p.pname, p.breed, p.species,
             s.serviceName,
             u.fname, u.lname, u.phoneNum, u.email
      FROM appointment a
      LEFT JOIN vetclinic v ON a.clinicid = v.clinicid
      LEFT JOIN pet p ON a.petid = p.petid
      LEFT JOIN service s ON a.serviceid = s.serviceid
      LEFT JOIN user u ON a.userid = u.userid
    `;

    const params = [];

    if (clinicid) {
      query += ' WHERE a.clinicid = ?';
      params.push(clinicid);
    }

    query += ' ORDER BY a.aptmtDateAndTime DESC';

    const [appointments] = await db.promise().query(query, params);

    res.json({ success: true, appointments: appointments });
  } catch (error) {
    console.error('Get admin appointments error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/admin/appointments/:id/status', authenticateToken, isAdmin, async (req, res) => {
  const aptmtid = req.params.id;
  const { status } = req.body;

  if (!['pending', 'accepted', 'declined', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid status' 
    });
  }

  try {
    await db.promise().query(
      'UPDATE appointment SET status = ? WHERE aptmtid = ?',
      [status, aptmtid]
    );

    res.json({ 
      success: true, 
      message: `Appointment ${status} successfully` 
    });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all available services (for admin to select from)
app.get('/api/admin/available-services', authenticateToken, isAdmin, async (req, res) => {
  const { clinicid } = req.query;

  try {
    // Get all services that are NOT yet added to this clinic
    const [services] = await db.promise().query(
      `SELECT s.serviceid, s.serviceName, s.description
       FROM service s
       WHERE s.serviceid NOT IN (
         SELECT serviceid FROM clinic_service WHERE clinicid = ?
       )
       ORDER BY s.serviceName`,
      [clinicid]
    );

    res.json({ success: true, services });
  } catch (error) {
    console.error('Get available services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add existing service to clinic (admins can only select from existing services)
app.post('/api/admin/services', authenticateToken, isAdmin, async (req, res) => {
  const { serviceid, clinicid } = req.body;

  if (!serviceid || !clinicid) {
    return res.status(400).json({ 
      success: false, 
      message: 'Service ID and clinic ID are required' 
    });
  }

  try {
    // Check if service exists
    const [service] = await db.promise().query(
      'SELECT serviceid, serviceName, description FROM service WHERE serviceid = ?',
      [serviceid]
    );

    if (service.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    // Check if already linked
    const [existing] = await db.promise().query(
      'SELECT id FROM clinic_service WHERE clinicid = ? AND serviceid = ?',
      [clinicid, serviceid]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'This service is already added to your clinic'
      });
    }

    // Link service to clinic
    await db.promise().query(
      'INSERT INTO clinic_service (clinicid, serviceid) VALUES (?, ?)',
      [clinicid, serviceid]
    );

    res.status(201).json({
      success: true,
      message: 'Service added to clinic successfully',
      service: {
        serviceid: service[0].serviceid,
        serviceName: service[0].serviceName,
        serviceDesc: service[0].description
      }
    });
  } catch (error) {
    console.error('Add service to clinic error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Remove service from clinic (unlink only, don't delete the service)
app.delete('/api/admin/services/:id', authenticateToken, isAdmin, async (req, res) => {
  const serviceid = req.params.id;
  const { clinicid } = req.query;

  if (!clinicid) {
    return res.status(400).json({
      success: false,
      message: 'Clinic ID is required'
    });
  }

  try {
    // Only remove the link between clinic and service
    const [result] = await db.promise().query(
      'DELETE FROM clinic_service WHERE clinicid = ? AND serviceid = ?',
      [clinicid, serviceid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Service not found in your clinic'
      });
    }

    res.json({ success: true, message: 'Service removed from clinic successfully' });
  } catch (error) {
    console.error('Remove service from clinic error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/clinic/:id', authenticateToken, isAdmin, async (req, res) => {
  const clinicid = req.params.id;

  try {
    const [clinics] = await db.promise().query(
      'SELECT * FROM vetclinic WHERE clinicid = ?',
      [clinicid]
    );

    if (clinics.length === 0) {
      return res.status(404).json({ success: false, message: 'Clinic not found' });
    }

    res.json({ success: true, clinic: clinics[0] });
  } catch (error) {
    console.error('Get clinic error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/admin/clinic/:id', authenticateToken, isAdmin, async (req, res) => {
  const clinicid = req.params.id;
  const { cname, location } = req.body;

  try {
    await db.promise().query(
      'UPDATE vetclinic SET cname = ?, location = ? WHERE clinicid = ?',
      [cname, location, clinicid]
    );

    res.json({ success: true, message: 'Clinic updated successfully' });
  } catch (error) {
    console.error('Update clinic error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/stats', authenticateToken, isAdmin, async (req, res) => {
  const { clinicid } = req.query;

  try {
    const baseWhere = clinicid ? 'WHERE clinicid = ?' : '';
    const params = clinicid ? [clinicid] : [];

    const [total] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere}`,
      params
    );

    const [pending] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere ? baseWhere + ' AND' : 'WHERE'} status = 'pending'`,
      clinicid ? [clinicid] : []
    );

    const [accepted] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere ? baseWhere + ' AND' : 'WHERE'} status = 'accepted'`,
      clinicid ? [clinicid] : []
    );

    const [declined] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere ? baseWhere + ' AND' : 'WHERE'} status = 'declined'`,
      clinicid ? [clinicid] : []
    );

    res.json({
      success: true,
      stats: {
        total: total[0].count,
        pending: pending[0].count,
        accepted: accepted[0].count,
        declined: declined[0].count
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== ADMIN CLINIC MANAGEMENT ROUTES ====================

// Get pending admin requests for a clinic (for approval)
app.get('/api/admin/clinic/:clinicid/pending-admins', authenticateToken, isAdmin, async (req, res) => {
  const clinicid = req.params.clinicid;

  try {
    const [requests] = await db.promise().query(
      `SELECT ca.*, u.fname, u.lname, u.phoneNum, u.email
       FROM clinic_admin ca
       JOIN user u ON ca.userid = u.userid
       WHERE ca.clinicid = ? AND ca.status = 'pending'
       ORDER BY ca.requested_at DESC`,
      [clinicid]
    );

    res.json({ success: true, requests });
  } catch (error) {
    console.error('Get pending admins error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/reject admin request
app.put('/api/admin/clinic-admin-request/:id', authenticateToken, isAdmin, async (req, res) => {
  const requestId = req.params.id;
  const { status } = req.body; // 'approved' or 'rejected'
  const approverId = req.user.userId;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  try {
    await db.promise().query('START TRANSACTION');

    // Update request status
    await db.promise().query(
      'UPDATE clinic_admin SET status = ?, approved_by = ?, approved_at = NOW() WHERE id = ?',
      [status, approverId, requestId]
    );

    if (status === 'approved') {
      // Get the request details
      const [request] = await db.promise().query(
        'SELECT userid, clinicid FROM clinic_admin WHERE id = ?',
        [requestId]
      );

      if (request.length > 0) {
        // Update user to link admin to clinic
        await db.promise().query(
          'UPDATE user SET clinicid = ? WHERE userid = ?',
          [request[0].clinicid, request[0].userid]
        );
      }
    }

    await db.promise().query('COMMIT');

    res.json({ 
      success: true, 
      message: `Request ${status} successfully` 
    });
  } catch (error) {
    await db.promise().query('ROLLBACK');
    console.error('Approve admin error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Start server (bind all interfaces — required on Azure App Service Linux)
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
});