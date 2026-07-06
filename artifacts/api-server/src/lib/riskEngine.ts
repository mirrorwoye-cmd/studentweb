export interface CourseRecord {
  caScore: number;
  examScore: number;
  attendance: number;
  creditUnits: number;
  semester: string;
  academicSession: string;
}

export interface SemesterGPA {
  academicSession: string;
  semester: string;
  gpa: number;
  totalCreditUnits: number;
  earnedCreditUnits: number;
  courseCount: number;
}

export interface RiskResult {
  status: string;
  statusLevel: "stable" | "warning" | "critical";
  flags: string[];
  avgAttendance: number;
  avgCaScore: number;
  totalCourses: number;
  gpa: number;
  cgpa: number;
  semesterBreakdown: SemesterGPA[];
}

export function getGrade(total: number): { grade: string; gradePoint: number } {
  if (total >= 70) return { grade: "A", gradePoint: 5 };
  if (total >= 60) return { grade: "B", gradePoint: 4 };
  if (total >= 50) return { grade: "C", gradePoint: 3 };
  if (total >= 45) return { grade: "D", gradePoint: 2 };
  if (total >= 40) return { grade: "E", gradePoint: 1 };
  return { grade: "F", gradePoint: 0 };
}

export function computeGPA(records: CourseRecord[]): number {
  if (records.length === 0) return 0;
  const totalWeightedPoints = records.reduce((sum, r) => {
    const total = r.caScore + r.examScore;
    const { gradePoint } = getGrade(total);
    return sum + gradePoint * r.creditUnits;
  }, 0);
  const totalUnits = records.reduce((sum, r) => sum + r.creditUnits, 0);
  if (totalUnits === 0) return 0;
  return totalWeightedPoints / totalUnits;
}

function semesterKey(r: CourseRecord) {
  return `${r.academicSession}||${r.semester}`;
}

function semesterSortKey(s: SemesterGPA) {
  // Sort by session year first, then by semester name (First < Second)
  const year = parseInt(s.academicSession.split("/")[0]) || 0;
  const semOrder = s.semester === "First" ? 0 : 1;
  return year * 10 + semOrder;
}

export function runRiskAnalysis(records: CourseRecord[]): RiskResult {
  if (records.length === 0) {
    return {
      status: "Stable Standing",
      statusLevel: "stable",
      flags: ["No course uploads found"],
      avgAttendance: 0,
      avgCaScore: 0,
      totalCourses: 0,
      gpa: 0,
      cgpa: 0,
      semesterBreakdown: [],
    };
  }

  const avgAttendance =
    records.reduce((s, r) => s + r.attendance, 0) / records.length;
  const avgCaScore =
    records.reduce((s, r) => s + r.caScore, 0) / records.length;

  // CGPA across all courses
  const cgpa = computeGPA(records);

  // Per-semester GPA breakdown
  const semesterMap = new Map<string, CourseRecord[]>();
  for (const r of records) {
    const key = semesterKey(r);
    if (!semesterMap.has(key)) semesterMap.set(key, []);
    semesterMap.get(key)!.push(r);
  }

  const semesterBreakdown: SemesterGPA[] = [];
  for (const [key, semRecords] of semesterMap) {
    const [academicSession, semester] = key.split("||");
    const gpa = computeGPA(semRecords);
    const totalCreditUnits = semRecords.reduce((s, r) => s + r.creditUnits, 0);
    const earnedCreditUnits = semRecords.reduce((s, r) => {
      const { gradePoint } = getGrade(r.caScore + r.examScore);
      return s + (gradePoint > 0 ? r.creditUnits : 0);
    }, 0);
    semesterBreakdown.push({
      academicSession,
      semester,
      gpa,
      totalCreditUnits,
      earnedCreditUnits,
      courseCount: semRecords.length,
    });
  }

  semesterBreakdown.sort((a, b) => semesterSortKey(a) - semesterSortKey(b));

  // Current semester GPA = most recent semester
  const currentSemGPA =
    semesterBreakdown.length > 0
      ? semesterBreakdown[semesterBreakdown.length - 1].gpa
      : 0;

  const flags: string[] = [];

  if (avgAttendance < 75.0) {
    flags.push(
      `Attendance Default (${avgAttendance.toFixed(1)}% average is below NUC 75% threshold)`,
    );
  }
  if (avgCaScore < 16.0) {
    flags.push(
      `Deficient CA Warning (${avgCaScore.toFixed(1)}/40 average is below 40% milestone)`,
    );
  }

  let status: string;
  let statusLevel: "stable" | "warning" | "critical";

  if (flags.length >= 2 || avgAttendance < 60.0) {
    status = "Critical Risk";
    statusLevel = "critical";
  } else if (flags.length === 1) {
    status = "Elevated Warning";
    statusLevel = "warning";
  } else {
    status = "Stable Standing";
    statusLevel = "stable";
    flags.push("Satisfactory progress — all NUC thresholds met");
  }

  return {
    status,
    statusLevel,
    flags,
    avgAttendance,
    avgCaScore,
    totalCourses: records.length,
    gpa: currentSemGPA,
    cgpa,
    semesterBreakdown,
  };
}
