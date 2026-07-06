import { Router } from "express";
import { db, usersTable, studentsTable, courseUploadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";
import { runRiskAnalysis } from "../lib/riskEngine";

const router = Router();

function requireAdmin(req: any, res: any, next: any) {
  if (!req.session.userId || req.session.role !== "admin") {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
}

router.use(requireAdmin);

router.get("/lecturers", async (req, res) => {
  try {
    const lecturers = await db
      .select({ id: usersTable.id, email: usersTable.email, name: usersTable.name, createdAt: usersTable.createdAt })
      .from(usersTable)
      .where(eq(usersTable.role, "lecturer"));
    return res.json(lecturers);
  } catch (err) {
    logger.error({ err }, "List lecturers error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/lecturers", async (req, res) => {
  const { email, name, password } = req.body as { email: string; name: string; password: string };
  if (!email || !name || !password) {
    return res.status(400).json({ error: "Email, name, and password are required" });
  }
  try {
    const [lecturer] = await db
      .insert(usersTable)
      .values({ email: email.trim().toLowerCase(), name, passwordHash: password, role: "lecturer" })
      .returning({ id: usersTable.id, email: usersTable.email, name: usersTable.name, createdAt: usersTable.createdAt });
    return res.status(201).json(lecturer);
  } catch (err: any) {
    if (err?.code === "23505") {
      return res.status(409).json({ error: "Email already registered" });
    }
    logger.error({ err }, "Create lecturer error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/students", async (req, res) => {
  try {
    const students = await db
      .select({
        id: studentsTable.id,
        studentId: studentsTable.studentId,
        name: usersTable.name,
        email: usersTable.email,
        level: studentsTable.level,
        department: studentsTable.department,
      })
      .from(studentsTable)
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id));
    return res.json(students);
  } catch (err) {
    logger.error({ err }, "List students error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/students", async (req, res) => {
  const { studentId, name, email, password, level, department } = req.body as {
    studentId: string; name: string; email: string; password: string; level: string; department: string;
  };
  if (!studentId || !name || !email || !password || !level || !department) {
    return res.status(400).json({ error: "All fields are required" });
  }
  try {
    const [user] = await db
      .insert(usersTable)
      .values({ email: email.trim().toLowerCase(), name, passwordHash: password, role: "student" })
      .returning();
    const [student] = await db
      .insert(studentsTable)
      .values({ userId: user.id, studentId, level, department })
      .returning();
    return res.status(201).json({
      id: student.id,
      studentId: student.studentId,
      name: user.name,
      email: user.email,
      level: student.level,
      department: student.department,
    });
  } catch (err: any) {
    if (err?.code === "23505") {
      return res.status(409).json({ error: "Email or student ID already registered" });
    }
    logger.error({ err }, "Create student error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const [lecturerRows, studentRows, uploadRows] = await Promise.all([
      db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.role, "lecturer")),
      db.select({ id: studentsTable.id, studentId: studentsTable.studentId }).from(studentsTable),
      db.select({ caScore: courseUploadsTable.caScore, attendance: courseUploadsTable.attendance, studentDbId: courseUploadsTable.studentDbId }).from(courseUploadsTable),
    ]);

    const studentIds = studentRows.map((s) => s.studentId);
    let criticalCount = 0;
    let warningCount = 0;
    let stableCount = 0;

    for (const s of studentRows) {
      const records = uploadRows.filter((u) => u.studentDbId === s.id);
      const risk = runRiskAnalysis(records);
      if (records.length > 0) {
        if (risk.statusLevel === "critical") criticalCount++;
        else if (risk.statusLevel === "warning") warningCount++;
        else stableCount++;
      }
    }

    return res.json({
      totalLecturers: lecturerRows.length,
      totalStudents: studentRows.length,
      totalCourseUploads: uploadRows.length,
      criticalCount,
      warningCount,
      stableCount,
    });
  } catch (err) {
    logger.error({ err }, "Admin stats error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
