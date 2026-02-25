import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import * as XLSX from "xlsx";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "eduexam-secret-key";
const PORT = 3000;

// Initialize Database
const db = new Database("exam_platform.db");

// Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT
  );

  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS exams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id INTEGER,
    title TEXT,
    description TEXT,
    duration_minutes INTEGER,
    is_active INTEGER DEFAULT 1,
    FOREIGN KEY(class_id) REFERENCES classes(id)
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id INTEGER,
    question_text TEXT,
    question_image TEXT,
    option_a TEXT,
    option_a_image TEXT,
    option_b TEXT,
    option_b_image TEXT,
    option_c TEXT,
    option_c_image TEXT,
    option_d TEXT,
    option_d_image TEXT,
    correct_option TEXT, -- 'A', 'B', 'C', 'D'
    FOREIGN KEY(exam_id) REFERENCES exams(id)
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    mobile TEXT UNIQUE,
    class_id INTEGER,
    FOREIGN KEY(class_id) REFERENCES classes(id)
  );

  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER,
    exam_id INTEGER,
    score INTEGER,
    total_questions INTEGER,
    percentage REAL,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, exam_id),
    FOREIGN KEY(student_id) REFERENCES students(id),
    FOREIGN KEY(exam_id) REFERENCES exams(id)
  );
`);

// Seed Admin if not exists
const adminCheck = db.prepare("SELECT * FROM admins WHERE username = ?").get("admin");
if (!adminCheck) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO admins (username, password) VALUES (?, ?)").run("admin", hashedPassword);
}

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer Setup for Image Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use("/uploads", express.static("uploads"));

  // --- ADMIN AUTH ---
  app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;
    const admin = db.prepare("SELECT * FROM admins WHERE username = ?").get(username);
    if (admin && bcrypt.compareSync(password, admin.password)) {
      const token = jwt.sign({ id: admin.id, username: admin.username }, JWT_SECRET, { expiresIn: "24h" });
      res.json({ success: true, token });
    } else {
      res.status(401).json({ success: false, message: "Invalid credentials" });
    }
  });

  const authenticateAdmin = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.admin = decoded;
      next();
    } catch (err) {
      res.status(401).json({ message: "Invalid token" });
    }
  };

  // --- CLASSES ---
  app.get("/api/classes", (req, res) => {
    const classes = db.prepare("SELECT * FROM classes").all();
    res.json(classes);
  });

  app.post("/api/classes", authenticateAdmin, (req, res) => {
    const { name } = req.body;
    try {
      db.prepare("INSERT INTO classes (name) VALUES (?)").run(name);
      res.json({ success: true });
    } catch (err) {
      res.status(400).json({ message: "Class already exists" });
    }
  });

  // --- EXAMS ---
  app.get("/api/exams", (req, res) => {
    const { class_id } = req.query;
    let query = "SELECT exams.*, classes.name as class_name FROM exams JOIN classes ON exams.class_id = classes.id";
    let params: any[] = [];
    if (class_id) {
      query += " WHERE class_id = ?";
      params.push(class_id);
    }
    const exams = db.prepare(query).all(...params);
    res.json(exams);
  });

  app.post("/api/exams", authenticateAdmin, (req, res) => {
    const { class_id, title, description, duration_minutes } = req.body;
    const result = db.prepare("INSERT INTO exams (class_id, title, description, duration_minutes) VALUES (?, ?, ?, ?)").run(class_id, title, description, duration_minutes);
    res.json({ success: true, id: result.lastInsertRowid });
  });

  app.patch("/api/exams/:id/toggle", authenticateAdmin, (req, res) => {
    const { id } = req.params;
    const exam = db.prepare("SELECT is_active FROM exams WHERE id = ?").get(id) as any;
    db.prepare("UPDATE exams SET is_active = ? WHERE id = ?").run(exam.is_active ? 0 : 1, id);
    res.json({ success: true });
  });

  // --- QUESTIONS ---
  app.get("/api/exams/:id/questions", (req, res) => {
    const questions = db.prepare("SELECT * FROM questions WHERE exam_id = ?").all(req.params.id);
    res.json(questions);
  });

  app.post("/api/questions", authenticateAdmin, upload.fields([
    { name: 'question_image', maxCount: 1 },
    { name: 'option_a_image', maxCount: 1 },
    { name: 'option_b_image', maxCount: 1 },
    { name: 'option_c_image', maxCount: 1 },
    { name: 'option_d_image', maxCount: 1 }
  ]), (req: any, res) => {
    const { exam_id, question_text, option_a, option_b, option_c, option_d, correct_option } = req.body;
    const files = req.files || {};
    
    const question_image = files.question_image ? `/uploads/${files.question_image[0].filename}` : null;
    const option_a_image = files.option_a_image ? `/uploads/${files.option_a_image[0].filename}` : null;
    const option_b_image = files.option_b_image ? `/uploads/${files.option_b_image[0].filename}` : null;
    const option_c_image = files.option_c_image ? `/uploads/${files.option_c_image[0].filename}` : null;
    const option_d_image = files.option_d_image ? `/uploads/${files.option_d_image[0].filename}` : null;

    db.prepare(`
      INSERT INTO questions (
        exam_id, question_text, question_image, 
        option_a, option_a_image, 
        option_b, option_b_image, 
        option_c, option_c_image, 
        option_d, option_d_image, 
        correct_option
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      exam_id, question_text, question_image,
      option_a, option_a_image,
      option_b, option_b_image,
      option_c, option_c_image,
      option_d, option_d_image,
      correct_option
    );
    res.json({ success: true });
  });

  // --- EXCEL BULK UPLOAD ---
  app.post("/api/admin/upload-students", authenticateAdmin, upload.single("file"), (req: any, res) => {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]) as any[];

    const insert = db.prepare("INSERT OR IGNORE INTO students (name, mobile, class_id) VALUES (?, ?, ?)");
    const transaction = db.transaction((students) => {
      for (const s of students) {
        // Find class_id by name
        const cls = db.prepare("SELECT id FROM classes WHERE name = ?").get(s.Class) as any;
        if (cls) {
          insert.run(s.Name, String(s.Mobile), cls.id);
        }
      }
    });
    transaction(data);
    fs.unlinkSync(req.file.path);
    res.json({ success: true, count: data.length });
  });

  app.post("/api/admin/upload-questions", authenticateAdmin, upload.single("file"), (req: any, res) => {
    const { exam_id } = req.body;
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const workbook = XLSX.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]) as any[];

    const insert = db.prepare(`
      INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const transaction = db.transaction((qs) => {
      for (const q of qs) {
        insert.run(exam_id, q.Question, q.A, q.B, q.C, q.D, q.Correct);
      }
    });
    transaction(data);
    fs.unlinkSync(req.file.path);
    res.json({ success: true, count: data.length });
  });

  // --- RESULTS ---
  app.get("/api/results", authenticateAdmin, (req, res) => {
    const { class_id, exam_id } = req.query;
    let query = `
      SELECT results.*, students.name as student_name, students.mobile as student_mobile, 
             classes.name as class_name, exams.title as exam_title
      FROM results
      JOIN students ON results.student_id = students.id
      JOIN exams ON results.exam_id = exams.id
      JOIN classes ON students.class_id = classes.id
    `;
    let params: any[] = [];
    let conditions: string[] = [];
    if (class_id) {
      conditions.push("students.class_id = ?");
      params.push(class_id);
    }
    if (exam_id) {
      conditions.push("results.exam_id = ?");
      params.push(exam_id);
    }
    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }
    query += " ORDER BY results.completed_at DESC";
    const results = db.prepare(query).all(...params);
    res.json(results);
  });

  // --- STUDENT SIDE ---
  app.post("/api/student/login", (req, res) => {
    const { mobile } = req.body;
    const student = db.prepare(`
      SELECT students.*, classes.name as class_name 
      FROM students 
      JOIN classes ON students.class_id = classes.id 
      WHERE mobile = ?
    `).get(mobile) as any;

    if (student) {
      res.json({ success: true, student });
    } else {
      res.status(404).json({ success: false, message: "Mobile number not registered" });
    }
  });

  app.get("/api/student/exams/:class_id", (req, res) => {
    const { class_id } = req.params;
    const { student_id } = req.query;
    
    // Get exams for class and check if already attempted
    const exams = db.prepare(`
      SELECT exams.*, 
             (SELECT COUNT(*) FROM results WHERE results.student_id = ? AND results.exam_id = exams.id) as attempted
      FROM exams 
      WHERE class_id = ? AND is_active = 1
    `).all(student_id, class_id);
    
    res.json(exams);
  });

  app.post("/api/student/submit-exam", (req, res) => {
    const { student_id, exam_id, answers } = req.body; // answers: { question_id: selected_option }
    
    const questions = db.prepare("SELECT id, correct_option FROM questions WHERE exam_id = ?").all(exam_id) as any[];
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correct_option) {
        score++;
      }
    });

    const percentage = (score / questions.length) * 100;

    try {
      db.prepare(`
        INSERT INTO results (student_id, exam_id, score, total_questions, percentage)
        VALUES (?, ?, ?, ?, ?)
      `).run(student_id, exam_id, score, questions.length, percentage);
      
      res.json({ success: true, score, total: questions.length, percentage });
    } catch (err) {
      res.status(400).json({ message: "Exam already attempted" });
    }
  });

  // --- DASHBOARD STATS ---
  app.get("/api/admin/stats", authenticateAdmin, (req, res) => {
    const totalExams = db.prepare("SELECT COUNT(*) as count FROM exams").get() as any;
    const totalStudents = db.prepare("SELECT COUNT(*) as count FROM students").get() as any;
    const totalResults = db.prepare("SELECT COUNT(*) as count FROM results").get() as any;
    const avgScore = db.prepare("SELECT AVG(percentage) as avg FROM results").get() as any;

    const classWiseResults = db.prepare(`
      SELECT classes.name, COUNT(results.id) as result_count, AVG(results.percentage) as avg_percentage
      FROM classes
      LEFT JOIN students ON classes.id = students.class_id
      LEFT JOIN results ON students.id = results.student_id
      GROUP BY classes.id
    `).all();

    res.json({
      totalExams: totalExams.count,
      totalStudents: totalStudents.count,
      totalResults: totalResults.count,
      avgScore: avgScore.avg || 0,
      classWiseResults
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
