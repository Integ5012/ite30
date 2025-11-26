const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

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
    console.error('❌ Database connection failed:', err);
  } else {
    console.log('✅ Connected to MySQL database');
    connection.release();
  }
});

// ==================== MIDDLEWARE ====================

// Auth middleware to verify JWT token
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

// Admin middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    const [users] = await db.promise().query(
      'SELECT role FROM user WHERE userid = ?',
      [req.user.userId]
    );

    if (users.length === 0 || users[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ==================== HELPER FUNCTIONS ====================

const getNextUserId = async () => {
  const [result] = await db.promise().query('SELECT MAX(userid) as maxId FROM user');
  return (result[0].maxId || 0) + 1;
};

// ==================== AUTH ROUTES ====================

// Updated Register endpoint with role support
app.post('/api/register', async (req, res) => {
  const { firstName, lastName, email, password, phoneNum, role = 'client' } = req.body;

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

  // Validate role
  if (!['admin', 'client'].includes(role)) {
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid role' 
    });
  }

  try {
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
      await db.promise().query(
        'INSERT INTO user (userid, fname, lname, email, password, phoneNum, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [userid, firstName, lastName, email, hashedPassword, phoneNum, role]
      );

      await db.promise().query('COMMIT');

      const token = jwt.sign(
        { userId: userid, email: email, role: role },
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
          phoneNum: phoneNum,
          role: role
        }
      });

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

// Updated Login endpoint with role information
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

    const token = jwt.sign(
      { userId: user.userid, email: email, role: user.role },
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
        role: user.role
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

// ==================== EXISTING CLIENT ROUTES ====================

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
        role: user.role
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

app.get('/api/vetclinics', async (req, res) => {
  try {
    const [clinics] = await db.promise().query('SELECT * FROM vetclinic');
    res.json({ success: true, clinics: clinics });
  } catch (error) {
    console.error('Get vet clinics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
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
  const { userid, clinicid, petid, aptmtDateAndTime, service } = req.body;

  if (!userid || !clinicid || !petid || !aptmtDateAndTime || !service) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  try {
    // Find the serviceid based on service name and clinicid
    const [services] = await db.promise().query(
      'SELECT serviceid FROM service WHERE serviceName = ? AND clinicid = ?',
      [service, clinicid]
    );

    if (services.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Service not found for this clinic' 
      });
    }

    const serviceid = services[0].serviceid;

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
    res.status(500).json({ 
      success: false, 
      message: 'Server error creating appointment' 
    });
  }
});

app.post('/api/pets', async (req, res) => {
  const { userid, pname, species, breed, birthdate } = req.body;

  if (!userid || !pname || !species || !breed || !birthdate) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  try {
    const [result] = await db.promise().query('SELECT MAX(petid) as maxId FROM pet');
    const petid = (result[0].maxId || 0) + 1;

    await db.promise().query(
      'INSERT INTO pet (petid, pname, species, breed, birthdate, userid) VALUES (?, ?, ?, ?, ?, ?)',
      [petid, pname, species, breed, birthdate, userid]
    );

    res.status(201).json({
      success: true,
      message: 'Pet added successfully',
      pet: {
        petid: petid,
        pname: pname,
        species: species,
        breed: breed,
        birthdate: birthdate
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

app.put('/api/user/:id', async (req, res) => {
  const userId = req.params.id;
  const { firstName, lastName, phoneNum } = req.body;

  try {
    await db.promise().query(
      'UPDATE user SET fname = ?, lname = ?, phoneNum = ? WHERE userid = ?',
      [firstName, lastName, phoneNum, userId]
    );

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ success: false, message: 'Server error updating profile' });
  }
});

app.get('/api/clinic/:id/services', async (req, res) => {
  const clinicId = req.params.id;
  try {
    const [services] = await db.promise().query(
      'SELECT * FROM service WHERE clinicid = ?',
      [clinicId]
    );

    res.json({ success: true, services: services });
  } catch (error) {
    console.error('Get clinic services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==================== ADMIN ROUTES ====================

// Get all appointments for admin (with optional clinic filter)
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

// Update appointment status (accept/decline)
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

// Create a new service
app.post('/api/admin/services', authenticateToken, isAdmin, async (req, res) => {
  const { serviceName, serviceDesc, clinicid } = req.body;

  if (!serviceName || !clinicid) {
    return res.status(400).json({ 
      success: false, 
      message: 'Service name and clinic ID are required' 
    });
  }

  try {
    const [result] = await db.promise().query('SELECT MAX(serviceid) as maxId FROM service');
    const serviceid = (result[0].maxId || 0) + 1;

    await db.promise().query(
      'INSERT INTO service (serviceid, serviceName, serviceDesc, clinicid) VALUES (?, ?, ?, ?)',
      [serviceid, serviceName, serviceDesc, clinicid]
    );

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      service: {
        serviceid: serviceid,
        serviceName: serviceName,
        serviceDesc: serviceDesc,
        clinicid: clinicid
      }
    });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update a service
app.put('/api/admin/services/:id', authenticateToken, isAdmin, async (req, res) => {
  const serviceid = req.params.id;
  const { serviceName, serviceDesc } = req.body;

  try {
    await db.promise().query(
      'UPDATE service SET serviceName = ?, serviceDesc = ? WHERE serviceid = ?',
      [serviceName, serviceDesc, serviceid]
    );

    res.json({ success: true, message: 'Service updated successfully' });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a service
app.delete('/api/admin/services/:id', authenticateToken, isAdmin, async (req, res) => {
  const serviceid = req.params.id;

  try {
    await db.promise().query('DELETE FROM service WHERE serviceid = ?', [serviceid]);
    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Delete service error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get clinic information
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

// Update clinic information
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

// Get appointment statistics for admin dashboard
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
      clinicid ? [...params, 'pending'] : []
    );

    const [accepted] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere ? baseWhere + ' AND' : 'WHERE'} status = 'accepted'`,
      clinicid ? [...params, 'accepted'] : []
    );

    const [declined] = await db.promise().query(
      `SELECT COUNT(*) as count FROM appointment ${baseWhere ? baseWhere + ' AND' : 'WHERE'} status = 'declined'`,
      clinicid ? [...params, 'declined'] : []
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

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});