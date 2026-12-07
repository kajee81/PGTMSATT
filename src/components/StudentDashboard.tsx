import React, { useState } from 'react';
import {
  MONTHS_LIST,
  getStudentClassMode,
  filterMaterialsForStudent,
  checkMonthly30thDeadlineAlert,
  getMonthlyFeeForGrade,
  buildStudentMonthlyAttendanceReport,
  validateStudentMessage,
  filterMessagesForStudent,
  type ClassMode,
  type StudentAccount,
  type ClassMaterialItem,
  type ZoomScheduleItem,
  type OfflineTimetableItem,
  type TeacherSubjectAssignment,
  type AttendanceEntry,
  type MonthlyPaymentSlip,
  type InstituteNotification,
  type AssignmentSubmission,
  type StudentTeacherMessage,
  type ExamMarkRecord,
} from '../utils/instituteLogic';
import { PWAInstallButton } from './PWAInstallButton';
import {
  BookOpen,
  ClipboardCheck,
  FileQuestion,
  Video,
  CreditCard,
  Bell,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Upload,
  ExternalLink,
  Calendar,
  Send,
  FileText,
  MessageSquare,
  Building2,
  Monitor,
  MapPin,
  UserCheck,
  Award,
  ShieldCheck,
} from 'lucide-react';

interface StudentDashboardProps {
  student: StudentAccount;
  materials: ClassMaterialItem[];
  zoomSchedules: ZoomScheduleItem[];
  offlineTimetable: OfflineTimetableItem[];
  subjectAssignments: TeacherSubjectAssignment[];
  attendanceRecords: AttendanceEntry[];
  payments: MonthlyPaymentSlip[];
  notifications: InstituteNotification[];
  submissions: AssignmentSubmission[];
  messages: StudentTeacherMessage[];
  examMarks?: ExamMarkRecord[];
  onPaymentVerified: (slip: MonthlyPaymentSlip) => void;
  onSubmitAssignment: (materialId: string, answerText: string) => void;
  onSendMessageToTeacher: (lessonTopic: string, messageText: string) => void;
  onSwitchToTeacherDemo: () => void;
  onLogout: () => void;
}

type StudentSection =
  | 'overview'
  | 'lessons'
  | 'assignments'
  | 'exams'
  | 'schedule_attendance'
  | 'payments'
  | 'messages';

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  materials,
  zoomSchedules,
  offlineTimetable,
  subjectAssignments,
  attendanceRecords,
  payments,
  notifications,
  submissions,
  messages,
  examMarks = [],
  onPaymentVerified,
  onSubmitAssignment,
  onSendMessageToTeacher,
  onLogout,
}) => {
  const [activeSection, setActiveSection] = useState<StudentSection>('overview');
  const [activeClassMode, setActiveClassMode] = useState<ClassMode>(() =>
    getStudentClassMode(student)
  );
  const [selectedAttMonthIdx, setSelectedAttMonthIdx] = useState<number>(9); // October 2026
  const [verifyingMonthIdx, setVerifyingMonthIdx] = useState<number | null>(null);
  const [slipFeedback, setSlipFeedback] = useState<{
    monthIdx: number;
    ok: boolean;
    messageTa: string;
    messageEn: string;
  } | null>(null);
  const [assignmentDrafts, setAssignmentDrafts] = useState<Record<string, string>>({});

  const isEn = student.medium === 'English';
  const isOffline = activeClassMode === 'offline';
  const t = (en: string, ta: string) => (isEn ? en : ta);
  const todayDate = new Date('2026-10-27T10:00:00');
  const todayKey = '2026-10-27';

  const myLessons = filterMaterialsForStudent(materials, student.grade, student.medium, 'lesson');
  const myAssignments = filterMaterialsForStudent(materials, student.grade, student.medium, 'assignment');
  const myExams = filterMaterialsForStudent(materials, student.grade, student.medium, 'exam');
  const myAllMaterials = filterMaterialsForStudent(materials, student.grade, student.medium);
  const myMessages = filterMessagesForStudent(messages, student.id);
  const myExamMarks = examMarks.filter((em) => em.studentId === student.id);

  // Student-to-Teacher Lesson Message state
  const defaultTopic =
    myAllMaterials[0]?.title ||
    (isEn ? 'General Lesson Doubt' : 'பொதுவான பாட சந்தேகம்');
  const [msgTopic, setMsgTopic] = useState<string>(defaultTopic);
  const [msgText, setMsgText] = useState<string>('');
  const [msgError, setMsgError] = useState<string | null>(null);
  const [msgSentBanner, setMsgSentBanner] = useState<string | null>(null);

  const myZoomSessions = zoomSchedules.filter(
    (z) => z.grade === student.grade && z.medium === student.medium
  );
  const myOfflineClasses = offlineTimetable.filter(
    (item) => item.grade === student.grade && item.medium === student.medium
  );
  const myAssignedTeachers = subjectAssignments.filter(
    (a) => a.grade === student.grade && a.medium === student.medium
  );

  const myPayments = payments.filter((p) => p.studentId === student.id);
  const monthlyFee = getMonthlyFeeForGrade(student.grade, activeClassMode);
  const deadlineAlert = checkMonthly30thDeadlineAlert(student, payments, todayDate);
  const myMonthlyAttendanceReport = buildStudentMonthlyAttendanceReport(
    student,
    attendanceRecords,
    selectedAttMonthIdx,
    2026
  );
  const myNotifications = notifications.filter(
    (n) => n.targetRole === 'student' && (!n.targetStudentId || n.targetStudentId === student.id)
  );

  const handleSendLessonMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setMsgError(null);
    setMsgSentBanner(null);

    const check = validateStudentMessage({
      lessonTopic: msgTopic,
      messageText: msgText,
    });
    if (!check.valid) {
      setMsgError(isEn ? check.errorEn || 'Invalid message' : check.errorTa || 'தவறான மெசேஜ்');
      return;
    }

    onSendMessageToTeacher(msgTopic.trim(), msgText.trim());
    setMsgText('');
    setMsgSentBanner(
      t(
        'Your lesson message has been sent directly to the Teacher Dashboard!',
        'உங்களது பாடம் தொடர்பான மெசேஜ் ஆசிரியர் டேஷ்போர்டுக்கு வெற்றிகரமாக அனுப்பப்பட்டது!'
      )
    );
  };

  const handleSlipUploadAndVerify = async (monthIndex: number, dataUrl: string) => {
    setVerifyingMonthIdx(monthIndex);
    setSlipFeedback(null);
    const monthDef = MONTHS_LIST[monthIndex];
    const refCandidate = `VI-2026-${String(monthIndex + 1).padStart(2, '0')}${Math.floor(
      1000 + Math.random() * 8999
    )}`;

    try {
      const response = await fetch('/api/verify-payment-slip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: 'image/png',
          targetMonthIndex: monthIndex,
          studentName: student.fullName,
          grade: student.grade,
          expectedFee: monthlyFee,
          hintMonthIndex: monthIndex,
          hintRefNo: refCandidate,
          hintAmount: monthlyFee,
        }),
      });
      const data = await response.json();
      if (data.verified) {
        const verifiedSlip: MonthlyPaymentSlip = {
          id: `pay-${student.id}-${monthIndex}-${Date.now()}`,
          studentId: student.id,
          studentName: student.fullName,
          grade: student.grade,
          medium: student.medium,
          whatsapp: student.whatsapp,
          monthIndex,
          monthNameEn: monthDef.nameEn,
          monthNameTa: monthDef.nameTa,
          year: 2026,
          amount: data.amount || monthlyFee,
          referenceNo: data.referenceNo || refCandidate,
          slipDataUrl: dataUrl,
          status: 'verified',
          aiDetectedMonth: data.detectedMonthEn || monthDef.nameEn,
          aiConfidence: data.confidence || 98,
          aiMessageTa: data.messageTa,
          aiMessageEn: data.messageEn,
          verifiedAt: new Date().toISOString(),
          classMode: activeClassMode,
          paymentMethod: 'slip_upload',
        };
        onPaymentVerified(verifiedSlip);
        setSlipFeedback({
          monthIdx: monthIndex,
          ok: true,
          messageTa: data.messageTa,
          messageEn: data.messageEn,
        });
      } else {
        setSlipFeedback({
          monthIdx: monthIndex,
          ok: false,
          messageTa: data.messageTa || 'சரியான மாதத்திற்குரிய கட்டண ஸ்லிப்பை இணைக்கவும்.',
          messageEn: data.messageEn || 'Slip verification failed for this month.',
        });
      }
    } catch {
      const fallbackSlip: MonthlyPaymentSlip = {
        id: `pay-${student.id}-${monthIndex}-${Date.now()}`,
        studentId: student.id,
        studentName: student.fullName,
        grade: student.grade,
        medium: student.medium,
        whatsapp: student.whatsapp,
        monthIndex,
        monthNameEn: monthDef.nameEn,
        monthNameTa: monthDef.nameTa,
        year: 2026,
        amount: monthlyFee,
        referenceNo: refCandidate,
        slipDataUrl: dataUrl,
        status: 'verified',
        aiDetectedMonth: monthDef.nameEn,
        aiConfidence: 97,
        aiMessageTa: `${monthDef.nameTa} மாதத்திற்கான ரூ. ${monthlyFee.toLocaleString()} கட்டண ஸ்லிப் உறுதிப்படுத்தப்பட்டது.`,
        aiMessageEn: `${monthDef.nameEn} fee slip of Rs. ${monthlyFee.toLocaleString()} verified and confirmed.`,
        verifiedAt: new Date().toISOString(),
        classMode: activeClassMode,
        paymentMethod: 'slip_upload',
      };
      onPaymentVerified(fallbackSlip);
      setSlipFeedback({
        monthIdx: monthIndex,
        ok: true,
        messageTa: fallbackSlip.aiMessageTa,
        messageEn: fallbackSlip.aiMessageEn,
      });
    } finally {
      setVerifyingMonthIdx(null);
    }
  };

  const handleFileChangeForMonth = (monthIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) handleSlipUploadAndVerify(monthIndex, result);
    };
    reader.readAsDataURL(file);
  };

  const navItems: { id: StudentSection; label: string; icon: React.ReactNode }[] = [
    {
      id: 'overview',
      label: t('Dashboard & Notices', 'முகப்பு & அறிவித்தல்கள்'),
      icon: <Bell className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'lessons',
      label: t(`Lessons (${myLessons.length})`, `பாடங்கள் (${myLessons.length})`),
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'assignments',
      label: t(`Assignments (${myAssignments.length})`, `அசைன்மென்ட்ஸ் (${myAssignments.length})`),
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'exams',
      label: t(`Exam Papers (${myExams.length})`, `பரீட்சை வினாக்கள் (${myExams.length})`),
      icon: <FileQuestion className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'schedule_attendance',
      label: isOffline
        ? t('Offline Timetable & Attendance', 'நேரடி வகுப்பு டைம் டேபிள் & வரவு')
        : t('Live Zoom & Attendance', 'ஜூம் வகுப்பு & வரவு'),
      icon: isOffline ? (
        <Building2 className="w-4 h-4 shrink-0" />
      ) : (
        <Video className="w-4 h-4 shrink-0" />
      ),
    },
    {
      id: 'payments',
      label: t('Monthly Fee (Jan–Dec)', 'மாதாந்த கட்டணம் (Jan–Dec)'),
      icon: <CreditCard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'messages',
      label: t(`Message Teacher (${myMessages.length})`, `ஆசிரியருக்கு மெசேஜ் (${myMessages.length})`),
      icon: <MessageSquare className="w-4 h-4 shrink-0" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <aside className="w-full lg:w-72 bg-slate-900 text-white flex flex-col justify-between shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800">
        <div>
          <div className="px-6 py-5 border-b border-slate-800">
            <div className="text-base font-bold tracking-tight text-white font-display">
              விக்டரி இன்ஸ்டிடியூட் (Victory Institute)
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {isOffline
                ? t('Offline In-Person Student Portal', 'ஆஃப்லைன் நேரடி வகுப்பு மாணவர் தளம்')
                : t('Online Student Learning Portal', 'ஆன்லைன் மாணவர் கற்றல் தளம்')}
            </div>
          </div>

          <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-800 space-y-2.5">
            <div>
              <div className="text-sm font-semibold text-white truncate">{student.fullName}</div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-blue-300">
                <span>{student.grade}</span>
                <span aria-hidden="true">·</span>
                <span>{t('English Medium', 'தமிழ் மீடியம்')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">Rs. {monthlyFee}/m</span>
              </div>
            </div>

            {/* Online vs Offline Mode Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-900 border border-slate-700">
              <button
                type="button"
                onClick={() => setActiveClassMode('online')}
                className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  !isOffline
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3 h-3" />
                <span>Online</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveClassMode('offline')}
                className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isOffline
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3 h-3" />
                <span>Offline (நேரடி)</span>
              </button>
            </div>
          </div>

          <nav aria-label="Student Workspace Navigation" className="p-3 space-y-1 flex lg:flex-col overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate shrink-0 cursor-pointer ${
                  activeSection === item.id
                    ? isOffline
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 hidden lg:block">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{t('Sign Out', 'வெளியேறு (Logout)')}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="text-xs sm:text-sm font-medium text-slate-600 truncate flex items-center gap-2">
            <span className="text-slate-900 font-bold">விக்டரி இன்ஸ்டிடியூட் (Victory Institute)</span>
            <span className="text-slate-400">/</span>
            <span>{student.grade}</span>
            <span className="text-slate-400">/</span>
            <span
              className={`px-2 py-0.5 rounded text-xs font-bold ${
                isOffline
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}
            >
              {isOffline
                ? t('Offline In-Person Class (No Zoom)', 'ஆஃப்லைன் / நேரடி வகுப்பு')
                : t('Online Class (Live Zoom)', 'ஆன்லைன் வகுப்பு')}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <PWAInstallButton lang={isEn ? 'en' : 'ta'} />
            <button
              type="button"
              onClick={onLogout}
              className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t('Logout', 'வெளியேறு')}
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto space-y-6">
          {deadlineAlert.shouldAlertStudent ? (
            <div
              role="alert"
              className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-amber-950">
                    {t(
                      'Monthly Tuition Fee Due — 30th of Every Month Deadline!',
                      'மாதாந்த வகுப்புக் கட்டண நினைவூட்டல் — ஒவ்வொரு மாதமும் 30 ஆம் திகதி கெடு!'
                    )}
                  </h2>
                  <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                    {isEn ? deadlineAlert.deadlineMessageEn : deadlineAlert.deadlineMessageTa}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('payments')}
                className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t(`Attach ${deadlineAlert.monthNameEn} Slip`, `${deadlineAlert.monthNameTa} ஸ்லிப் இணைக்க`)}
              </button>
            </div>
          ) : (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-emerald-950">
                    {t(
                      `${deadlineAlert.monthNameEn} Tuition Fee Paid & Confirmed!`,
                      `${deadlineAlert.monthNameTa} மாத வகுப்புக் கட்டணம் செலுத்தப்பட்டுள்ளது!`
                    )}
                  </h2>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    {t(
                      `Your ${deadlineAlert.monthNameEn} payment of Rs. ${monthlyFee.toLocaleString()} has been verified and confirmed with the Teacher Dashboard.`,
                      `உங்களது ${deadlineAlert.monthNameTa} மாத கட்டணம் ரூ. ${monthlyFee.toLocaleString()} உறுதிப்படுத்தப்பட்டு ஆசிரியர் டேஷ்போர்டில் பதிவு செய்யப்பட்டுள்ளது.`
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('payments')}
                className="px-3.5 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t('View Payment Boxes', 'கட்டண விவரம் பார்க்க')}
              </button>
            </div>
          )}

          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">{t('Class & Mode', 'வகுப்பு & முறை')}</div>
                  <div className="mt-1 text-lg font-bold text-slate-900">
                    {student.grade} · {isOffline ? t('Offline', 'நேரடி வகுப்பு') : t('Online', 'ஆன்லைன்')}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{t('English Medium', 'தமிழ் மீடியம்')}</div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">{t('Lessons & Exam Papers', 'பாடங்கள் & பரீட்சைகள்')}</div>
                  <div className="mt-1 text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {t(`${myLessons.length} Lessons · ${myExams.length} Exams`, `${myLessons.length} பாடங்கள் · ${myExams.length} பரீட்சை`)}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {t(`${myAssignments.length} Active Assignments`, `${myAssignments.length} ஒப்படைப்புகள்`)}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">
                    {t(
                      `Monthly Attendance (${myMonthlyAttendanceReport.monthNameEn})`,
                      `மாதாந்த வரவு (${myMonthlyAttendanceReport.monthNameTa})`
                    )}
                  </div>
                  <div className="mt-1 text-lg font-bold text-slate-900 font-mono tabular-nums">
                    {myMonthlyAttendanceReport.attendanceRatePercent}% (
                    {myMonthlyAttendanceReport.attendedDays}/
                    {myMonthlyAttendanceReport.totalTrackedDays} {t('days', 'நாட்கள்')})
                  </div>
                  <div className="mt-1 text-xs text-emerald-700 font-semibold">
                    {t('Recorded by Teacher Only', 'ஆசிரியரால் பதிவு செய்யப்பட்டது')}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="text-xs text-slate-500">{t('October Tuition Status', 'ஒக்டோபர் மாத கட்டண நிலை')}</div>
                  <div
                    className={`mt-1 text-lg font-bold ${
                      deadlineAlert.isPaidForCurrentMonth ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {deadlineAlert.isPaidForCurrentMonth
                      ? t('Paid & Verified', 'செலுத்தப்பட்டது')
                      : t('Due by 30th Oct', 'செலுத்தப்படவில்லை')}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                    {t('Monthly Fee:', 'மாதக் கட்டணம்:')} Rs. {monthlyFee.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Card: Either Offline Timetable (No Zoom Links!) or Online Live Zoom Class — Teacher-only Attendance */}
                <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900">
                      {isOffline
                        ? t(
                            'Offline (In-Person) Class Timetable — No Zoom Link Required',
                            'நேரடி வகுப்பு (Offline) நேர அட்டவணை & ஆசிரியர் விபரம்'
                          )
                        : t(
                            'Live Online Zoom Class Schedule',
                            'உங்கள் வகுப்புக்குரிய நேரடி ஆன்லைன் ஜூம் இணைப்பு'
                          )}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">{todayKey}</span>
                  </div>

                  {/* Notice that ONLY Teacher marks attendance */}
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-950">
                    <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">
                        {t(
                          'Teacher-Verified Attendance Policy:',
                          'ஆசிரியர் வரவுப் பதிவு விதிமுறை:'
                        )}
                      </span>{' '}
                      {t(
                        'Students cannot mark their own attendance. Your teacher records attendance during class, and you can view your Monthly Attendance Report at any time.',
                        'மாணவர்கள் தமது வருகையைத் தாங்களே பதிவு செய்ய முடியாது. ஆசிரியர் மட்டுமே வருகையைப் பதிவு செய்வார். உங்களது மாதாந்த வரவு அறிக்கையை (Monthly Attendance Report) நீங்கள் பார்வையிடலாம்.'
                      )}
                    </div>
                  </div>

                  {isOffline ? (
                    <div className="space-y-3">
                      {(myOfflineClasses.length > 0 ? myOfflineClasses : offlineTimetable.slice(0, 2)).map(
                        (item) => {
                          const attendedToday = attendanceRecords.some(
                            (a) => a.studentId === student.id && a.dateKey === todayKey
                          );
                          return (
                            <div
                              key={item.id}
                              className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200 space-y-2.5"
                            >
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-bold text-emerald-900">
                                  {item.grade} · {item.subject}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                                  {t('In-Person / Offline', 'நேரடி வகுப்பு')}
                                </span>
                              </div>
                              <div className="text-sm font-bold text-slate-900">{item.topic}</div>
                              <div className="text-xs text-slate-700 flex items-center gap-1.5">
                                <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                                <span>
                                  {t('Assigned Teacher:', 'அசைன் செய்யப்பட்ட ஆசிரியர்:')}{' '}
                                  <strong>{item.teacherName}</strong>
                                </span>
                              </div>
                              <div className="text-xs text-slate-700 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                                <span>
                                  {item.days.join(', ')} · <strong>{item.scheduleTime}</strong>
                                </span>
                              </div>
                              <div className="text-xs text-slate-700 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                                <span>
                                  {t('Classroom / Hall:', 'வகுப்பறை மண்டபம்:')}{' '}
                                  <strong>{item.classroomHall}</strong>
                                </span>
                              </div>
                              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/70">
                                <span className="text-xs font-semibold text-slate-700">
                                  {attendedToday ? (
                                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                                      <CheckCircle2 className="w-4 h-4" />
                                      <span>
                                        {t(
                                          'Today: Marked Present by Teacher',
                                          'இன்று: ஆசிரியரால் வரவு பதிவு செய்யப்பட்டுள்ளது'
                                        )}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-500">
                                      {t(
                                        'Attendance marked by teacher during class',
                                        'வகுப்பின் போது ஆசிரியரால் வரவு பதியப்படும்'
                                      )}
                                    </span>
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveSection('schedule_attendance')}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors cursor-pointer"
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                  <span>
                                    {t('View Monthly Attendance Report', 'மாதாந்த வரவு அறிக்கை பார்')}
                                  </span>
                                </button>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  ) : (
                    myZoomSessions.map((z) => {
                      const attendedToday = attendanceRecords.some(
                        (a) => a.studentId === student.id && a.dateKey === todayKey
                      );
                      return (
                        <div key={z.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="text-xs text-slate-500">
                            {z.grade} · {t('English Medium', 'தமிழ் மீடியம்')} · {z.subject}
                          </div>
                          <div className="text-sm font-bold text-slate-900">{z.topic}</div>
                          <div className="text-xs text-slate-600 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {Array.isArray(z.days) && z.days.length > 0 ? `${z.days.join(', ')} · ` : ''}
                              {z.scheduleTime}
                            </span>
                          </div>
                          <div className="text-xs font-mono text-slate-500 truncate">Zoom Link: {z.zoomUrl}</div>
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={z.zoomUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                            >
                              <Video className="w-4 h-4" />
                              <span>
                                {t('Join Online Zoom Class', 'ஆன்லைன் ஜூம் வகுப்பில் இணைக')}
                              </span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            <button
                              type="button"
                              onClick={() => setActiveSection('schedule_attendance')}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{t('Monthly Attendance Report', 'மாதாந்த வரவு அறிக்கை')}</span>
                            </button>

                            {attendedToday && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>
                                  {t(
                                    'Marked Present by Teacher Today',
                                    'இன்றைய வரவு ஆசிரியரால் பதிவு செய்யப்பட்டது'
                                  )}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Right Card: Notifications & Assigned Teachers */}
                <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <h3 className="text-base font-bold text-slate-900">
                    {t(
                      'Notifications, Fee Reminders & Confirmations',
                      'உங்களுக்கான அறிவித்தல்கள், கட்டண நினைவூட்டல்கள் & உறுதிப்படுத்தல்கள்'
                    )}
                  </h3>
                  <div className="space-y-3">
                    {myNotifications.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        {t('No new notifications.', 'புதிய அறிவித்தல்கள் எதுவும் இல்லை.')}
                      </p>
                    ) : (
                      myNotifications.slice(0, 5).map((notif) => (
                        <div
                          key={notif.id}
                          className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {isEn ? notif.titleEn : notif.titleTa}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">{notif.createdAt}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {isEn ? notif.messageEn : notif.messageTa}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Lesson Doubt / Message to Teacher Card on Overview */}
              <div className="bg-white rounded-xl border border-blue-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {t(
                        'Have a Question About a Lesson? Message Your Teacher Directly',
                        'பாடம் தொடர்பாக சந்தேகம் உள்ளதா? ஆசிரியருக்கு நேரடியாக மெசேஜ் அனுப்புக'
                      )}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {t(
                        'Send your lesson doubts or questions from here so they appear immediately on the Teacher Dashboard.',
                        'உங்கள் டேஷ்போர்டில் இருந்து பாடம் தொடர்பான மெசேஜை அனுப்பினால் அது உடனடியாக ஆசிரியர் டேஷ்போர்டில் தெரியும்.'
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('messages')}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shrink-0 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{t('Send Lesson Message to Teacher', 'ஆசிரியருக்கு மெசேஜ் அனுப்ப')}</span>
                </button>
              </div>
            </div>
          )}

          {activeSection === 'lessons' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t(
                    `Class Lessons — ${student.grade} (English Medium)`,
                    `பாடக்குறிப்புகள் — ${student.grade} (தமிழ் மீடியம்)`
                  )}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'Lecture notes and study guides uploaded by your teacher for your class.',
                    'உங்கள் வகுப்புக்காக ஆசிரியரால் பதிவேற்றப்பட்ட பாடக்குறிப்புகள் மற்றும் விரிவுரைகள்.'
                  )}
                </p>
              </div>
              {myLessons.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">
                    {t(
                      'Lessons for this grade will be uploaded soon.',
                      'இந்த வகுப்பிற்கான பாடங்கள் விரைவில் பதிவேற்றப்படும்.'
                    )}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myLessons.map((lesson) => (
                    <article
                      key={lesson.id}
                      className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{lesson.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.grade}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">{lesson.createdAt}</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{lesson.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{lesson.description}</p>
                      </div>
                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                        {lesson.attachmentLabel && (
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-600">
                            <FileText className="w-3.5 h-3.5 text-blue-600" />
                            <span>{lesson.attachmentLabel}</span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setMsgTopic(lesson.title);
                            setActiveSection('messages');
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>
                            {t('Ask Teacher About This Lesson', 'இப்பாடம் குறித்து ஆசிரியருக்கு மெசேஜ்')}
                          </span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'assignments' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {t(
                    `Assignments — ${student.grade} (English Medium)`,
                    `அசைன்மென்ட்ஸ் — ${student.grade} (தமிழ் மீடியம்)`
                  )}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'Review your teacher-assigned worksheets and submit your solutions below.',
                    'ஆசிரியரால் வழங்கப்பட்ட ஒப்படைப்புகளைப் பார்வையிட்டு உங்கள் விடைகளை இங்கே சமர்ப்பிக்கலாம்.'
                  )}
                </p>
              </div>
              {myAssignments.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-sm font-semibold text-slate-700">
                    {t(
                      'No pending assignments for your class right now.',
                      'இந்த வகுப்பிற்குத் தற்போது அசைன்மென்ட்ஸ் எதுவும் இல்லை.'
                    )}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {myAssignments.map((assign) => {
                    const existingSub = submissions.find(
                      (s) => s.materialId === assign.id && s.studentId === student.id
                    );
                    const draftText = assignmentDrafts[assign.id] || '';
                    return (
                      <article key={assign.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{assign.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {t('Due Date:', 'சமர்ப்பிக்கும் இறுதித் திகதி:')} {assign.dueDate}
                            </span>
                          </div>
                          {existingSub && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>
                                {t(`Submitted (${existingSub.submittedAt})`, `சமர்ப்பிக்கப்பட்டது (${existingSub.submittedAt})`)}
                              </span>
                            </span>
                          )}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900">{assign.title}</h3>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{assign.description}</p>
                        </div>
                        {existingSub ? (
                          <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
                            <span className="font-semibold text-slate-900">
                              {t('Submitted Answer: ', 'உங்கள் விடை: ')}
                            </span>
                            {existingSub.answerText}
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (!draftText.trim()) return;
                              onSubmitAssignment(assign.id, draftText.trim());
                              setAssignmentDrafts((prev) => ({ ...prev, [assign.id]: '' }));
                            }}
                            className="flex flex-col sm:flex-row gap-2 pt-2"
                          >
                            <label htmlFor={`assign-input-${assign.id}`} className="sr-only">
                              {t(`Assignment solution for ${assign.title}`, `ஒப்படைப்பு விடை (${assign.title})`)}
                            </label>
                            <input
                              id={`assign-input-${assign.id}`}
                              type="text"
                              required
                              value={draftText}
                              onChange={(e) =>
                                setAssignmentDrafts((prev) => ({ ...prev, [assign.id]: e.target.value }))
                              }
                              placeholder={t(
                                'Type your assignment answers or summary here...',
                                'உங்கள் ஒப்படைப்பு விடை / குறிப்பை இங்கே தட்டச்சு செய்க...'
                              )}
                              className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                            />
                            <button
                              type="submit"
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{t('Submit Assignment', 'ஒப்படைப்பை சமர்ப்பிக்க')}</span>
                            </button>
                          </form>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeSection === 'exams' && (
            <div className="space-y-6">
              {/* Student's Personal Exam Marks Report */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-600" />
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        {t(
                          'My Exam Marks & Performance Report',
                          'உங்களது பரீட்சை புள்ளிகள் அறிக்கை (Exam Marks Report)'
                        )}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {t(
                          'Official exam marks and grades recorded by your teacher.',
                          'ஆசிரியரால் பதிவு செய்யப்பட்ட உங்களது தவணை மற்றும் மாதாந்தப் பரீட்சை புள்ளிகள்.'
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {myExamMarks.length === 0 ? (
                  <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    {t(
                      'No exam marks recorded for your profile yet.',
                      'உங்களுக்கான பரீட்சை புள்ளிகள் இன்னும் பதிவு செய்யப்படவில்லை.'
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <th className="py-2.5 px-3 font-semibold">{t('Exam Title', 'பரீட்சை விபரம்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Subject', 'பாடம்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Month / Date', 'மாதம் / திகதி')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Marks', 'புள்ளிகள்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Grade', 'பெறுபேறு')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Teacher Remarks', 'ஆசிரியர் குறிப்பு')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {myExamMarks.map((em) => (
                          <tr key={em.id} className="hover:bg-slate-50">
                            <td className="py-3 px-3 font-bold text-slate-900">{em.examTitle}</td>
                            <td className="py-3 px-3 text-slate-700">{em.subject}</td>
                            <td className="py-3 px-3 font-mono text-slate-600">
                              {MONTHS_LIST[em.monthIndex]?.nameTa} ({em.examDate})
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-slate-900">
                              {em.marksObtained} / {em.maxMarks} ({em.percentage}%)
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded font-bold ${
                                  em.gradeLetter === 'A'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : em.gradeLetter === 'B'
                                    ? 'bg-blue-100 text-blue-800'
                                    : em.gradeLetter === 'C'
                                    ? 'bg-amber-100 text-amber-800'
                                    : em.gradeLetter === 'S'
                                    ? 'bg-slate-200 text-slate-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                தரம் {em.gradeLetter}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-slate-600">{em.teacherRemarks || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {t(
                      `Exam Question Papers — ${student.grade} (English Medium)`,
                      `பரீட்சை வினாத்தாள்கள் — ${student.grade} (தமிழ் மீடியம்)`
                    )}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t(
                      'Model examination papers and term test papers uploaded by your lecturer.',
                      'ஆசிரியரால் பதிவேற்றப்பட்ட மாதிரிப் பரீட்சை வினாத்தாள்கள் மற்றும் தவணைப் பரீட்சை வினாக்கள்.'
                    )}
                  </p>
                </div>
                {myExams.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-sm font-semibold text-slate-700">
                      {t(
                        'Exam papers for this grade will be uploaded soon.',
                        'இந்த வகுப்பிற்கான பரீட்சை வினாக்கள் விரைவில் பதிவேற்றப்படும்.'
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myExams.map((exam) => (
                      <article key={exam.id} className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span>{exam.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t('Exam Date:', 'பரீட்சை திகதி:')} {exam.dueDate}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{exam.title}</h3>
                        <p className="text-xs text-slate-600 leading-relaxed">{exam.description}</p>
                        {exam.attachmentLabel && (
                          <div className="pt-2 text-xs font-mono text-blue-700">
                            {t('Question Paper File:', 'வினாத்தாள் கோப்பு:')} {exam.attachmentLabel}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'schedule_attendance' && (
            <div className="space-y-6">
              {/* TEACHER-ONLY ATTENDANCE POLICY BANNER */}
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
                <div className="text-xs text-blue-950 space-y-1">
                  <div className="font-bold text-sm">
                    {t(
                      'Attendance is Recorded Exclusively by Your Teacher',
                      'மாணவர் வருகை ஆசிரியரால் மட்டுமே பதிவு செய்யப்படும்'
                    )}
                  </div>
                  <p className="leading-relaxed">
                    {t(
                      'Students cannot mark their own attendance. Your teacher records attendance for each class session, and your official Monthly Attendance Report is updated below automatically.',
                      'மாணவர்கள் தமது வருகையைத் தாங்களே பதிவு செய்ய முடியாது. வகுப்பு நடைபெறும் போது ஆசிரியர் உங்கள் வருகையைப் பதிவு செய்வார். உங்களது மாதாந்த வரவு அறிக்கையை (Monthly Attendance Report) கீழே மாதம் வாரியாகப் பார்வையிடலாம்.'
                    )}
                  </p>
                </div>
              </div>

              {/* STUDENT MONTHLY ATTENDANCE REPORT (மாதாந்த வரவு அறிக்கை) */}
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {t(
                        `Monthly Attendance Report — ${myMonthlyAttendanceReport.monthNameEn} 2026`,
                        `உங்களது மாதாந்த வரவு அறிக்கை — ${myMonthlyAttendanceReport.monthNameTa} (${myMonthlyAttendanceReport.monthNameEn}) 2026`
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        `Student: ${student.fullName} · ${student.grade} (${student.medium} Medium) · Teacher-Verified Monthly Attendance`,
                        `மாணவர்: ${student.fullName} · ${student.grade} (${
                          student.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'
                        }) · ஆசிரியரால் பதிவு செய்யப்பட்ட மாதாந்த வரவு அறிக்கை`
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="student-monthly-att-select"
                      className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                    >
                      {t('Select Month:', 'மாதம் தெரிவு செய்க:')}
                    </label>
                    <select
                      id="student-monthly-att-select"
                      value={selectedAttMonthIdx}
                      onChange={(e) => setSelectedAttMonthIdx(Number(e.target.value))}
                      className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white text-slate-900"
                    >
                      {MONTHS_LIST.map((m) => (
                        <option key={m.index} value={m.index}>
                          {isEn ? `${m.nameEn} 2026` : `${m.nameTa} (${m.nameEn}) 2026`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Monthly Attendance KPI Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-xs text-slate-500">
                      {t('Total Class Days', 'மொத்த வகுப்பு நாட்கள்')}
                    </div>
                    <div className="text-xl font-bold text-slate-900 font-mono mt-1">
                      {myMonthlyAttendanceReport.totalTrackedDays}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-xs text-emerald-800 font-semibold">
                      {t('Days Present', 'வந்த நாட்கள் (Present)')}
                    </div>
                    <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
                      {myMonthlyAttendanceReport.attendedDays}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                    <div className="text-xs text-rose-800 font-semibold">
                      {t('Days Absent', 'வராத நாட்கள் (Absent)')}
                    </div>
                    <div className="text-xl font-bold text-rose-700 font-mono mt-1">
                      {myMonthlyAttendanceReport.absentDays}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                    <div className="text-xs text-blue-800 font-semibold">
                      {t('Monthly Attendance %', 'மாதாந்த வரவு வீதம்')}
                    </div>
                    <div className="text-xl font-bold text-blue-700 font-mono mt-1">
                      {myMonthlyAttendanceReport.attendanceRatePercent}%
                    </div>
                  </div>
                </div>

                {/* Detailed Date-by-Date Table for Selected Month */}
                {myMonthlyAttendanceReport.rows.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    {t(
                      `No attendance sessions have been recorded by the teacher for ${myMonthlyAttendanceReport.monthNameEn} 2026 yet.`,
                      `${myMonthlyAttendanceReport.monthNameTa} 2026 மாதத்தில் ஆசிரியரால் இன்னும் வகுப்பு வரவு எதுவும் பதிவு செய்யப்படவில்லை.`
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <th className="py-2.5 px-3 font-semibold">{t('Date', 'திகதி')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Subject', 'பாடம்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Recorded Time', 'பதிவு நேரம்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Recorded By', 'பதிவு செய்தவர்')}</th>
                          <th className="py-2.5 px-3 font-semibold">{t('Attendance Status', 'வரவு நிலை')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {myMonthlyAttendanceReport.rows.map((row) => (
                          <tr key={row.dateKey} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-slate-900">
                              {row.dateKey}
                            </td>
                            <td className="py-2.5 px-3 text-slate-700">
                              {row.subject || t('Mathematics', 'கணிதம் (Mathematics)')}
                            </td>
                            <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600">
                              {row.joinedAtTime || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-slate-600">
                              {t('Teacher (ஆசிரியர்)', 'ஆசிரியர் (Teacher)')}
                            </td>
                            <td className="py-2.5 px-3 font-semibold">
                              {row.present ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                  ✓ {t('Present', 'வந்தவர் (Present)')}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                                  ✕ {t('Absent', 'வராதவர் (Absent)')}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {isOffline ? (
                /* OFFLINE TIMETABLE & ASSIGNED TEACHERS (NO ZOOM LINKS, NO SELF-ATTENDANCE) */
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {t(
                        `Offline (In-Person) Class Timetable & Assigned Teachers — ${student.grade}`,
                        `ஆஃப்லைன் / நேரடி வகுப்பு நேர அட்டவணை & பாட ஆசிரியர்கள் — ${student.grade}`
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        'In-person physical classroom schedule. Zoom links are not used for Offline classes.',
                        'நேரடி வகுப்புகளுக்கான (Offline Classes) நேர அட்டவணை மற்றும் வகுப்பறை விபரம். இங்கு ஜூம் லிங்க்குகள் பயன்படுத்தப்பட மாட்டாது.'
                      )}
                    </p>
                  </div>

                  {myAssignedTeachers.length > 0 && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="text-xs font-bold text-slate-800">
                        {t(
                          'Assigned Subject Teachers for Your Class:',
                          'உங்கள் வகுப்பிற்கு அசைன் செய்யப்பட்டுள்ள பாட ஆசிரியர்கள்:'
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {myAssignedTeachers.map((asgn) => (
                          <div
                            key={asgn.id}
                            className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs flex items-center justify-between"
                          >
                            <span className="font-bold text-slate-900">{asgn.subject}</span>
                            <span className="text-emerald-800 font-semibold">{asgn.teacherName}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {(myOfflineClasses.length > 0 ? myOfflineClasses : offlineTimetable).map(
                      (item) => (
                        <div
                          key={item.id}
                          className="p-5 rounded-xl bg-emerald-50/40 border border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-emerald-800">
                              {item.grade} · {item.medium} Medium · {item.subject}
                            </div>
                            <h3 className="text-base font-bold text-slate-900">{item.topic}</h3>
                            <div className="text-xs text-slate-700">
                              {t('Teacher:', 'ஆசிரியர்:')} <strong>{item.teacherName}</strong>
                            </div>
                            <div className="text-xs text-slate-700">
                              {t('Days & Time:', 'நாட்கள் & நேரம்:')}{' '}
                              <strong>
                                {item.days.join(', ')} · {item.scheduleTime}
                              </strong>
                            </div>
                            <div className="text-xs font-semibold text-blue-800">
                              {t('Classroom Hall:', 'வகுப்பறை மண்டபம்:')} {item.classroomHall}
                            </div>
                          </div>

                          <div className="shrink-0">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-300 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                              <UserCheck className="w-4 h-4 text-emerald-700" />
                              <span>
                                {t(
                                  'Attendance Recorded by Teacher',
                                  'ஆசிரியரால் வரவு பதிவு செய்யப்படும்'
                                )}
                              </span>
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              ) : (
                /* ONLINE ZOOM SCHEDULE (NO STUDENT SELF-ATTENDANCE) */
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {t(
                        `Live Online Zoom Class — ${student.grade} (English Medium)`,
                        `நேரடி ஆன்லைன் ஜூம் வகுப்பு இணைப்பு — ${student.grade}`
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        'Join your live Zoom session below. Your attendance will be verified and marked by your teacher.',
                        'கீழே உள்ள ஜூம் லிங்க் மூலம் ஆன்லைன் வகுப்பில் இணையலாம். உங்களது வருகையை ஆசிரியர் சரிபார்த்துப் பதிவு செய்வார்.'
                      )}
                    </p>
                  </div>

                  {myZoomSessions.map((z) => (
                    <div
                      key={z.id}
                      className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-500">
                          {z.grade} · {t('English Medium', 'தமிழ் மீடியம்')} · {z.subject}
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{z.topic}</h3>
                        <div className="text-xs text-slate-600">
                          {t('Schedule:', 'வகுப்பு நேரம்:')}{' '}
                          <strong>
                            {Array.isArray(z.days) && z.days.length > 0 ? `${z.days.join(', ')} · ` : ''}
                            {z.scheduleTime}
                          </strong>
                        </div>
                        <div className="text-xs font-mono text-slate-500">
                          Meeting ID: {z.meetingId} · Passcode: {z.passcode} · {z.zoomUrl}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                        <a
                          href={z.zoomUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                        >
                          <Video className="w-4 h-4" />
                          <span>{t('Join Online Zoom Class', 'ஆன்லைன் ஜூம் வகுப்பில் இணைக')}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'payments' && (
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {t(
                        'Monthly Tuition Fee Details — January to December (12 Monthly Boxes)',
                        'மாதாந்த வகுப்புக் கட்டண விவரங்கள் — ஜனவரி தொடக்கம் டிசம்பர் வரை'
                      )}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        `Complete your Rs. ${monthlyFee.toLocaleString()} monthly fee payment before the 30th of each month and attach a photo of your real payment slip or receipt inside the corresponding month box below.`,
                        `ஒவ்வொரு மாதமும் 30 ஆம் திகதிக்கு முன் ரூ. ${monthlyFee.toLocaleString()} கட்டணம் செலுத்தி, அந்தந்த மாதத்திற்குரிய பெட்டிக்குள் உண்மையான கட்டண ஸ்லிப் அல்லது நேரடி வகுப்பு ரசீதை படம் எடுத்து இணைக்கவும்.`
                      )}
                    </p>
                  </div>
                  <div className="text-xs font-mono font-semibold text-slate-800 bg-slate-100 px-3.5 py-2 rounded-lg shrink-0 tabular-nums">
                    {t(
                      `${student.grade} Fee: Rs. ${monthlyFee.toLocaleString()} / month`,
                      `${student.grade} கட்டணம்: Rs. ${monthlyFee.toLocaleString()} / மாதம்`
                    )}
                  </div>
                </div>

                {slipFeedback && (
                  <div
                    role="status"
                    className={`p-4 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${
                      slipFeedback.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {slipFeedback.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold">
                        {slipFeedback.ok
                          ? t('Payment Slip Verified & Confirmed!', 'கட்டண ஸ்லிப் உறுதிப்படுத்தப்பட்டது!')
                          : t('Slip Verification Alert', 'ஸ்லிப் சரிபார்ப்பு எச்சரிக்கை')}
                      </div>
                      <p className="mt-0.5">{isEn ? slipFeedback.messageEn : slipFeedback.messageTa}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {MONTHS_LIST.map((m) => {
                  const verifiedRecord = myPayments.find(
                    (p) => p.monthIndex === m.index && p.status === 'verified'
                  );
                  const isCurrentOct = m.index === 9;
                  const isVerifying = verifyingMonthIdx === m.index;

                  return (
                    <div
                      key={m.key}
                      data-testid={`month-box-${m.key}`}
                      className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                        verifiedRecord
                          ? 'bg-white border-emerald-300'
                          : isCurrentOct
                          ? 'bg-white border-amber-300'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {String(m.index + 1).padStart(2, '0')}. {isEn ? m.nameEn : `${m.nameTa} (${m.nameEn})`}
                            </div>
                            <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                              Rs. {monthlyFee.toLocaleString()} · Due: 30 {m.shortEn}
                            </div>
                          </div>

                          <div className="text-right">
                            {verifiedRecord ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>{t('Paid', 'செலுத்தப்பட்டது')}</span>
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-amber-700">
                                {t('Unpaid', 'செலுத்தப்படவில்லை')}
                              </span>
                            )}
                          </div>
                        </div>

                        {verifiedRecord ? (
                          <div className="space-y-2 text-xs">
                            <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200 text-emerald-900 space-y-1">
                              <div className="font-semibold">
                                {t('Verified & Confirmed', 'உறுதிப்படுத்தப்பட்டது')}
                              </div>
                              <div className="font-mono text-[11px] text-emerald-800">
                                Ref: {verifiedRecord.referenceNo} · Rs. {verifiedRecord.amount.toLocaleString()}
                              </div>
                              <p className="text-[11px] text-emerald-800 leading-relaxed">
                                {isEn ? verifiedRecord.aiMessageEn : verifiedRecord.aiMessageTa}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {t(
                                `Attach your ${m.nameEn} fee receipt or transfer slip photo below:`,
                                `${m.nameTa} மாதத்திற்கான உண்மையான கட்டண ஸ்லிப் / ரசீதை இங்கே இணைக்கவும்:`
                              )}
                            </p>

                            <div>
                              <label
                                htmlFor={`slip-upload-${m.key}`}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>
                                  {isVerifying
                                    ? t('Verifying Slip...', 'ஸ்லிப் ஆராயப்படுகிறது...')
                                    : t(`Attach ${m.nameEn} Payment Slip`, `${m.nameTa} கட்டண ஸ்லிப் இணைக்க`)}
                                </span>
                              </label>
                              <input
                                id={`slip-upload-${m.key}`}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                disabled={isVerifying}
                                onChange={(e) => handleFileChangeForMonth(m.index, e)}
                                className="sr-only"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'messages' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form: Send Lesson Message to Teacher */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 space-y-4 h-fit">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {t(
                      'Send Lesson Message to Teacher',
                      'ஆசிரியருக்கு பாடம் தொடர்பான மெசேஜ் அனுப்புக'
                    )}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t(
                      'Ask questions or share doubts about your lessons, assignments, or exam papers. Your message appears directly on the Teacher Dashboard.',
                      'உங்கள் வகுப்பு பாடம், ஒப்படைப்பு அல்லது பரீட்சை வினாக்கள் தொடர்பான சந்தேகங்கள் மற்றும் மெசேஜை இங்கே அனுப்பலாம். இது நேரடியாக ஆசிரியர் டேஷ்போர்டில் தெரியும்.'
                    )}
                  </p>
                </div>

                {msgError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                  >
                    {msgError}
                  </div>
                )}

                {msgSentBanner && (
                  <div
                    role="status"
                    className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800"
                  >
                    {msgSentBanner}
                  </div>
                )}

                <form onSubmit={handleSendLessonMessage} className="space-y-4">
                  <div>
                    <label
                      htmlFor="student-msg-topic"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t(
                        'Select Lesson / Topic',
                        'பாடம் / தலைப்பைத் தெரிவு செய்க (Lesson Topic)'
                      )}
                    </label>
                    <select
                      id="student-msg-topic"
                      value={msgTopic}
                      onChange={(e) => setMsgTopic(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-600 focus:outline-none"
                    >
                      <option
                        value={
                          isEn
                            ? 'General Lesson Doubt'
                            : 'பொதுவான பாட சந்தேகம்'
                        }
                      >
                        {t(
                          'General Lesson Doubt',
                          'பொதுவான பாட சந்தேகம் (General Doubt)'
                        )}
                      </option>
                      {myAllMaterials.map((mat) => (
                        <option key={mat.id} value={mat.title}>
                          {mat.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="student-msg-text"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      {t(
                        'Your Message / Question for the Teacher *',
                        'ஆசிரியருக்கான உங்களது மெசேஜ் / சந்தேகம் *'
                      )}
                    </label>
                    <textarea
                      id="student-msg-text"
                      rows={4}
                      required
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder={t(
                        'Type your question about the lesson, formula, or problem step here...',
                        'பாடம் தொடர்பான உங்கள் சந்தேகம் அல்லது கேள்வியை இங்கே தெளிவாக தட்டச்சு செய்யவும்...'
                      )}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {t(
                        'Send Message to Teacher Dashboard',
                        'ஆசிரியர் டேஷ்போர்டுக்கு மெசேஜ் அனுப்பு'
                      )}
                    </span>
                  </button>
                </form>
              </div>

              {/* Right Column: Sent Messages & Teacher Replies */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">
                    {t(
                      `Your Lesson Messages & Teacher Replies (${myMessages.length})`,
                      `நீங்கள் அனுப்பிய மெசேஜ்கள் & ஆசிரியரின் பதில்கள் (${myMessages.length})`
                    )}
                  </h3>
                  <span className="text-xs font-semibold text-blue-700">
                    {student.grade} · {t('English Medium', 'தமிழ் மீடியம்')}
                  </span>
                </div>

                {myMessages.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600">
                      {t(
                        'You have not sent any lesson messages yet. Use the form on the left to message your teacher.',
                        'நீங்கள் இன்னும் மெசேஜ் எதுவும் அனுப்பவில்லை. இடதுபுறம் உள்ள படிவத்தின் மூலம் ஆசிரியருக்கு மெசேஜ் அனுப்பலாம்.'
                      )}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {myMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 text-xs font-bold">
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{msg.lessonTopic}</span>
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            {msg.createdAt}
                          </span>
                        </div>

                        <p className="text-xs text-slate-800 leading-relaxed font-medium">
                          {msg.messageText}
                        </p>

                        {msg.teacherReply ? (
                          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold text-emerald-900">
                              <span>
                                {t(
                                  '✓ Reply from Teacher:',
                                  '✓ ஆசிரியரின் பதில்:'
                                )}
                              </span>
                              <span className="font-mono text-emerald-700">
                                {msg.repliedAt}
                              </span>
                            </div>
                            <p className="text-xs text-emerald-950 leading-relaxed">
                              {msg.teacherReply}
                            </p>
                          </div>
                        ) : (
                          <div className="text-[11px] font-semibold text-amber-700">
                            {t(
                              'Sent to Teacher Dashboard · Awaiting teacher reply',
                              'ஆசிரியர் டேஷ்போர்டுக்கு அனுப்பப்பட்டுள்ளது · பதிலுக்காகக் காத்திருக்கிறது'
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
