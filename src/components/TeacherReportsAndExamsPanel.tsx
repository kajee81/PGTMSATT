import React, { useState } from 'react';
import {
  GRADE_OPTIONS,
  INSTITUTE_SUBJECTS,
  MONTHS_LIST,
  getStudentClassMode,
  getStudentMonthlyFee,
  calculateExamGradeLetter,
  validateExamMarkInput,
  buildMonthlyAttendanceSummaryReport,
  buildMonthlyFinancialAccountReport,
  buildClassWisePaymentReport,
  buildExamMarksReport,
  type GradeLevel,
  type MediumType,
  type ClassMode,
  type StudentAccount,
  type AttendanceEntry,
  type MonthlyPaymentSlip,
  type ExamMarkRecord,
} from '../utils/instituteLogic';
import {
  Award,
  BarChart3,
  Calendar,
  CreditCard,
  Download,
  FileSpreadsheet,
  Plus,
  Printer,
  Trash2,
  TrendingUp,
  UserCheck,
  CheckCircle2,
  Send,
} from 'lucide-react';

interface TeacherReportsAndExamsPanelProps {
  students: StudentAccount[];
  attendanceRecords: AttendanceEntry[];
  payments: MonthlyPaymentSlip[];
  examMarks: ExamMarkRecord[];
  dashboardMode: ClassMode;
  selectedMonthIdx: number;
  onSelectMonthIdx: (idx: number) => void;
  selectedGrade: GradeLevel | 'ALL';
  selectedMedium: MediumType | 'ALL';
  onAddOrUpdateExamMark: (mark: ExamMarkRecord) => void;
  onDeleteExamMark: (id: string) => void;
  onRecordOfflineCashPayment: (student: StudentAccount, monthIndex: number) => void;
  onSendPaymentReminderToStudent: (student: StudentAccount, monthIndex: number) => void;
  initialReportSection?: 'all' | 'attendance_report' | 'finance_report' | 'fee_report' | 'exam_marks';
}

function downloadCsvFile(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const TeacherReportsAndExamsPanel: React.FC<TeacherReportsAndExamsPanelProps> = ({
  students,
  attendanceRecords,
  payments,
  examMarks,
  dashboardMode,
  selectedMonthIdx,
  onSelectMonthIdx,
  selectedGrade,
  selectedMedium,
  onAddOrUpdateExamMark,
  onDeleteExamMark,
  onRecordOfflineCashPayment,
  onSendPaymentReminderToStudent,
  initialReportSection = 'all',
}) => {
  const [reportFilterSection, setReportFilterSection] = useState<
    'all' | 'attendance_report' | 'finance_report' | 'fee_report' | 'exam_marks'
  >(initialReportSection);
  const [reportModeFilter, setReportModeFilter] = useState<ClassMode | 'ALL'>(dashboardMode);

  // Exam Marks Entry Form State
  const availableStudents = students.filter((s) => {
    if (selectedGrade !== 'ALL' && s.grade !== selectedGrade) return false;
    if (selectedMedium !== 'ALL' && s.medium !== selectedMedium) return false;
    return true;
  });

  const [examStudentId, setExamStudentId] = useState<string>(
    availableStudents[0]?.id || students[0]?.id || ''
  );
  const [examTitle, setExamTitle] = useState<string>(
    'மூன்றாம் தவணை மாதிரிப் பரீட்சை - அக்டோபர் 2026'
  );
  const [examSubject, setExamSubject] = useState<string>(INSTITUTE_SUBJECTS[0].labelTa);
  const [examDate, setExamDate] = useState<string>('2026-10-27');
  const [examMarksInput, setExamMarksInput] = useState<string>('85');
  const [examMaxMarks, setExamMaxMarks] = useState<string>('100');
  const [examRemarks, setExamRemarks] = useState<string>('');
  const [examFeedback, setExamFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const monthlyAttendanceReport = buildMonthlyAttendanceSummaryReport(
    students,
    attendanceRecords,
    selectedMonthIdx,
    selectedGrade,
    selectedMedium,
    reportModeFilter,
    2026
  );

  const monthlyFinanceReport = buildMonthlyFinancialAccountReport(
    students,
    payments,
    selectedMonthIdx,
    reportModeFilter,
    2026
  );

  const filteredStudentsForFee = students.filter((s) => {
    if (selectedGrade !== 'ALL' && s.grade !== selectedGrade) return false;
    if (selectedMedium !== 'ALL' && s.medium !== selectedMedium) return false;
    if (reportModeFilter !== 'ALL' && getStudentClassMode(s) !== reportModeFilter) return false;
    return true;
  });

  const feePaymentGroups = buildClassWisePaymentReport(
    filteredStudentsForFee,
    payments,
    selectedMonthIdx
  );

  const examMarksReport = buildExamMarksReport(
    examMarks,
    selectedGrade,
    selectedMedium,
    selectedMonthIdx,
    reportModeFilter
  );

  const handleSaveExamMark = (e: React.FormEvent) => {
    e.preventDefault();
    setExamFeedback(null);

    const targetStId = examStudentId || availableStudents[0]?.id || students[0]?.id || '';
    const studentObj = students.find((s) => s.id === targetStId);
    if (!studentObj) {
      setExamFeedback({
        ok: false,
        text: 'முதலில் மாணவரைப் பதிவு செய்து தெரிவு செய்யவும்.',
      });
      return;
    }

    const marksNum = Number(examMarksInput);
    const maxNum = Number(examMaxMarks) || 100;

    const validation = validateExamMarkInput({
      studentId: studentObj.id,
      examTitle,
      subject: examSubject,
      marksObtained: marksNum,
      maxMarks: maxNum,
    });

    if (!validation.valid) {
      setExamFeedback({
        ok: false,
        text: validation.errorTa || 'தவறான பரீட்சை புள்ளி விவரம்',
      });
      return;
    }

    const percentage = Math.round((marksNum / maxNum) * 100);
    const gradeLetter = calculateExamGradeLetter(percentage);

    const newRecord: ExamMarkRecord = {
      id: `exm-${studentObj.id}-${Date.now()}`,
      studentId: studentObj.id,
      studentName: studentObj.fullName,
      grade: studentObj.grade,
      medium: studentObj.medium,
      classMode: getStudentClassMode(studentObj),
      examTitle: examTitle.trim(),
      subject: examSubject,
      monthIndex: selectedMonthIdx,
      examDate,
      marksObtained: marksNum,
      maxMarks: maxNum,
      percentage,
      gradeLetter,
      teacherRemarks:
        examRemarks.trim() ||
        (gradeLetter === 'A'
          ? 'மிகச் சிறப்பு! (Excellent Performance)'
          : gradeLetter === 'B'
          ? 'நன்று (Very Good)'
          : 'தொடர்ந்து முயற்சி செய்யவும்'),
      recordedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    onAddOrUpdateExamMark(newRecord);
    setExamRemarks('');
    setExamFeedback({
      ok: true,
      text: `${studentObj.fullName} (${studentObj.grade}) — "${newRecord.examTitle}" புள்ளி ${marksNum}/${maxNum} (${percentage}% - தரம் ${gradeLetter}) வெற்றிகரமாகப் பதிவு செய்யப்பட்டது!`,
    });
  };

  const handleExportMonthlyAttendanceCsv = () => {
    const mDef = MONTHS_LIST[selectedMonthIdx];
    downloadCsvFile(
      `Victory_Institute_Monthly_Attendance_${mDef.nameEn}_2026.csv`,
      [
        'மாணவர் பெயர் (Student Name)',
        'வகுப்பு (Grade)',
        'மீடியம் (Medium)',
        'வகுப்பு முறை (Mode)',
        'மொத்த வகுப்பு நாட்கள் (Total Days)',
        'வந்த நாட்கள் (Present Days)',
        'வராத நாட்கள் (Absent Days)',
        'வரவு வீதம் (Attendance %)',
        'வந்த திகதிகள் (Present Dates)',
      ],
      monthlyAttendanceReport.studentRows.map((r) => [
        r.student.fullName,
        r.student.grade,
        r.student.medium,
        getStudentClassMode(r.student) === 'offline' ? 'Offline (நேரடி)' : 'Online',
        r.totalTrackedDays,
        r.presentDays,
        r.absentDays,
        `${r.attendancePercent}%`,
        r.presentDates.join(' | '),
      ])
    );
  };

  const handleExportMonthlyFinanceCsv = () => {
    const mDef = MONTHS_LIST[selectedMonthIdx];
    downloadCsvFile(
      `Victory_Institute_Monthly_Finance_Account_${mDef.nameEn}_2026.csv`,
      [
        'வகுப்பு (Grade)',
        'மாணவர் எண்ணிக்கை (Total Students)',
        'கட்டணம் செலுத்தியோர் (Paid Count)',
        'செலுத்தாதோர் (Unpaid Count)',
        'எதிர்பார்க்கப்படும் வருமானம் (Expected Rs.)',
        'வசூலான தொகை (Collected Rs.)',
        'நிலுவைத் தொகை (Pending Rs.)',
      ],
      monthlyFinanceReport.gradeBreakdown.map((g) => [
        g.labelTa,
        g.studentCount,
        g.paidCount,
        g.unpaidCount,
        g.expectedAmount,
        g.collectedAmount,
        g.pendingAmount,
      ])
    );
  };

  const handleExportFeePaymentsCsv = () => {
    const mDef = MONTHS_LIST[selectedMonthIdx];
    const rows: (string | number)[][] = [];
    for (const grp of feePaymentGroups) {
      for (const { student: st, slip } of grp.paidStudents) {
        rows.push([
          st.fullName,
          st.grade,
          st.medium,
          getStudentClassMode(st) === 'offline' ? 'Offline (நேரடி)' : 'Online',
          st.whatsapp,
          mDef.nameTa,
          'செலுத்தப்பட்டது (Paid)',
          slip.amount,
          slip.referenceNo,
          slip.paymentMethod === 'offline_cash' ? 'நேரடிப் பணம் (Cash)' : 'வங்கி ஸ்லிப் (Slip)',
        ]);
      }
      for (const st of grp.unpaidStudents) {
        rows.push([
          st.fullName,
          st.grade,
          st.medium,
          getStudentClassMode(st) === 'offline' ? 'Offline (நேரடி)' : 'Online',
          st.whatsapp,
          mDef.nameTa,
          'செலுத்தப்படவில்லை (Unpaid)',
          0,
          '—',
          'நிலுவை (Pending)',
        ]);
      }
    }
    downloadCsvFile(
      `Victory_Institute_Fee_Payment_Report_${mDef.nameEn}_2026.csv`,
      [
        'மாணவர் பெயர் (Student)',
        'வகுப்பு (Grade)',
        'மீடியம் (Medium)',
        'முறை (Mode)',
        'WhatsApp',
        'மாதம் (Month)',
        'கட்டண நிலை (Status)',
        'தொகை (Amount Rs.)',
        'ரசீது இலக்கம் (Ref No)',
        'செலுத்திய முறை (Method)',
      ],
      rows
    );
  };

  const handleExportExamMarksCsv = () => {
    const mDef = MONTHS_LIST[selectedMonthIdx];
    downloadCsvFile(
      `Victory_Institute_Exam_Marks_Report_${mDef.nameEn}_2026.csv`,
      [
        'தரவரிசை (Rank)',
        'மாணவர் பெயர் (Student Name)',
        'வகுப்பு (Grade)',
        'மீடியம் (Medium)',
        'முறை (Mode)',
        'பரீட்சை தலைப்பு (Exam Title)',
        'பாடம் (Subject)',
        'திகதி (Date)',
        'பெற்ற புள்ளி (Marks)',
        'சதவீதம் (%)',
        'தரம் (Grade Letter)',
        'ஆசிரியர் குறிப்பு (Remarks)',
      ],
      examMarksReport.rankedRows.map((r) => [
        `#${r.rank}`,
        r.studentName,
        r.grade,
        r.medium,
        r.classMode === 'offline' ? 'Offline (நேரடி)' : 'Online',
        r.examTitle,
        r.subject,
        r.examDate,
        `${r.marksObtained}/${r.maxMarks}`,
        `${r.percentage}%`,
        r.gradeLetter,
        r.teacherRemarks,
      ])
    );
  };

  const showAttendance =
    reportFilterSection === 'all' || reportFilterSection === 'attendance_report';
  const showFinance = reportFilterSection === 'all' || reportFilterSection === 'finance_report';
  const showFeePayment = reportFilterSection === 'all' || reportFilterSection === 'fee_report';
  const showExamMarks = reportFilterSection === 'all' || reportFilterSection === 'exam_marks';

  return (
    <div className="space-y-6">
      {/* Top Report Filter & Control Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              அனைத்து அறிக்கைகள் & பரீட்சை புள்ளி பதிவு மையம் (Monthly Attendance, Finance, Fee & Exam Reports)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1. மாத வரவு அறிக்கை · 2. மாத கணக்கு அறிக்கை · 3. கட்டணச் செலுத்துகை அறிக்கை · 4. பரீட்சை புள்ளி பதிவு & பெறுபேறு அறிக்கை
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Report Month Selector"
              value={selectedMonthIdx}
              onChange={(e) => onSelectMonthIdx(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
            >
              {MONTHS_LIST.map((m) => (
                <option key={m.index} value={m.index}>
                  {m.nameTa} ({m.nameEn} 2026)
                </option>
              ))}
            </select>

            <select
              aria-label="Report Class Mode Filter"
              value={reportModeFilter}
              onChange={(e) => setReportModeFilter(e.target.value as ClassMode | 'ALL')}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
            >
              <option value="ALL">ஆன்லைன் + நேரடி வகுப்பு (All Modes)</option>
              <option value="offline">ஆஃப்லைன் / நேரடி வகுப்பு மட்டும் (Offline)</option>
              <option value="online">ஆன்லைன் வகுப்பு மட்டும் (Online)</option>
            </select>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>அறிக்கை அச்சிடு (Print / PDF)</span>
            </button>
          </div>
        </div>

        {/* Sub-Report Switcher Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: 'all',
              label: 'அனைத்து 4 அறிக்கைகளும் (All 4 Reports)',
              icon: FileSpreadsheet,
            },
            {
              id: 'attendance_report',
              label: '1. மாத வரவு அறிக்கை (Monthly Attendance)',
              icon: Calendar,
            },
            {
              id: 'finance_report',
              label: '2. மாத கணக்கு அறிக்கை (Monthly Finance Account)',
              icon: TrendingUp,
            },
            {
              id: 'fee_report',
              label: '3. கட்டணச் செலுத்துகை அறிக்கை (Fee Payment)',
              icon: CreditCard,
            },
            {
              id: 'exam_marks',
              label: '4. பரீட்சை புள்ளி பதிவு & அறிக்கை (Exam Marks)',
              icon: Award,
            },
          ].map((btn) => {
            const Icon = btn.icon;
            const active = reportFilterSection === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() =>
                  setReportFilterSection(
                    btn.id as
                      | 'all'
                      | 'attendance_report'
                      | 'finance_report'
                      | 'fee_report'
                      | 'exam_marks'
                  )
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-700 text-white border-blue-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {actionBanner && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900"
        >
          {actionBanner}
        </div>
      )}

      {/* SECTION 4 (OR TOP IN EXAM TAB): EXAM MARKS ENTRY & EXAM REPORT (பரீட்சை தொடர்பான புள்ளி பதிவு & அறிக்கை) */}
      {showExamMarks && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  பரீட்சை தொடர்பான புள்ளி பதிவு & பெறுபேறு அறிக்கை (Exam Marks Entry & Results Report)
                </h3>
                <p className="text-xs text-slate-500">
                  மாணவர்களின் தவணை மற்றும் மாதாந்தப் பரீட்சை புள்ளிகளைப் பதிவு செய்து, தரவரிசை (Rank) மற்றும் பெறுபேறு அறிக்கையை (A / B / C / S / W) எடுக்கலாம்.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportExamMarksCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>பரீட்சை புள்ளி அறிக்கை தரவிறக்கம் (CSV)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Form: Exam Mark Entry */}
            <form
              onSubmit={handleSaveExamMark}
              className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3.5 h-fit"
            >
              <h4 className="text-sm font-bold text-slate-900">
                + மாணவர் பரீட்சை புள்ளி பதிவு (Record Student Exam Marks)
              </h4>

              {examFeedback && (
                <div
                  role="status"
                  className={`p-3 rounded-lg text-xs font-bold border ${
                    examFeedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {examFeedback.text}
                </div>
              )}

              <div>
                <label
                  htmlFor="exam-student-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  மாணவரைத் தெரிவு செய்க (Select Student) *
                </label>
                <select
                  id="exam-student-select"
                  value={examStudentId}
                  onChange={(e) => setExamStudentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {(availableStudents.length > 0 ? availableStudents : students).map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} — {st.grade} ({st.medium}) ·{' '}
                      {getStudentClassMode(st) === 'offline' ? 'நேரடி வகுப்பு' : 'ஆன்லைன்'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="exam-title-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  பரீட்சை பெயர் / தவணை (Exam Title / Term) *
                </label>
                <input
                  id="exam-title-input"
                  type="text"
                  required
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  placeholder="உ-ம்: மூன்றாம் தவணைப் பரீட்சை - 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="exam-subject-select"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    பாடம் (Subject) *
                  </label>
                  <select
                    id="exam-subject-select"
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {INSTITUTE_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.labelTa}>
                        {s.labelTa}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="exam-date-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    பரீட்சை திகதி (Exam Date)
                  </label>
                  <input
                    id="exam-date-input"
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="exam-marks-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    பெற்ற புள்ளிகள் (Marks Obtained) *
                  </label>
                  <input
                    id="exam-marks-input"
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={examMarksInput}
                    onChange={(e) => setExamMarksInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="exam-max-input"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    மொத்தப் புள்ளி (Max Marks)
                  </label>
                  <input
                    id="exam-max-input"
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={examMaxMarks}
                    onChange={(e) => setExamMaxMarks(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono bg-white"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="exam-remarks-input"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  ஆசிரியர் குறிப்பு (Teacher Remarks)
                </label>
                <input
                  id="exam-remarks-input"
                  type="text"
                  value={examRemarks}
                  onChange={(e) => setExamRemarks(e.target.value)}
                  placeholder="உ-ம்: மிகச் சிறப்பு! திரிகோணமிதி கணக்குகளில் முழுப் புள்ளி"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>பரீட்சை புள்ளியைப் பதிவு செய் (Save Exam Marks)</span>
              </button>
            </form>

            {/* Right Column: Exam Marks Report Summary & Ranked Table */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">பதிவான மாணவர்கள்</div>
                  <div className="text-xl font-bold text-slate-900 font-mono mt-1">
                    {examMarksReport.totalRecords}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
                  <div className="text-xs text-blue-800 font-semibold">வகுப்பு சராசரி (Average)</div>
                  <div className="text-xl font-bold text-blue-700 font-mono mt-1">
                    {examMarksReport.averagePercentage}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <div className="text-xs text-emerald-800 font-semibold">கூடிய புள்ளி (Highest)</div>
                  <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
                    {examMarksReport.highestMark}%
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="text-xs text-amber-900 font-semibold">சித்தி வீதம் (Pass Rate)</div>
                  <div className="text-xl font-bold text-amber-800 font-mono mt-1">
                    {examMarksReport.passRatePercent}%
                  </div>
                </div>
              </div>

              {/* Grade Distribution Strip */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-slate-700">பெறுபேறு விபரம் (Grades):</span>
                <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 font-bold">
                  A (≥75%): {examMarksReport.gradeDistribution.A}
                </span>
                <span className="px-2.5 py-1 rounded bg-blue-100 text-blue-800 font-bold">
                  B (65–74%): {examMarksReport.gradeDistribution.B}
                </span>
                <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-bold">
                  C (50–64%): {examMarksReport.gradeDistribution.C}
                </span>
                <span className="px-2.5 py-1 rounded bg-slate-200 text-slate-800 font-bold">
                  S (35–49%): {examMarksReport.gradeDistribution.S}
                </span>
                <span className="px-2.5 py-1 rounded bg-rose-100 text-rose-800 font-bold">
                  W (&lt;35%): {examMarksReport.gradeDistribution.W}
                </span>
              </div>

              {examMarksReport.rankedRows.length === 0 ? (
                <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                  இந்த மாதத்தில் பரீட்சை புள்ளிகள் எதுவும் இன்னும் பதிவு செய்யப்படவில்லை. இடதுபுற படிவத்தில் புள்ளிகளைப் பதிவு செய்யவும்.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 px-3 font-bold">தரவரிசை</th>
                        <th className="py-2.5 px-3 font-bold">மாணவர் & வகுப்பு</th>
                        <th className="py-2.5 px-3 font-bold">பரீட்சை & பாடம்</th>
                        <th className="py-2.5 px-3 font-bold">புள்ளிகள்</th>
                        <th className="py-2.5 px-3 font-bold">பெறுபேறு</th>
                        <th className="py-2.5 px-3 font-bold text-right">நீக்கு</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {examMarksReport.rankedRows.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            #{row.rank}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-slate-900">{row.studentName}</div>
                            <div className="text-[11px] text-slate-500">
                              {row.grade} · {row.medium} ·{' '}
                              {row.classMode === 'offline' ? 'நேரடி வகுப்பு' : 'ஆன்லைன்'}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-800">{row.examTitle}</div>
                            <div className="text-[11px] text-blue-700">
                              {row.subject} ({row.examDate})
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                            {row.marksObtained} / {row.maxMarks} ({row.percentage}%)
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded font-bold ${
                                row.gradeLetter === 'A'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : row.gradeLetter === 'B'
                                  ? 'bg-blue-100 text-blue-800'
                                  : row.gradeLetter === 'C'
                                  ? 'bg-amber-100 text-amber-800'
                                  : row.gradeLetter === 'S'
                                  ? 'bg-slate-200 text-slate-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {row.gradeLetter}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteExamMark(row.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="பரீட்சை புள்ளியை நீக்கு"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 1: MONTHLY ATTENDANCE REPORT (மாத வரவு அறிக்கை) */}
      {showAttendance && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  1. மாத வரவு அறிக்கை (Monthly Attendance Report —{' '}
                  {monthlyAttendanceReport.monthNameTa} 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  ஆசிரியரால் பதிவு செய்யப்பட்ட மாணவர்களின் மாதாந்த வகுப்பு வரவு எண்ணிக்கை, வராத நாட்கள் மற்றும் வரவு சதவீத அறிக்கை.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportMonthlyAttendanceCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>மாத வரவு அறிக்கை தரவிறக்கம் (CSV)</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">மொத்த மாணவர்கள்</div>
              <div className="text-xl font-bold text-slate-900 font-mono mt-1">
                {monthlyAttendanceReport.totalStudents}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">மாத வகுப்பு நாட்கள்</div>
              <div className="text-xl font-bold text-slate-900 font-mono mt-1">
                {monthlyAttendanceReport.trackedDates.length}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-800 font-semibold">மொத்த வரவுப் பதிவுகள்</div>
              <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
                {monthlyAttendanceReport.totalPresentEntries}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200">
              <div className="text-xs text-blue-800 font-semibold">சராசரி மாத வரவு %</div>
              <div className="text-xl font-bold text-blue-700 font-mono mt-1">
                {monthlyAttendanceReport.averageAttendancePercent}%
              </div>
            </div>
          </div>

          {monthlyAttendanceReport.studentRows.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
              இந்த வடிகட்டலில் மாணவர்கள் எவரும் இல்லை.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 px-3 font-bold">மாணவர் பெயர்</th>
                    <th className="py-2.5 px-3 font-bold">வகுப்பு & முறை</th>
                    <th className="py-2.5 px-3 font-bold">மொத்த நாட்கள்</th>
                    <th className="py-2.5 px-3 font-bold">வந்த நாட்கள்</th>
                    <th className="py-2.5 px-3 font-bold">வராத நாட்கள்</th>
                    <th className="py-2.5 px-3 font-bold">மாத வரவு %</th>
                    <th className="py-2.5 px-3 font-bold">வந்த திகதிகள் (Present Dates)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {monthlyAttendanceReport.studentRows.map((row) => (
                    <tr key={row.student.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {row.student.fullName}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {row.student.grade} ({row.student.medium}) ·{' '}
                        <span className="font-semibold">
                          {getStudentClassMode(row.student) === 'offline'
                            ? 'நேரடி வகுப்பு'
                            : 'ஆன்லைன்'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono">{row.totalTrackedDays}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                        {row.presentDays}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-rose-700">
                        {row.absentDays}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-blue-700">
                        {row.attendancePercent}%
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                        {row.presentDates.length > 0 ? row.presentDates.join(', ') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: MONTHLY FINANCIAL ACCOUNT REPORT (மாத கணக்கு அறிக்கை) */}
      {showFinance && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  2. மாத கணக்கு அறிக்கை (Monthly Financial Account Report —{' '}
                  {monthlyFinanceReport.monthNameTa} 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  மாதாந்த மொத்த வருமானம், ஆன்லைன் மற்றும் நேரடி வகுப்பு வசூல், நிலுவைத் தொகை மற்றும் வகுப்பு வாரியான கணக்கு விபரம்.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportMonthlyFinanceCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>மாத கணக்கு அறிக்கை தரவிறக்கம் (CSV)</span>
            </button>
          </div>

          {/* Financial KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">
                எதிர்பார்க்கப்படும் மாத வருமானம் ({monthlyFinanceReport.totalActiveStudents} மாணவர்கள்)
              </div>
              <div className="text-xl font-bold text-slate-900 font-mono mt-1">
                Rs. {monthlyFinanceReport.expectedMonthlyRevenue.toLocaleString()}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="text-xs text-emerald-800 font-semibold">
                வசூலான மொத்தத் தொகை ({monthlyFinanceReport.paidStudentsCount} செலுத்தியோர்)
              </div>
              <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
                Rs. {monthlyFinanceReport.collectedRevenue.toLocaleString()}
              </div>
              <div className="text-[11px] text-emerald-800 mt-1 font-mono">
                நேரடி: Rs. {monthlyFinanceReport.offlineCollectedAmount.toLocaleString()} · ஆன்லைன்: Rs.{' '}
                {monthlyFinanceReport.onlineCollectedAmount.toLocaleString()}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
              <div className="text-xs text-rose-800 font-semibold">
                வரவேண்டிய நிலுவைத் தொகை ({monthlyFinanceReport.unpaidStudentsCount} செலுத்தாதோர்)
              </div>
              <div className="text-xl font-bold text-rose-700 font-mono mt-1">
                Rs. {monthlyFinanceReport.pendingRevenue.toLocaleString()}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <div className="text-xs text-blue-800 font-semibold">மாதக் கட்டண வசூல் வீதம்</div>
              <div className="text-xl font-bold text-blue-700 font-mono mt-1">
                {monthlyFinanceReport.collectionRatePercent}%
              </div>
              <div className="text-[11px] text-blue-800 mt-1 font-mono">
                பணம் (Cash): Rs. {monthlyFinanceReport.cashCollectedAmount.toLocaleString()} · ஸ்லிப்: Rs.{' '}
                {monthlyFinanceReport.slipCollectedAmount.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Grade-wise Financial Account Breakdown Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3 font-bold">வகுப்பு (Grade 6 – 11)</th>
                  <th className="py-2.5 px-3 font-bold">மாணவர்கள்</th>
                  <th className="py-2.5 px-3 font-bold">செலுத்தியோர்</th>
                  <th className="py-2.5 px-3 font-bold">செலுத்தாதோர்</th>
                  <th className="py-2.5 px-3 font-bold">எதிர்பார்க்கப்படும் தொகை</th>
                  <th className="py-2.5 px-3 font-bold">வசூலான தொகை (Collected)</th>
                  <th className="py-2.5 px-3 font-bold">நிலுவை (Pending)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {monthlyFinanceReport.gradeBreakdown.map((g) => (
                  <tr key={g.grade} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{g.labelTa}</td>
                    <td className="py-2.5 px-3 font-mono">{g.studentCount}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                      {g.paidCount}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-700">
                      {g.unpaidCount}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">
                      Rs. {g.expectedAmount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">
                      Rs. {g.collectedAmount.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rose-700">
                      Rs. {g.pendingAmount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SECTION 3: FEE PAYMENT REPORT (கட்டணச் செலுத்துகை அறிக்கை) */}
      {showFeePayment && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  3. கட்டணச் செலுத்துகை அறிக்கை (Fee Payment Ledger Report —{' '}
                  {MONTHS_LIST[selectedMonthIdx].nameTa} 2026)
                </h3>
                <p className="text-xs text-slate-500">
                  கட்டணம் செலுத்திய மாணவர்களின் ரசீது இலக்கம் மற்றும் செலுத்தாத மாணவர்களுக்கான நேரடிப் பதிவு & நினைவூட்டல் அறிக்கை.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportFeePaymentsCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>கட்டணச் செலுத்துகை அறிக்கை தரவிறக்கம் (CSV)</span>
            </button>
          </div>

          {feePaymentGroups.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
              இந்த வடிகட்டலில் மாணவர் கட்டண விவரங்கள் எதுவும் இல்லை.
            </div>
          ) : (
            <div className="space-y-3">
              {feePaymentGroups.map((grp) => (
                <div
                  key={`${grp.grade}-${grp.medium}`}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900">
                      {grp.grade} — {grp.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'}
                    </h4>
                    <span className="text-xs font-mono font-bold text-slate-700">
                      செலுத்தியோர்: {grp.paidStudents.length} · செலுத்தாதோர்: {grp.unpaidStudents.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-white border border-emerald-200 space-y-1.5">
                      <div className="text-xs font-bold text-emerald-800">
                        ✓ கட்டணம் செலுத்தியோர் ({grp.paidStudents.length})
                      </div>
                      {grp.paidStudents.map(({ student: st, slip }) => (
                        <div
                          key={st.id}
                          className="text-xs py-1.5 border-b border-slate-100 last:border-0 flex items-center justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{st.fullName}</span>
                            <span className="ml-1.5 text-[11px] text-slate-500">
                              ({slip.paymentMethod === 'offline_cash' ? 'நேரடிப் பணம்' : 'வங்கி ஸ்லிப்'})
                            </span>
                          </div>
                          <span className="font-mono font-bold text-emerald-700">
                            Rs. {slip.amount.toLocaleString()} · {slip.referenceNo}
                          </span>
                        </div>
                      ))}
                      {grp.paidStudents.length === 0 && (
                        <div className="text-xs text-slate-400">எவரும் செலுத்தவில்லை</div>
                      )}
                    </div>

                    <div className="p-3 rounded-lg bg-white border border-rose-200 space-y-1.5">
                      <div className="text-xs font-bold text-rose-800">
                        ✕ கட்டணம் செலுத்தாதோர் ({grp.unpaidStudents.length})
                      </div>
                      {grp.unpaidStudents.map((st) => (
                        <div
                          key={st.id}
                          className="text-xs py-1.5 border-b border-slate-100 last:border-0 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{st.fullName}</span>
                            <span className="ml-1.5 font-mono text-[11px] text-slate-500">
                              ({st.whatsapp})
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onSendPaymentReminderToStudent(st, selectedMonthIdx);
                                setActionBanner(
                                  `${st.fullName} அவர்களுக்கு கட்டண நினைவூட்டல் அனுப்பப்பட்டது!`
                                );
                              }}
                              className="px-2 py-1 rounded border border-rose-300 text-rose-700 font-bold hover:bg-rose-50 cursor-pointer"
                            >
                              <Send className="w-3 h-3 inline mr-1" />
                              ரிமைண்டர்
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onRecordOfflineCashPayment(st, selectedMonthIdx);
                                setActionBanner(
                                  `${st.fullName} அவர்களின் ரூ. ${getStudentMonthlyFee(st).toLocaleString()} கட்டணம் பதிவு செய்யப்பட்டது!`
                                );
                              }}
                              className="px-2 py-1 rounded bg-emerald-700 text-white font-bold hover:bg-emerald-800 cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3 inline mr-1" />
                              செலுத்தினார்
                            </button>
                          </div>
                        </div>
                      ))}
                      {grp.unpaidStudents.length === 0 && (
                        <div className="text-xs text-emerald-700 font-semibold">
                          அனைவரும் செலுத்தியுள்ளனர்!
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
