import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAdminStats, getGetAdminStatsQueryKey,
  useListLecturers, getListLecturersQueryKey,
  useCreateLecturer,
  useListStudents, getListStudentsQueryKey,
  useCreateStudent,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { AlertTriangle, Users, GraduationCap, BookOpen, Shield, UserPlus, ChevronDown, ChevronUp } from "lucide-react";

function StatCard({ label, value, sub, color }: { label: string; value: number; sub?: string; color: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
      <span className={`text-3xl font-bold ${color}`}>{value}</span>
      {sub && <span className="text-xs text-slate-400">{sub}</span>}
    </div>
  );
}

function RiskPill({ level, count }: { level: string; count: number; }) {
  const styles: Record<string, string> = {
    critical: "bg-rose-50 text-rose-700 border-rose-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    stable: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <div className={`flex items-center justify-between px-4 py-3 rounded-lg border ${styles[level]}`}>
      <span className="font-semibold text-sm capitalize">{level === "critical" ? "Critical Risk" : level === "warning" ? "Elevated Warning" : "Stable Standing"}</span>
      <span className="font-bold text-lg">{count}</span>
    </div>
  );
}

export default function AdminDashboard() {
  const qc = useQueryClient();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: lecturers } = useListLecturers();
  const { data: students } = useListStudents();
  const createLecturer = useCreateLecturer({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListLecturersQueryKey() }); qc.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() }); setLForm({ name: "", email: "", password: "" }); setLSuccess(true); setTimeout(() => setLSuccess(false), 3000); } } });
  const createStudent = useCreateStudent({ mutation: { onSuccess: () => { qc.invalidateQueries({ queryKey: getListStudentsQueryKey() }); qc.invalidateQueries({ queryKey: getGetAdminStatsQueryKey() }); setSForm({ studentId: "", name: "", email: "", password: "", level: "", department: "" }); setSSuccess(true); setTimeout(() => setSSuccess(false), 3000); } } });

  const [lForm, setLForm] = useState({ name: "", email: "", password: "" });
  const [lSuccess, setLSuccess] = useState(false);
  const [lError, setLError] = useState("");
  const [sForm, setSForm] = useState({ studentId: "", name: "", email: "", password: "", level: "", department: "" });
  const [sSuccess, setSSuccess] = useState(false);
  const [sError, setSError] = useState("");
  const [showStudents, setShowStudents] = useState(false);

  const handleLecturer = (e: React.FormEvent) => {
    e.preventDefault();
    setLError("");
    createLecturer.mutate({ data: lForm }, { onError: (err: any) => setLError(err?.data?.error ?? "Failed to register") });
  };

  const handleStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setSError("");
    createStudent.mutate({ data: sForm }, { onError: (err: any) => setSError(err?.data?.error ?? "Failed to register") });
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Stats */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-3">System Overview</h2>
          {statsLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 h-24 animate-pulse" />)}
            </div>
          ) : stats ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Lecturers" value={stats.totalLecturers} sub="Registered faculty" color="text-slate-900" />
              <StatCard label="Students" value={stats.totalStudents} sub="Enrolled students" color="text-slate-900" />
              <StatCard label="Course Records" value={stats.totalCourseUploads} sub="Assessment uploads" color="text-slate-900" />
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block mb-2">Risk Breakdown</span>
                <div className="space-y-1.5">
                  <RiskPill level="critical" count={stats.criticalCount} />
                  <RiskPill level="warning" count={stats.warningCount} />
                  <RiskPill level="stable" count={stats.stableCount} />
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Register Lecturer */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Register Faculty Lecturer</h3>
            </div>
            {lSuccess && <div className="mb-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">Lecturer account created successfully.</div>}
            {lError && <div className="mb-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">{lError}</div>}
            <form onSubmit={handleLecturer} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Full Name</label>
                <input required value={lForm.name} onChange={e => setLForm(p => ({ ...p, name: e.target.value }))} placeholder="Prof. A. Johnson" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Email Address</label>
                <input type="email" required value={lForm.email} onChange={e => setLForm(p => ({ ...p, email: e.target.value }))} placeholder="lecturer@uni.edu.ng" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Password</label>
                <input type="password" required value={lForm.password} onChange={e => setLForm(p => ({ ...p, password: e.target.value }))} placeholder="Set a secure password" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
              </div>
              <button type="submit" disabled={createLecturer.isPending} className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2 rounded-lg text-sm transition-all">
                {createLecturer.isPending ? "Registering..." : "Authorize Lecturer Access"}
              </button>
            </form>

            {/* Lecturer list */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Registered Lecturers ({lecturers?.length ?? 0})</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {lecturers?.map(l => (
                  <div key={l.id} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg">
                    <div>
                      <p className="text-xs font-semibold text-slate-800">{l.name}</p>
                      <p className="text-xs text-slate-500">{l.email}</p>
                    </div>
                    <span className="text-[10px] bg-blue-100 text-blue-700 font-semibold px-2 py-0.5 rounded uppercase">Lecturer</span>
                  </div>
                ))}
                {!lecturers?.length && <p className="text-xs text-slate-400 italic">No lecturers registered yet.</p>}
              </div>
            </div>
          </div>

          {/* Register Student */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Register Student</h3>
            </div>
            {sSuccess && <div className="mb-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">Student account created successfully.</div>}
            {sError && <div className="mb-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">{sError}</div>}
            <form onSubmit={handleStudent} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Student ID</label>
                  <input required value={sForm.studentId} onChange={e => setSForm(p => ({ ...p, studentId: e.target.value }))} placeholder="RUN/CMP/23/1005" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Full Name</label>
                  <input required value={sForm.name} onChange={e => setSForm(p => ({ ...p, name: e.target.value }))} placeholder="Firstname Lastname" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Email</label>
                <input type="email" required value={sForm.email} onChange={e => setSForm(p => ({ ...p, email: e.target.value }))} placeholder="student@uni.edu.ng" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 mb-1 block">Password</label>
                <input type="password" required value={sForm.password} onChange={e => setSForm(p => ({ ...p, password: e.target.value }))} placeholder="Set a secure password" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Level</label>
                  <select required value={sForm.level} onChange={e => setSForm(p => ({ ...p, level: e.target.value }))} className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white">
                    <option value="">Select...</option>
                    <option>100 Level</option><option>200 Level</option><option>300 Level</option><option>400 Level</option><option>500 Level</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1 block">Department</label>
                  <input required value={sForm.department} onChange={e => setSForm(p => ({ ...p, department: e.target.value }))} placeholder="Computer Science" className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500" />
                </div>
              </div>
              <button type="submit" disabled={createStudent.isPending} className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2 rounded-lg text-sm transition-all">
                {createStudent.isPending ? "Registering..." : "Enroll Student"}
              </button>
            </form>

            {/* Student list toggle */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <button onClick={() => setShowStudents(p => !p)} className="flex items-center justify-between w-full text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                <span>Enrolled Students ({students?.length ?? 0})</span>
                {showStudents ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {showStudents && (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {students?.map(s => (
                    <div key={s.id} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{s.name}</p>
                        <p className="text-xs text-slate-500">{s.studentId} — {s.department}</p>
                      </div>
                      <span className="text-[10px] bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded uppercase">{s.level}</span>
                    </div>
                  ))}
                  {!students?.length && <p className="text-xs text-slate-400 italic">No students registered yet.</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
