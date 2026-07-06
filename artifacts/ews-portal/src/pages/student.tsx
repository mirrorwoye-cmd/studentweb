import {
  useGetStudentProfile,
  useGetStudentCourses,
  useGetStudentRisk,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { AlertTriangle, ShieldCheck, AlertCircle, BookOpen, User, TrendingUp, BarChart2 } from "lucide-react";

const RISK_CONFIG = {
  critical: {
    icon: <AlertCircle className="w-5 h-5 text-rose-700" />,
    banner: "bg-rose-50 border-rose-200 text-rose-800",
    badge: "bg-rose-100 text-rose-700",
  },
  warning: {
    icon: <AlertTriangle className="w-5 h-5 text-amber-700" />,
    banner: "bg-amber-50 border-amber-200 text-amber-800",
    badge: "bg-amber-100 text-amber-700",
  },
  stable: {
    icon: <ShieldCheck className="w-5 h-5 text-emerald-700" />,
    banner: "bg-emerald-50 border-emerald-200 text-emerald-800",
    badge: "bg-emerald-100 text-emerald-700",
  },
};

function gradeColor(grade: string) {
  if (grade === "A") return "text-emerald-600";
  if (grade === "B") return "text-blue-600";
  if (grade === "C") return "text-amber-600";
  if (grade === "D") return "text-orange-500";
  if (grade === "E") return "text-rose-500";
  return "text-rose-700";
}

function gpaColor(gpa: number) {
  if (gpa >= 4.5) return "text-emerald-600";
  if (gpa >= 3.5) return "text-blue-600";
  if (gpa >= 2.5) return "text-amber-600";
  if (gpa >= 1.5) return "text-orange-500";
  return "text-rose-600";
}

function gpaClass(gpa: number) {
  if (gpa >= 4.5) return "First Class";
  if (gpa >= 3.5) return "2nd Class Upper";
  if (gpa >= 2.5) return "2nd Class Lower";
  if (gpa >= 1.5) return "Third Class";
  if (gpa > 0) return "Pass";
  return "—";
}

function gpaBarWidth(gpa: number) {
  return `${Math.min(100, (gpa / 5) * 100).toFixed(1)}%`;
}

function gpaBarColor(gpa: number) {
  if (gpa >= 4.5) return "bg-emerald-500";
  if (gpa >= 3.5) return "bg-blue-500";
  if (gpa >= 2.5) return "bg-amber-500";
  if (gpa >= 1.5) return "bg-orange-400";
  return "bg-rose-500";
}

export default function StudentDashboard() {
  const { data: profile, isLoading: profileLoading } = useGetStudentProfile();
  const { data: courses, isLoading: coursesLoading } = useGetStudentCourses();
  const { data: risk, isLoading: riskLoading } = useGetStudentRisk();

  const riskCfg = RISK_CONFIG[risk?.statusLevel ?? "stable"];

  // Group courses by session+semester for the table
  const groupedCourses = courses
    ? courses.reduce((acc, c) => {
        const key = `${c.academicSession}||${c.semester}`;
        if (!acc[key]) acc[key] = [];
        acc[key].push(c);
        return acc;
      }, {} as Record<string, typeof courses>)
    : {};

  const semesterKeys = Object.keys(groupedCourses).sort((a, b) => {
    const [sessionA, semA] = a.split("||");
    const [sessionB, semB] = b.split("||");
    const yearA = parseInt(sessionA.split("/")[0]) * 10 + (semA === "First" ? 0 : 1);
    const yearB = parseInt(sessionB.split("/")[0]) * 10 + (semB === "First" ? 0 : 1);
    return yearA - yearB;
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Profile + Risk banner */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Student Profile</h3>
            </div>
            {profileLoading ? (
              <div className="space-y-2 animate-pulse">
                {[...Array(4)].map((_, i) => <div key={i} className="h-5 bg-slate-100 rounded" />)}
              </div>
            ) : profile ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                    {profile.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{profile.name}</p>
                    <p className="text-xs text-slate-500">{profile.email}</p>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Student ID</span>
                    <span className="text-xs font-mono font-semibold text-slate-700">{profile.studentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Level</span>
                    <span className="text-xs font-semibold text-slate-700">{profile.level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</span>
                    <span className="text-xs font-semibold text-slate-700">{profile.department}</span>
                  </div>
                  {risk && risk.totalCourses > 0 && (
                    <div className="flex justify-between pt-1 border-t border-slate-100">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">CGPA</span>
                      <span className={`text-xs font-bold ${gpaColor(risk.cgpa)}`}>
                        {risk.cgpa.toFixed(2)} <span className="text-slate-400 font-normal">({gpaClass(risk.cgpa)})</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Risk status */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold text-slate-900 text-sm mb-4">NUC Early Warning Status</h3>
            {riskLoading ? (
              <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
            ) : risk ? (
              <div className="space-y-4">
                <div className={`flex items-center gap-3 px-5 py-4 rounded-xl border ${riskCfg.banner}`}>
                  {riskCfg.icon}
                  <div>
                    <p className="font-bold text-lg">{risk.status}</p>
                    <p className="text-sm opacity-80">{risk.totalCourses} course{risk.totalCourses !== 1 ? "s" : ""} on record</p>
                  </div>
                  <span className={`ml-auto text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${riskCfg.badge}`}>
                    {risk.statusLevel}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Avg. Attendance</p>
                    <p className={`text-2xl font-bold ${risk.avgAttendance < 75 ? "text-rose-600" : "text-emerald-600"}`}>
                      {risk.avgAttendance.toFixed(1)}%
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">NUC min: 75%</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Avg. CA Score</p>
                    <p className={`text-2xl font-bold ${risk.avgCaScore < 16 ? "text-rose-600" : "text-emerald-600"}`}>
                      {risk.avgCaScore.toFixed(1)}<span className="text-sm text-slate-400 font-normal">/40</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">Milestone: 16/40</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Current GPA</p>
                    <p className={`text-2xl font-bold ${gpaColor(risk.gpa)}`}>
                      {risk.totalCourses > 0 ? risk.gpa.toFixed(2) : "—"}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {risk.semesterBreakdown.length > 0
                        ? `${risk.semesterBreakdown[risk.semesterBreakdown.length - 1].semester} Sem.`
                        : "5-point scale"}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">CGPA</p>
                    <p className={`text-2xl font-bold ${gpaColor(risk.cgpa)}`}>
                      {risk.totalCourses > 0 ? risk.cgpa.toFixed(2) : "—"}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{risk.totalCourses > 0 ? gpaClass(risk.cgpa) : "No data"}</p>
                  </div>
                </div>

                {risk.flags.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">NUC Compliance Flags</p>
                    {risk.flags.map((flag, i) => (
                      <div key={i} className={`flex items-start gap-2 px-3 py-2 rounded-lg text-xs font-medium ${risk.statusLevel === "stable" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                        {risk.statusLevel === "stable"
                          ? <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                          : <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
                        {flag}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Semester GPA Breakdown */}
        {risk && risk.semesterBreakdown.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Semester GPA Breakdown</h3>
              <div className="ml-auto flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-500">
                  Cumulative GPA: <span className={`font-bold ${gpaColor(risk.cgpa)}`}>{risk.cgpa.toFixed(2)}</span>
                  <span className="text-slate-400 ml-1">({gpaClass(risk.cgpa)})</span>
                </span>
              </div>
            </div>
            <div className="space-y-3">
              {risk.semesterBreakdown.map((sem, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-36 shrink-0">
                    <p className="text-xs font-semibold text-slate-700">{sem.academicSession}</p>
                    <p className="text-xs text-slate-400">{sem.semester} Semester</p>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-500">{sem.courseCount} course{sem.courseCount !== 1 ? "s" : ""} · {sem.totalCreditUnits} units</span>
                      <span className={`text-sm font-bold ${gpaColor(sem.gpa)}`}>{sem.gpa.toFixed(2)}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${gpaBarColor(sem.gpa)}`}
                        style={{ width: gpaBarWidth(sem.gpa) }}
                      />
                    </div>
                  </div>
                  <div className="w-24 shrink-0 text-right">
                    <span className="text-xs text-slate-500">{gpaClass(sem.gpa)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Course records grouped by semester */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            <h3 className="font-bold text-slate-900 text-sm">Course Assessment Records</h3>
          </div>
          {coursesLoading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
            </div>
          ) : courses?.length ? (
            <div className="space-y-6">
              {semesterKeys.map(key => {
                const [session, sem] = key.split("||");
                const semCourses = groupedCourses[key];
                const semData = risk?.semesterBreakdown.find(
                  s => s.academicSession === session && s.semester === sem
                );
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-bold text-slate-700">{session}</span>
                        <span className="text-xs text-slate-400 ml-2">— {sem} Semester</span>
                      </div>
                      {semData && (
                        <span className={`text-xs font-bold ${gpaColor(semData.gpa)}`}>
                          Semester GPA: {semData.gpa.toFixed(2)}
                          <span className="text-slate-400 font-normal ml-1">({semData.earnedCreditUnits}/{semData.totalCreditUnits} units earned)</span>
                        </span>
                      )}
                    </div>
                    <div className="overflow-x-auto -mx-2">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left">
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Course</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Units</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">CA /40</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Exam /60</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Total</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Grade</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Points</th>
                            <th className="pb-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wider text-center">Attendance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {semCourses.map(c => {
                            const total = c.caScore + c.examScore;
                            return (
                              <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                <td className="py-3 px-2">
                                  <p className="font-semibold text-slate-800 text-xs">{c.courseCode}</p>
                                  <p className="text-slate-400 text-xs">{c.courseTitle}</p>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className="text-xs text-slate-600 font-medium">{c.creditUnits}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`font-semibold text-xs ${c.caScore < 16 ? "text-rose-600" : "text-slate-700"}`}>{c.caScore}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className="font-semibold text-xs text-slate-700">{c.examScore}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`font-semibold text-xs ${total < 40 ? "text-rose-600" : total >= 70 ? "text-emerald-600" : "text-amber-600"}`}>{total}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`font-bold text-sm ${gradeColor(c.grade)}`}>{c.grade}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`font-semibold text-xs ${gradeColor(c.grade)}`}>{c.gradePoint}</span>
                                </td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`font-semibold text-xs ${c.attendance < 75 ? "text-rose-600" : "text-emerald-600"}`}>{c.attendance}%</span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <BookOpen className="w-8 h-8 mb-2 opacity-40" />
              <p className="text-sm font-medium">No course records yet</p>
              <p className="text-xs mt-1">Your lecturer will upload your assessment scores here.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
