import { Router } from "express";
import { db, usersTable, studentsTable, courseUploadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";
import { runRiskAnalysis, getGrade } from "../lib/riskEngine";

const router = Router();

function requireStudent(req: any, res: any, next: any) {
  if (!req.session.userId || req.session.role !== "student") {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
}

router.use(requireStudent);

async function getStudentRecord(userId: number) {
  const [student] = await db
    .select({
      id: studentsTable.id,
      studentId: studentsTable.studentId,
      name: usersTable.name,
      email: usersTable.email,
      level: studentsTable.level,
      department: studentsTable.department,
    })
    .from(studentsTable)
    .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
    .where(eq(studentsTable.userId, userId));
  return student;
}

router.get("/profile", async (req, res) => {
  try {
    const student = await getStudentRecord(req.session.userId!);
    if (!student) {
      return res.status(404).json({ error: "Student profile not found" });
    }
    return res.json(student);
  } catch (err) {
    logger.error({ err }, "Get student profile error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/courses", async (req, res) => {
  try {
    const student = await getStudentRecord(req.session.userId!);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const uploads = await db
      .select()
      .from(courseUploadsTable)
      .where(eq(courseUploadsTable.studentDbId, student.id));

    const risk = runRiskAnalysis(uploads);

    const result = uploads.map((u) => {
      const { grade, gradePoint } = getGrade(u.caScore + u.examScore);
      return {
        id: u.id,
        studentId: student.studentId,
        studentName: student.name,
        department: student.department,
        courseCode: u.courseCode,
        courseTitle: u.courseTitle,
        caScore: u.caScore,
        examScore: u.examScore,
        attendance: u.attendance,
        creditUnits: u.creditUnits,
        semester: u.semester,
        academicSession: u.academicSession,
        grade,
        gradePoint,
        riskLabel: risk.status,
        createdAt: u.createdAt,
      };
    });

    return res.json(result);
  } catch (err) {
    logger.error({ err }, "Get student courses error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/risk", async (req, res) => {
  try {
    const student = await getStudentRecord(req.session.userId!);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const uploads = await db
      .select({
        caScore: courseUploadsTable.caScore,
        examScore: courseUploadsTable.examScore,
        attendance: courseUploadsTable.attendance,
        creditUnits: courseUploadsTable.creditUnits,
        semester: courseUploadsTable.semester,
        academicSession: courseUploadsTable.academicSession,
      })
      .from(courseUploadsTable)
      .where(eq(courseUploadsTable.studentDbId, student.id));

    const risk = runRiskAnalysis(uploads);
    return res.json(risk);
  } catch (err) {
    logger.error({ err }, "Get student risk error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
