import { Router } from "express";
import { db, usersTable, studentsTable, courseUploadsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";
import { runRiskAnalysis, getGrade } from "../lib/riskEngine";

const router = Router();

function requireLecturer(req: any, res: any, next: any) {
  if (!req.session.userId || req.session.role !== "lecturer") {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
}

router.use(requireLecturer);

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
    logger.error({ err }, "Lecturer list students error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/courses", async (req, res) => {
  try {
    const uploads = await db
      .select({
        id: courseUploadsTable.id,
        studentDbId: courseUploadsTable.studentDbId,
        studentId: studentsTable.studentId,
        studentName: usersTable.name,
        department: studentsTable.department,
        courseCode: courseUploadsTable.courseCode,
        courseTitle: courseUploadsTable.courseTitle,
        caScore: courseUploadsTable.caScore,
        examScore: courseUploadsTable.examScore,
        attendance: courseUploadsTable.attendance,
        creditUnits: courseUploadsTable.creditUnits,
        semester: courseUploadsTable.semester,
        academicSession: courseUploadsTable.academicSession,
        createdAt: courseUploadsTable.createdAt,
      })
      .from(courseUploadsTable)
      .innerJoin(studentsTable, eq(courseUploadsTable.studentDbId, studentsTable.id))
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id));

    const allUploads = await db
      .select({
        caScore: courseUploadsTable.caScore,
        examScore: courseUploadsTable.examScore,
        attendance: courseUploadsTable.attendance,
        creditUnits: courseUploadsTable.creditUnits,
        semester: courseUploadsTable.semester,
        academicSession: courseUploadsTable.academicSession,
        studentDbId: courseUploadsTable.studentDbId,
      })
      .from(courseUploadsTable);

    const result = uploads.map((u) => {
      const studentRecords = allUploads.filter((r) => r.studentDbId === u.studentDbId);
      const risk = runRiskAnalysis(studentRecords);
      const { grade, gradePoint } = getGrade(u.caScore + u.examScore);
      return {
        id: u.id,
        studentId: u.studentId,
        studentName: u.studentName,
        department: u.department,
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
    logger.error({ err }, "Lecturer list courses error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/courses", async (req, res) => {
  const { studentId, courseCode, courseTitle, caScore, examScore, attendance, creditUnits, semester, academicSession } = req.body as {
    studentId: string; courseCode: string; courseTitle: string;
    caScore: number; examScore: number; attendance: number;
    creditUnits?: number; semester?: string; academicSession?: string;
  };

  if (!studentId || !courseCode || !courseTitle || caScore == null || examScore == null || attendance == null) {
    return res.status(400).json({ error: "All fields are required" });
  }

  try {
    const [student] = await db
      .select({ id: studentsTable.id, studentId: studentsTable.studentId, name: usersTable.name, department: studentsTable.department })
      .from(studentsTable)
      .innerJoin(usersTable, eq(studentsTable.userId, usersTable.id))
      .where(eq(studentsTable.studentId, studentId));

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const [upload] = await db
      .insert(courseUploadsTable)
      .values({
        lecturerId: req.session.userId!,
        studentDbId: student.id,
        courseCode: courseCode.trim().toUpperCase(),
        courseTitle,
        caScore,
        examScore,
        attendance,
        creditUnits: creditUnits ?? 3,
        semester: semester ?? "First",
        academicSession: academicSession ?? "2024/2025",
      })
      .returning();

    const allRecords = await db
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

    const risk = runRiskAnalysis(allRecords);
    const { grade, gradePoint } = getGrade(upload.caScore + upload.examScore);

    return res.status(201).json({
      id: upload.id,
      studentId: student.studentId,
      studentName: student.name,
      department: student.department,
      courseCode: upload.courseCode,
      courseTitle: upload.courseTitle,
      caScore: upload.caScore,
      examScore: upload.examScore,
      attendance: upload.attendance,
      creditUnits: upload.creditUnits,
      semester: upload.semester,
      academicSession: upload.academicSession,
      grade,
      gradePoint,
      riskLabel: risk.status,
      createdAt: upload.createdAt,
    });
  } catch (err) {
    logger.error({ err }, "Create course upload error");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
