import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListCourseUploads, getListCourseUploadsQueryKey,
  useCreateCourseUpload,
  useListStudentsForLecturer,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout";
import { Upload, BookOpen } from "lucide-react";

const RISK_STYLES: Record<string, string> = {
  "Critical Risk": "bg-rose-50 text-rose-700 border border-rose-200",
  "Elevated Warning": "bg-amber-50 text-amber-700 border border-amber-200",
  "Stable Standing": "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

const SESSIONS = ["2022/2023", "2023/2024", "2024/2025", "2025/2026"];

export default function LecturerDashboard() {
  const qc = useQueryClient();
  const { data: uploads, isLoading } = useListCourseUploads();
  const { data: students } = useListStudentsForLecturer();
  const createUpload = useCreateCourseUpload({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCourseUploadsQueryKey() });
        setForm({ studentId: "", courseCode: "", courseTitle: "", caScore: "", examScore: "", attendance: "", creditUnits: "3", semester: "First", academicSession: "2024/2025" });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      },
    },
  });

  const [form, setForm] = useState({
    studentId: "", courseCode: "", courseTitle: "",
    caScore: "", examScore: "", attendance: "",
    creditUnits: "3", semester: "First", academicSession: "2024/2025",
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    createUpload.mutate({
      data: {
        studentId: form.studentId,
        courseCode: form.courseCode,
        courseTitle: form.courseTitle,
        caScore: parseFloat(form.caScore),
        examScore: parseFloat(form.examScore),
        attendance: parseFloat(form.attendance),
        creditUnits: parseInt(form.creditUnits) || 3,
        semester: form.semester as "First" | "Second",
        academicSession: form.academicSession,
      },
    }, {
      onError: (err: any) => setError(err?.data?.error ?? "Upload failed"),
    });
  };

  const f = (v: string, key: string) => setForm(p => ({ ...p, [key]: v }));

  const inputCls = "w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white";
  const labelCls = "text-xs font-semibold text-slate-600 mb-1 block";

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upload form */}
          <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Upload Course Assessment</h3>
            </div>
            {success && <div className="mb-3 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-medium">Record uploaded and synced.</div>}
            {error && <div className="mb-3 px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className={labelCls}>Student</label>
                <select required value={form.studentId} onChange={e => f(e.target.value, "studentId")} className={inputCls}>
                  <option value="">Select student...</option>
                  {students?.map(s => (
                    <option key={s.id} value={s.studentId}>{s.name} ({s.studentId})</option>
                  ))}
                </select>
              </div>

              {/* Academic session + semester */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Session</label>
                  <select value={form.academicSession} onChange={e => f(e.target.value, "academicSession")} className={inputCls}>
                    {SESSIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Semester</label>
                  <select value={form.semester} onChange={e => f(e.target.value, "semester")} className={inputCls}>
                    <option value="First">First</option>
                    <option value="Second">Second</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Course Code</label>
                <input required value={form.courseCode} onChange={e => f(e.target.value, "courseCode")} placeholder="e.g. CMP 401" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Course Title</label>
                <input required value={form.courseTitle} onChange={e => f(e.target.value, "courseTitle")} placeholder="e.g. Data Structures" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>CA Score <span className="text-slate-400 font-normal">/40</span></label>
                  <input required type="number" min={0} max={40} step={0.1} value={form.caScore} onChange={e => f(e.target.value, "caScore")} placeholder="0–40" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Exam <span className="text-slate-400 font-normal">/60</span></label>
                  <input required type="number" min={0} max={60} step={0.1} value={form.examScore} onChange={e => f(e.target.value, "examScore")} placeholder="0–60" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Attendance <span className="text-slate-400 font-normal">%</span></label>
                  <input required type="number" min={0} max={100} step={0.1} value={form.attendance} onChange={e => f(e.target.value, "attendance")} placeholder="0–100" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Credit Units</label>
                  <select value={form.creditUnits} onChange={e => f(e.target.value, "creditUnits")} className={inputCls}>
                    {[1,2,3,4,5,6].map(u => <option key={u} value={u}>{u} unit{u !== 1 ? "s" : ""}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" disabled={createUpload.isPending} className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold py-2 rounded-lg text-sm transition-all mt-1">
                {createUpload.isPending ? "Uploading..." : "Submit to Dashboard"}
              </button>
            </form>
          </div>

          {/* Uploads table */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-900 text-sm">Assessment Records ({uploads?.length ?? 0})</h3>
            </div>
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />)}
              </div>
            ) : uploads?.length ? (
              <div className="overflow-x-auto -mx-2">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b border-slate-100">
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Course</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Session / Sem</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">CA</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Exam</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Grade</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Attend.</th>
                      <th className="pb-2 px-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uploads.map(u => (
                      <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-2">
                          <p className="font-semibold text-slate-800 text-xs">{u.studentName}</p>
                          <p className="text-slate-400 text-xs">{u.studentId} · {u.department}</p>
                        </td>
                        <td className="py-2.5 px-2">
                          <p className="font-semibold text-slate-800 text-xs">{u.courseCode}</p>
                          <p className="text-slate-400 text-xs">{u.courseTitle}</p>
                        </td>
                        <td className="py-2.5 px-2">
                          <p className="text-xs text-slate-700 font-medium">{u.academicSession}</p>
                          <p className="text-xs text-slate-400">{u.semester} Sem.</p>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`font-semibold text-xs ${u.caScore < 16 ? "text-rose-600" : "text-slate-700"}`}>{u.caScore}</span>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className="font-semibold text-xs text-slate-700">{u.examScore}</span>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`font-bold text-sm ${
                            u.grade === "A" ? "text-emerald-600" :
                            u.grade === "B" ? "text-blue-600" :
                            u.grade === "C" ? "text-amber-600" :
                            u.grade === "D" ? "text-orange-500" :
                            u.grade === "E" ? "text-rose-500" : "text-rose-700"
                          }`}>{u.grade}</span>
                          <span className="text-slate-400 text-[10px] ml-0.5">({u.gradePoint})</span>
                        </td>
                        <td className="py-2.5 px-2 text-center">
                          <span className={`font-semibold text-xs ${u.attendance < 75 ? "text-rose-600" : "text-slate-700"}`}>{u.attendance}%</span>
                        </td>
                        <td className="py-2.5 px-2">
                          <span className={`text-[10px] font-semibold px-2 py-1 rounded-full ${RISK_STYLES[u.riskLabel] ?? "bg-slate-100 text-slate-600"}`}>
                            {u.riskLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <BookOpen className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm font-medium">No records uploaded yet</p>
                <p className="text-xs mt-1">Use the form to submit your first assessment.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
