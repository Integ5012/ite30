const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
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
    const [credentials] = await db.promise().query(
      'SELECT * FROM user WHERE userid = ? AND role = ?',
      [req.user.userId, 'admin']
    );

    if (credentials.length === 0) {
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
    // Check existing email and phone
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
      // Create user record
      await db.promise().query(
        'INSERT INTO user (userid, fname, lname, phoneNum) VALUES (?, ?, ?, ?)',
        [userid, firstName, lastName, phoneNum]
      );

      // Handle different registration types
      if (role === 'client') {
        // Regular client registration
        await db.promise().query(
          'INSERT INTO credentials (email, password, userid, role) VALUES (?, ?, ?, ?)',
          [email, hashedPassword, userid, 'client']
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
          'INSERT INTO credentials (email, password, userid, role) VALUES (?, ?, ?, ?)',
          [email, hashedPassword, userid, 'admin']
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
        // New clinic owner - needs approval
        await db.promise().query(
          'INSERT INTO credentials (email, password, userid, role) VALUES (?, ?, ?, ?)',
          [email, hashedPassword, userid, 'admin']
        );

        // Create clinic registration request
        await db.promise().query(
          'INSERT INTO clinic_registration_request (userid, clinic_name, clinic_location, clinic_phone, status) VALUES (?, ?, ?, ?, ?)',
          [userid, newClinic.name, newClinic.location, newClinic.phone || null, 'pending']
        );

        await db.promise().query('COMMIT');

        return res.status(201).json({
          success: true,
          message: 'Clinic registration submitted for approval',
          requiresApproval: true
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
    const isPasswordValid = await bcrypt.compare(password, cred.password);

    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Check if admin has pending approval
    if (cred.role === 'admin' && !cred.clinicid) {
      return res.status(403).json({
        success: false,
        message: 'Your admin account is pending approval. Please wait for clinic admin approval.'
      });
    }

    const [users] = await db.promise().query(
      'SELECT * FROM user WHERE userid = ?',
      [cred.userid]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    const user = users[0];

    const token = jwt.sign(
      { userId: user.userid, email: email, role: cred.role || 'client', clinicid: cred.clinicid },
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
        phoneNum: user.phoneNum,
        role: cred.role || 'client',
        clinicid: cred.clinicid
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

    const [credentials] = await db.promise().query(
      'SELECT email, role FROM user WHERE userid = ?',
      [userId]
    );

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
        email: credentials.length > 0 ? credentials[0].email : '',
        phoneNum: user.phoneNum,
        role: credentials.length > 0 ? credentials[0].role : 'client',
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

app.put('/api/user/:id', async (req, res) => {
  uploadUserPic(req, res, async (err) => {
    if (err) {
      console.error("Image upload error:", err);
      return res.status(500).json({ success: false, message: "Image upload failed" });
    }

    const userId = req.params.id;
    const { firstName, lastName, phoneNum } = req.body;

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

app.get('/api/vetclinics', async (req, res) => {
  try {
    const [clinics] = await db.promise().query('SELECT * FROM vetclinic');
    res.json({ success: true, clinics: clinics });
  } catch (error) {
    console.error('Get vet clinics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// FIXED: Get services for a specific clinic using clinic_service junction table
app.get('/api/clinic/:id/services', async (req, res) => {
  const clinicId = req.params.id;
  try {
    const [services] = await db.promise().query(
      `SELECT s.serviceid, s.serviceName, s.description as serviceDesc
       FROM service s
       INNER JOIN clinic_service cs ON s.serviceid = cs.serviceid
       WHERE cs.clinicid = ?`,
      [clinicId]
    );

    res.json({ success: true, services: services });
  } catch (error) {
    console.error('Get clinic services error:', error);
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

// FIXED: Create appointment - lookup serviceid from clinic_service junction table
app.post('/api/appointments', async (req, res) => {
  const { userid, clinicid, petid, aptmtDateAndTime, service } = req.body;

  if (!userid || !clinicid || !petid || !aptmtDateAndTime || !service) {
    return res.status(400).json({ 
      success: false, 
      message: 'All fields are required' 
    });
  }

  try {
    // Find serviceid from service name AND check if it's offered by this clinic
    const [services] = await db.promise().query(
      `SELECT s.serviceid 
       FROM service s
       INNER JOIN clinic_service cs ON s.serviceid = cs.serviceid
       WHERE s.serviceName = ? AND cs.clinicid = ?`,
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
  uploadPetPic(req, res, async (err) => {
    if (err) {
      console.error("Image upload error:", err);
      return res.status(500).json({ success: false, message: "Image upload failed" });
    }

    const { userid, pname, species, breed, birthdate } = req.body;

    if (!userid || !pname || !species || !breed || !birthdate) {
      return res.status(400).json({ 
        success: false, 
        message: 'All fields are required' 
      });
    }
    const imagePath = req.file ? `/uploads/pets/${req.file.filename}` : req.body.imagePath;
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

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/appointments', authenticateToken, isAdmin, async (req, res) => {
  const { clinicid } = req.query;

  try {
    let query = `
      SELECT a.*, 
             v.cname, v.location, 
             p.pname, p.breed, p.species,
             s.serviceName,
             u.fname, u.lname, u.phoneNum,
             c.email
      FROM appointment a
      LEFT JOIN vetclinic v ON a.clinicid = v.clinicid
      LEFT JOIN pet p ON a.petid = p.petid
      LEFT JOIN service s ON a.serviceid = s.serviceid
      LEFT JOIN user u ON a.userid = u.userid
      LEFT JOIN credentials c ON u.userid = c.userid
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

// FIXED: Create service and link to clinic via clinic_service table
app.post('/api/admin/services', authenticateToken, isAdmin, async (req, res) => {
  const { serviceName, serviceDesc, clinicid } = req.body;

  if (!serviceName || !clinicid) {
    return res.status(400).json({ 
      success: false, 
      message: 'Service name and clinic ID are required' 
    });
  }

  try {
    await db.promise().query('START TRANSACTION');

    // Check if service already exists
    const [existingServices] = await db.promise().query(
      'SELECT serviceid FROM service WHERE serviceName = ?',
      [serviceName]
    );

    let serviceid;

    if (existingServices.length > 0) {
      // Service exists, just link it to the clinic
      serviceid = existingServices[0].serviceid;
      
      // Check if already linked
      const [existingLink] = await db.promise().query(
        'SELECT * FROM clinic_service WHERE clinicid = ? AND serviceid = ?',
        [clinicid, serviceid]
      );

      if (existingLink.length > 0) {
        await db.promise().query('ROLLBACK');
        return res.status(400).json({
          success: false,
          message: 'This service is already offered by this clinic'
        });
      }

      // Update description if provided
      if (serviceDesc) {
        await db.promise().query(
          'UPDATE service SET description = ? WHERE serviceid = ?',
          [serviceDesc, serviceid]
        );
      }
    } else {
      // Create new service
      const [result] = await db.promise().query('SELECT MAX(serviceid) as maxId FROM service');
      serviceid = (result[0].maxId || 0) + 1;

      await db.promise().query(
        'INSERT INTO service (serviceid, serviceName, description) VALUES (?, ?, ?)',
        [serviceid, serviceName, serviceDesc]
      );
    }

    // Link service to clinic
    await db.promise().query(
      'INSERT INTO clinic_service (clinicid, serviceid) VALUES (?, ?)',
      [clinicid, serviceid]
    );

    await db.promise().query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Service created successfully',
      service: {
        serviceid: serviceid,
        serviceName: serviceName,
        serviceDesc: serviceDesc
      }
    });
  } catch (error) {
    await db.promise().query('ROLLBACK');
    console.error('Create service error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// FIXED: Update service (updates in service table, affects all clinics offering it)
app.put('/api/admin/services/:id', authenticateToken, isAdmin, async (req, res) => {
  const serviceid = req.params.id;
  const { serviceName, serviceDesc } = req.body;

  try {
    await db.promise().query(
      'UPDATE service SET serviceName = ?, description = ? WHERE serviceid = ?',
      [serviceName, serviceDesc, serviceid]
    );

    res.json({ success: true, message: 'Service updated successfully' });
  } catch (error) {
    console.error('Update service error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// FIXED: Delete service (removes from clinic_service first, then service table)
app.delete('/api/admin/services/:id', authenticateToken, isAdmin, async (req, res) => {
  const serviceid = req.params.id;

  try {
    await db.promise().query('START TRANSACTION');

    // Delete from clinic_service first (foreign key)
    await db.promise().query(
      'DELETE FROM clinic_service WHERE serviceid = ?',
      [serviceid]
    );
    
    // Then delete from service
    await db.promise().query(
      'DELETE FROM service WHERE serviceid = ?',
      [serviceid]
    );

    await db.promise().query('COMMIT');

    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    await db.promise().query('ROLLBACK');
    console.error('Delete service error:', error);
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

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

// ==================== ADMIN CLINIC MANAGEMENT ROUTES ====================

// Get pending admin requests for a clinic (for approval)
app.get('/api/admin/clinic/:clinicid/pending-admins', authenticateToken, isAdmin, async (req, res) => {
  const clinicid = req.params.clinicid;

  try {
    const [requests] = await db.promise().query(
      `SELECT ca.*, u.fname, u.lname, u.phoneNum, c.email
       FROM clinic_admin ca
       JOIN user u ON ca.userid = u.userid
       JOIN credentials c ON u.userid = c.userid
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
        // Update credentials to link admin to clinic
        await db.promise().query(
          'UPDATE credentials SET clinicid = ? WHERE userid = ?',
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

// Change admin's clinic (requires approval)
app.post('/api/admin/request-clinic-change', authenticateToken, isAdmin, async (req, res) => {
  const { newClinicId } = req.body;
  const userid = req.user.userId;

  try {
    // Check if already has pending request
    const [existingRequest] = await db.promise().query(
      'SELECT * FROM clinic_admin WHERE userid = ? AND clinicid = ? AND status = ?',
      [userid, newClinicId, 'pending']
    );

    if (existingRequest.length > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'You already have a pending request for this clinic' 
      });
    }

    // Create new request
    await db.promise().query(
      'INSERT INTO clinic_admin (userid, clinicid, status, is_owner) VALUES (?, ?, ?, ?)',
      [userid, newClinicId, 'pending', 0]
    );

    res.json({ 
      success: true, 
      message: 'Clinic change request submitted' 
    });
  } catch (error) {
    console.error('Request clinic change error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get pending clinic registration requests (super admin only - for now any admin can see)
app.get('/api/admin/pending-clinic-registrations', authenticateToken, isAdmin, async (req, res) => {
  try {
    const [requests] = await db.promise().query(
      `SELECT cr.*, u.fname, u.lname, u.phoneNum, c.email
       FROM clinic_registration_request cr
       JOIN user u ON cr.userid = u.userid
       JOIN credentials c ON u.userid = c.userid
       WHERE cr.status = 'pending'
       ORDER BY cr.created_at DESC`
    );

    res.json({ success: true, requests });
  } catch (error) {
    console.error('Get pending clinics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/reject clinic registration
app.put('/api/admin/clinic-registration/:id', authenticateToken, isAdmin, async (req, res) => {
  const requestId = req.params.id;
  const { status } = req.body; // 'approved' or 'rejected'
  const approverId = req.user.userId;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status' });
  }

  try {
    await db.promise().query('START TRANSACTION');

    if (status === 'approved') {
      // Get request details
      const [request] = await db.promise().query(
        'SELECT * FROM clinic_registration_request WHERE request_id = ?',
        [requestId]
      );

      if (request.length > 0) {
        const req = request[0];

        // Create new clinic
        const [result] = await db.promise().query(
          'SELECT MAX(clinicid) as maxId FROM vetclinic'
        );
        const clinicid = (result[0].maxId || 0) + 1;

        await db.promise().query(
          'INSERT INTO vetclinic (clinicid, cname, location) VALUES (?, ?, ?)',
          [clinicid, req.clinic_name, req.clinic_location]
        );

        // Update credentials to link owner to clinic
        await db.promise().query(
          'UPDATE credentials SET clinicid = ? WHERE userid = ?',
          [clinicid, req.userid]
        );

        // Create clinic_admin record as owner
        await db.promise().query(
          'INSERT INTO clinic_admin (userid, clinicid, status, is_owner, approved_by, approved_at) VALUES (?, ?, ?, ?, ?, NOW())',
          [req.userid, clinicid, 'approved', 1, approverId]
        );

        // Update request with clinic ID
        await db.promise().query(
          'UPDATE clinic_registration_request SET status = ?, approved_by = ?, approved_at = NOW(), clinicid = ? WHERE request_id = ?',
          [status, approverId, clinicid, requestId]
        );
      }
    } else {
      // Just mark as rejected
      await db.promise().query(
        'UPDATE clinic_registration_request SET status = ?, approved_by = ?, approved_at = NOW() WHERE request_id = ?',
        [status, approverId, requestId]
      );
    }

    await db.promise().query('COMMIT');

    res.json({ 
      success: true, 
      message: `Clinic registration ${status} successfully` 
    });
  } catch (error) {
    await db.promise().query('ROLLBACK');
    console.error('Approve clinic error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});