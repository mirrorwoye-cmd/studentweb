export interface CourseRecord {
  caScore: number;
  attendance: number;
}

export interface RiskResult {
  status: string;
  statusLevel: "stable" | "warning" | "critical";
  flags: string[];
  avgAttendance: number;
  avgCaScore: number;
  totalCourses: number;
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
    };
  }

  const avgAttendance =
    records.reduce((s, r) => s + r.attendance, 0) / records.length;
  const avgCaScore =
    records.reduce((s, r) => s + r.caScore, 0) / records.length;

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
  };
}
