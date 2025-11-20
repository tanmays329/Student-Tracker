const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Initialize SQLite Database
const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeDatabase();
  }
});

// Create table and insert dummy data
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      dbms_marks INTEGER NOT NULL,
      oops_marks INTEGER NOT NULL,
      ml_marks INTEGER NOT NULL,
      total_marks INTEGER NOT NULL,
      dbms_attendance INTEGER NOT NULL,
      oops_attendance INTEGER NOT NULL,
      ml_attendance INTEGER NOT NULL
    )
  `, (err) => {
    if (err) {
      console.error('Error creating table:', err.message);
    } else {
      console.log('✅ Students table ready');
      
      // Check if data already exists
      db.get('SELECT COUNT(*) as count FROM students', (err, row) => {
        if (row.count === 0) {
          insertDummyData();
        } else {
          console.log('✅ Database already contains student data');
        }
      });
    }
  });
}

// Insert 10 dummy students
function insertDummyData() {
  const students = [
    { name: 'Rahul Sharma', dbms: 85, oops: 92, ml: 88 },
    { name: 'Priya Singh', dbms: 78, oops: 85, ml: 90 },
    { name: 'Amit Kumar', dbms: 92, oops: 88, ml: 85 },
    { name: 'Sneha Patel', dbms: 88, oops: 90, ml: 92 },
    { name: 'Vikas Verma', dbms: 75, oops: 80, ml: 78 },
    { name: 'Anjali Gupta', dbms: 95, oops: 93, ml: 96 },
    { name: 'Rohan Joshi', dbms: 82, oops: 87, ml: 84 },
    { name: 'Pooja Reddy', dbms: 90, oops: 88, ml: 91 },
    { name: 'Karan Mehta', dbms: 80, oops: 82, ml: 79 },
    { name: 'Divya Nair', dbms: 87, oops: 89, ml: 93 }
  ];

  const stmt = db.prepare(`
    INSERT INTO students (name, dbms_marks, oops_marks, ml_marks, total_marks, 
                         dbms_attendance, oops_attendance, ml_attendance)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  students.forEach(student => {
    const total = student.dbms + student.oops + student.ml;
    const attendance = Math.floor(Math.random() * 20) + 75; // Random attendance 75-95%
    
    stmt.run(
      student.name,
      student.dbms,
      student.oops,
      student.ml,
      total,
      attendance,
      Math.floor(Math.random() * 20) + 75,
      Math.floor(Math.random() * 20) + 75
    );
  });

  stmt.finalize(() => {
    console.log('✅ Inserted 10 dummy students into database');
  });
}

// API Routes

// Login endpoint
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Fixed credentials (dummy)
  if (username === 'professor' && password === 'pass123') {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Get all students
app.get('/students', (req, res) => {
  db.all('SELECT * FROM students ORDER BY id', [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
    } else {
      res.json({ students: rows });
    }
  });
});

// Update student by ID
app.put('/students/:id', (req, res) => {
  const { id } = req.params;
  const { dbms_marks, oops_marks, ml_marks, dbms_attendance, oops_attendance, ml_attendance } = req.body;
  
  const total_marks = dbms_marks + oops_marks + ml_marks;
  
  db.run(
    `UPDATE students 
     SET dbms_marks = ?, oops_marks = ?, ml_marks = ?, total_marks = ?,
         dbms_attendance = ?, oops_attendance = ?, ml_attendance = ?
     WHERE id = ?`,
    [dbms_marks, oops_marks, ml_marks, total_marks, 
     dbms_attendance, oops_attendance, ml_attendance, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
      } else {
        res.json({ 
          success: true, 
          message: 'Student updated successfully',
          changes: this.changes 
        });
      }
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📝 Login credentials: username="professor", password="pass123"`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('\n👋 Database connection closed');
    process.exit(0);
  });
});