import React, { useState } from 'react';
import {
  GRADE_OPTIONS,
  INSTITUTE_SUBJECTS,
  MONTHS_LIST,
  DAYS_OF_WEEK,
  getStudentClassMode,
  filterStudentsByMode,
  buildClassAttendanceReport,
  buildIndividualStudentAttendanceReport,
  buildClassWisePaymentReport,
  buildWhatsAppFeeReminderUrl,
  filterSchedulesByDay,
  filterOfflineTimetableByDay,
  filterMessagesForTeacher,
  validateStudentRegistration,
  validateTeacherRegistration,
  validateSubjectAssignment,
  validateTeacherAccountSetup,
  getMonthlyFeeForGrade,
  getStudentMonthlyFee,
  type GradeLevel,
  type MediumType,
  type ClassMode,
  type MaterialCategory,
  type DayOfWeek,
  type StudentAccount,
  type TeacherAccount,
  type RegisteredTeacher,
  type TeacherSubjectAssignment,
  type ClassMaterialItem,
  type ZoomScheduleItem,
  type OfflineTimetableItem,
  type AttendanceEntry,
  type MonthlyPaymentSlip,
  type InstituteNotification,
  type AssignmentSubmission,
  type StudentTeacherMessage,
  type ExamMarkRecord,
} from '../utils/instituteLogic';
import { PWAInstallButton } from './PWAInstallButton';
import { TeacherReportsAndExamsPanel } from './TeacherReportsAndExamsPanel';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Plus,
  Save,
  Send,
  Trash2,
  Users,
  Video,
  X,
  Bell,
  Building2,
  Monitor,
  FileCheck2,
  MessageSquare,
  UserPlus,
  UserCheck,
  MapPin,
  GraduationCap,
  Award,
  FileSpreadsheet,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface TeacherDashboardProps {
  students: StudentAccount[];
  registeredTeachers: RegisteredTeacher[];
  subjectAssignments: TeacherSubjectAssignment[];
  materials: ClassMaterialItem[];
  zoomSchedules: ZoomScheduleItem[];
  offlineTimetable: OfflineTimetableItem[];
  attendanceRecords: AttendanceEntry[];
  payments: MonthlyPaymentSlip[];
  notifications: InstituteNotification[];
  submissions: AssignmentSubmission[];
  messages: StudentTeacherMessage[];
  examMarks: ExamMarkRecord[];
  teacherAccount: TeacherAccount;
  initialMode?: ClassMode;
  onSaveTeacherAccount: (account: TeacherAccount) => void;
  onRegisterStudentFromTeacher: (student: StudentAccount) => void;
  onRegisterTeacher: (teacher: RegisteredTeacher) => void;
  onAssignTeacherToSubject: (assignment: TeacherSubjectAssignment) => void;
  onDeleteSubjectAssignment: (id: string) => void;
  onAddMaterial: (item: ClassMaterialItem) => void;
  onDeleteMaterial: (id: string) => void;
  onUpdateZoomSchedule: (updated: ZoomScheduleItem) => void;
  onAddOfflineTimetable: (item: OfflineTimetableItem) => void;
  onUpdateOfflineTimetable: (updated: OfflineTimetableItem) => void;
  onDeleteOfflineTimetable: (id: string) => void;
  onToggleOfflineAttendance: (
    student: StudentAccount,
    dateKey: string,
    subject: string
  ) => void;
  onMarkAllClassAttendance: (
    grade: GradeLevel,
    medium: MediumType,
    dateKey: string,
    subject: string,
    mode: ClassMode
  ) => void;
  onRecordOfflineCashPayment: (student: StudentAccount, monthIndex: number) => void;
  onSendPaymentReminderToStudent: (student: StudentAccount, monthIndex: number) => void;
  onSendBulk30thReminders: (monthIndex: number, mode?: ClassMode | 'ALL') => void;
  onReplyToStudentMessage: (messageId: string, replyText: string) => void;
  onAddOrUpdateExamMark: (mark: ExamMarkRecord) => void;
  onDeleteExamMark: (id: string) => void;
  onClearAllDemoAndDuplicates: () => void;
  onRemoveDuplicatesOnly: () => number;
  onSwitchToStudentDemo: (student: StudentAccount) => void;
  onLogout: () => void;
}

type TeacherTab =
  | 'overview'
  | 'all_reports'
  | 'exam_marks'
  | 'students_register'
  | 'teachers_assign'
  | 'timetable'
  | 'attendance'
  | 'payments'
  | 'materials'
  | 'messages'
  | 'submissions';

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  students,
  registeredTeachers,
  subjectAssignments,
  materials,
  zoomSchedules,
  offlineTimetable,
  attendanceRecords,
  payments,
  notifications,
  submissions,
  messages,
  examMarks,
  teacherAccount,
  initialMode = 'offline',
  onSaveTeacherAccount,
  onRegisterStudentFromTeacher,
  onRegisterTeacher,
  onAssignTeacherToSubject,
  onDeleteSubjectAssignment,
  onAddMaterial,
  onDeleteMaterial,
  onUpdateZoomSchedule,
  onAddOfflineTimetable,
  onUpdateOfflineTimetable,
  onDeleteOfflineTimetable,
  onToggleOfflineAttendance,
  onMarkAllClassAttendance,
  onRecordOfflineCashPayment,
  onSendPaymentReminderToStudent,
  onSendBulk30thReminders,
  onReplyToStudentMessage,
  onAddOrUpdateExamMark,
  onDeleteExamMark,
  onClearAllDemoAndDuplicates,
  onRemoveDuplicatesOnly,
  onSwitchToStudentDemo,
  onLogout,
}) => {
  const [dashboardMode, setDashboardMode] = useState<ClassMode>(initialMode);
  const [activeTab, setActiveTab] = useState<TeacherTab>('overview');
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel | 'ALL'>('ALL');
  const [selectedMedium, setSelectedMedium] = useState<MediumType | 'ALL'>('ALL');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'ALL'>('ALL');
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(9); // October
  const [attendanceDateKey, setAttendanceDateKey] = useState<string>('2026-10-27');
  const [selectedAttendanceGrade, setSelectedAttendanceGrade] = useState<GradeLevel>('Grade 10');
  const [selectedAttendanceMedium, setSelectedAttendanceMedium] = useState<MediumType>('Tamil');
  const [attendanceSubject, setAttendanceSubject] = useState<string>('கணிதம் (Mathematics)');
  const [inspectStudentId, setInspectStudentId] = useState<string>(students[0]?.id || 'st-101');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reminderBanner, setReminderBanner] = useState<string | null>(null);
  const [cleanupFeedback, setCleanupFeedback] = useState<string | null>(null);

  // 1. Student Registration Form State (Inside Teacher Dashboard for Offline & Online)
  const [stFullName, setStFullName] = useState('');
  const [stWhatsapp, setStWhatsapp] = useState('');
  const [stGrade, setStGrade] = useState<GradeLevel>('Grade 10');
  const [stMedium, setStMedium] = useState<MediumType>('Tamil');
  const [stUsername, setStUsername] = useState('');
  const [stPassword, setStPassword] = useState('1234');
  const [stFeedback, setStFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // 2. Teacher Registration & Subject Assignment State
  const [tchFullName, setTchFullName] = useState('');
  const [tchPhone, setTchPhone] = useState('');
  const [tchQualification, setTchQualification] = useState('');
  const [tchPrimarySubject, setTchPrimarySubject] = useState(INSTITUTE_SUBJECTS[0].labelTa);
  const [tchFeedback, setTchFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [assignTeacherId, setAssignTeacherId] = useState<string>(
    registeredTeachers[0]?.id || 'tch-1'
  );
  const [assignSubject, setAssignSubject] = useState<string>(INSTITUTE_SUBJECTS[0].labelTa);
  const [assignGrade, setAssignGrade] = useState<GradeLevel>('Grade 10');
  const [assignMedium, setAssignMedium] = useState<MediumType>('Tamil');
  const [assignFeedback, setAssignFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // 3. New Offline Timetable Entry Form State (NO Zoom links)
  const [ttGrade, setTtGrade] = useState<GradeLevel>('Grade 10');
  const [ttMedium, setTtMedium] = useState<MediumType>('Tamil');
  const [ttSubject, setTtSubject] = useState<string>(INSTITUTE_SUBJECTS[0].labelTa);
  const [ttTopic, setTtTopic] = useState<string>('');
  const [ttTeacherId, setTtTeacherId] = useState<string>(registeredTeachers[0]?.id || 'tch-1');
  const [ttDays, setTtDays] = useState<DayOfWeek[]>(['Monday', 'Wednesday', 'Friday']);
  const [ttTime, setTtTime] = useState<string>('3:30 PM – 5:00 PM');
  const [ttHall, setTtHall] = useState<string>('பிரதான மண்டபம் - அறை 01 (Main Hall 01)');
  const [ttFeedback, setTtFeedback] = useState<string | null>(null);
  const [editingOfflineTT, setEditingOfflineTT] = useState<OfflineTimetableItem | null>(null);

  // 4. Upload new material state
  const [matGrade, setMatGrade] = useState<GradeLevel>('Grade 10');
  const [matMedium, setMatMedium] = useState<MediumType>('Tamil');
  const [matCategory, setMatCategory] = useState<MaterialCategory>('lesson');
  const [matSubject, setMatSubject] = useState<string>(INSTITUTE_SUBJECTS[0].labelTa);
  const [matTitle, setMatTitle] = useState('');
  const [matDescription, setMatDescription] = useState('');
  const [matDueDate, setMatDueDate] = useState('2026-11-05');
  const [matAttachment, setMatAttachment] = useState('');
  const [matSuccessMsg, setMatSuccessMsg] = useState<string | null>(null);

  // Edit Online Zoom & Timetable Modal State
  const [editingZoom, setEditingZoom] = useState<ZoomScheduleItem | null>(null);

  // Teacher Account Credentials Modal State
  const [showCredModal, setShowCredModal] = useState(false);
  const [credFullName, setCredFullName] = useState(teacherAccount.fullName);
  const [credUsername, setCredUsername] = useState(teacherAccount.username);
  const [credPassword, setCredPassword] = useState(teacherAccount.passwordHash);
  const [credStatus, setCredStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isOfflineMode = dashboardMode === 'offline';
  const modeStudents = filterStudentsByMode(students, dashboardMode);

  const teacherNotifications = notifications.filter((n) => n.targetRole === 'teacher');

  const matchesClassFilter = (grade: GradeLevel, medium: MediumType) => {
    if (selectedGrade !== 'ALL' && grade !== selectedGrade) return false;
    if (selectedMedium !== 'ALL' && medium !== selectedMedium) return false;
    return true;
  };

  const filteredModeStudents = modeStudents.filter((s) =>
    matchesClassFilter(s.grade, s.medium)
  );
  const filteredMaterials = materials.filter((m) => matchesClassFilter(m.grade, m.medium));
  const filteredZoomByClass = zoomSchedules.filter((z) => matchesClassFilter(z.grade, z.medium));
  const filteredOnlineTimetableRows = filterSchedulesByDay(filteredZoomByClass, selectedDay);
  const filteredOfflineTimetableRows = filterOfflineTimetableByDay(
    offlineTimetable,
    selectedDay,
    selectedGrade,
    selectedMedium
  );
  const filteredMessages = filterMessagesForTeacher(messages, selectedGrade, selectedMedium);
  const unreadMessagesCount = messages.filter((m) => !m.readByTeacher).length;

  const classWisePaymentGroups = buildClassWisePaymentReport(
    filteredModeStudents,
    payments,
    selectedMonthIdx
  );

  const classAttendanceSummary = buildClassAttendanceReport(
    students,
    attendanceRecords,
    selectedAttendanceGrade,
    selectedAttendanceMedium,
    attendanceDateKey,
    dashboardMode
  );

  const inspectedStudent =
    modeStudents.find((s) => s.id === inspectStudentId) ||
    modeStudents[0] ||
    students[0];
  const individualReport = inspectedStudent
    ? buildIndividualStudentAttendanceReport(inspectedStudent, attendanceRecords, [
        '2026-10-27',
        '2026-10-25',
        '2026-10-23',
      ])
    : null;

  // Handler: Register Student (Offline or Online)
  const handleRegisterNewStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setStFeedback(null);

    const check = validateStudentRegistration({
      fullName: stFullName,
      username: stUsername,
      password: stPassword,
      grade: stGrade,
      medium: stMedium,
      whatsapp: stWhatsapp,
      classMode: dashboardMode,
    });

    if (!check.valid) {
      setStFeedback({ ok: false, text: check.errorTa || 'தவறான மாணவர் விவரங்கள்' });
      return;
    }

    const exists = students.some(
      (s) => s.username.toLowerCase() === stUsername.trim().toLowerCase()
    );
    if (exists) {
      setStFeedback({
        ok: false,
        text: 'இந்த பயனர்பெயர் (Username) ஏற்கனவே உள்ளது. வேறு பயனர்பெயரை உள்ளிடவும்.',
      });
      return;
    }

    const newSt: StudentAccount = {
      id: `st-${Date.now()}`,
      fullName: stFullName.trim(),
      username: stUsername.trim(),
      passwordHash: stPassword,
      grade: stGrade,
      medium: stMedium,
      whatsapp: stWhatsapp.trim(),
      registeredAt: new Date().toISOString(),
      classMode: dashboardMode,
    };

    onRegisterStudentFromTeacher(newSt);
    setStFullName('');
    setStWhatsapp('');
    setStUsername('');
    setStFeedback({
      ok: true,
      text: `${newSt.fullName} (${newSt.grade} - ${newSt.medium}) ${
        isOfflineMode ? 'ஆஃப்லைன் நேரடி வகுப்பிற்கு' : 'ஆன்லைன் வகுப்பிற்கு'
      } வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்!`,
    });
  };

  // Handler: Register Teacher
  const handleRegisterNewTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    setTchFeedback(null);

    const check = validateTeacherRegistration({
      fullName: tchFullName,
      phone: tchPhone,
      primarySubject: tchPrimarySubject,
      qualification: tchQualification,
    });

    if (!check.valid) {
      setTchFeedback({ ok: false, text: check.errorTa || 'தவறான ஆசிரியர் விவரங்கள்' });
      return;
    }

    const newTch: RegisteredTeacher = {
      id: `tch-${Date.now()}`,
      fullName: tchFullName.trim(),
      username: tchFullName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 12) || `teacher${Date.now().toString().slice(-3)}`,
      phone: tchPhone.trim(),
      qualification: tchQualification.trim() || 'B.Sc. / B.Ed.',
      primarySubject: tchPrimarySubject,
      classMode: dashboardMode,
      registeredAt: new Date().toISOString().slice(0, 10),
    };

    onRegisterTeacher(newTch);
    setAssignTeacherId(newTch.id);
    setTtTeacherId(newTch.id);
    setTchFullName('');
    setTchPhone('');
    setTchQualification('');
    setTchFeedback({
      ok: true,
      text: `ஆசிரியர் "${newTch.fullName}" (${newTch.primarySubject}) வெற்றிகரமாகப் பதிவு செய்யப்பட்டார்!`,
    });
  };

  // Handler: Assign Teacher to Subject & Class
  const handleCreateSubjectAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setAssignFeedback(null);

    const check = validateSubjectAssignment({
      teacherId: assignTeacherId,
      subject: assignSubject,
      grade: assignGrade,
      medium: assignMedium,
    });

    if (!check.valid) {
      setAssignFeedback({ ok: false, text: check.errorTa || 'தவறான விவரங்கள்' });
      return;
    }

    const teacherObj = registeredTeachers.find((t) => t.id === assignTeacherId);
    const teacherName = teacherObj ? teacherObj.fullName : teacherAccount.fullName;

    const newAssignment: TeacherSubjectAssignment = {
      id: `asgn-${Date.now()}`,
      teacherId: assignTeacherId,
      teacherName,
      subject: assignSubject,
      grade: assignGrade,
      medium: assignMedium,
      classMode: dashboardMode,
      assignedAt: new Date().toISOString().slice(0, 10),
    };

    onAssignTeacherToSubject(newAssignment);
    setAssignFeedback({
      ok: true,
      text: `${assignGrade} (${assignMedium}) — "${assignSubject}" பாடத்திற்கு ஆசிரியர் ${teacherName} அசைன் (Assign) செய்யப்பட்டார்!`,
    });
  };

  // Handler: Add Offline Timetable Entry (No Zoom link)
  const handleCreateOfflineTimetable = (e: React.FormEvent) => {
    e.preventDefault();
    const teacherObj = registeredTeachers.find((t) => t.id === ttTeacherId);
    const teacherName = teacherObj ? teacherObj.fullName : teacherAccount.fullName;

    const newItem: OfflineTimetableItem = {
      id: `off-tt-${Date.now()}`,
      grade: ttGrade,
      medium: ttMedium,
      subject: ttSubject,
      topic:
        ttTopic.trim() ||
        `${ttGrade} ${ttSubject} நேரடி வகுப்பு (In-Person Offline Class)`,
      teacherId: ttTeacherId,
      teacherName,
      days: ttDays.length > 0 ? ttDays : ['Monday'],
      scheduleTime: ttTime.trim() || '3:30 PM – 5:00 PM',
      classroomHall: ttHall.trim() || 'பிரதான மண்டபம் - அறை 01',
      updatedAt: '2026-10-27',
    };

    onAddOfflineTimetable(newItem);
    setTtTopic('');
    setTtFeedback('புதிய நேரடி வகுப்பு நேர அட்டவணை (Offline Timetable) சேர்க்கப்பட்டது!');
    setTimeout(() => setTtFeedback(null), 3500);
  };

  const handleToggleDayInNewOfflineTT = (day: DayOfWeek) => {
    const exists = ttDays.includes(day);
    const next = exists ? ttDays.filter((d) => d !== day) : [...ttDays, day];
    setTtDays(next.length > 0 ? next : [day]);
  };

  const handleUploadMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) return;
    const newMat: ClassMaterialItem = {
      id: `mat-${Date.now()}`,
      title: matTitle.trim(),
      description:
        matDescription.trim() ||
        'பாடக் குறிப்புகள் மற்றும் பயிற்சி வினாக்கள் (Lesson Notes & Problems).',
      category: matCategory,
      grade: matGrade,
      medium: matMedium,
      subject: matSubject,
      dueDate: matDueDate,
      attachmentLabel:
        matAttachment.trim() || `${matGrade.replace(/\s+/g, '')}_${matMedium}_Notes.pdf`,
      createdAt: '2026-10-27',
      classMode: dashboardMode,
      teacherName: teacherAccount.fullName,
    };
    onAddMaterial(newMat);
    setMatTitle('');
    setMatDescription('');
    setMatAttachment('');
    setMatSuccessMsg('புதிய பாடம் / வினாத்தாள் வெற்றிகரமாகப் பதிவேற்றப்பட்டது!');
    setTimeout(() => setMatSuccessMsg(null), 3500);
  };

  const handleToggleDayInZoomEdit = (day: DayOfWeek) => {
    if (!editingZoom) return;
    const exists = editingZoom.days.includes(day);
    const nextDays = exists
      ? editingZoom.days.filter((d) => d !== day)
      : [...editingZoom.days, day];
    setEditingZoom({
      ...editingZoom,
      days: nextDays.length > 0 ? nextDays : [day],
    });
  };

  const handleSaveTeacherCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateTeacherAccountSetup({
      username: credUsername,
      password: credPassword,
      fullName: credFullName,
    });
    if (!check.valid) {
      setCredStatus({ type: 'err', text: check.errorTa || 'தவறான விவரங்கள்' });
      return;
    }
    onSaveTeacherAccount({
      username: credUsername.trim(),
      passwordHash: credPassword,
      fullName: credFullName.trim() || 'விக்டரி இன்ஸ்டிடியூட் ஆசிரியர்',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setCredStatus({
      type: 'ok',
      text: 'ஆசிரியர் யூசர் நேம் மற்றும் பாஸ்வேர்ட் வெற்றிகரமாகச் சேமிக்கப்பட்டது!',
    });
    setTimeout(() => {
      setCredStatus(null);
      setShowCredModal(false);
    }, 1200);
  };

  // Render Offline Timetable (NO ZOOM LINKS!) vs Online Timetable (With Host Zoom Link)
  const renderTimetableSection = () => {
    if (isOfflineMode) {
      return (
        <section className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 bg-emerald-50/60 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-emerald-700" />
                  <h2 className="text-base font-bold text-slate-900">
                    ஆஃப்லைன் / நேரடி வகுப்பு நேர அட்டவணை (Offline Class Timetable — ஜூம் லிங்க் இன்றி)
                  </h2>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  நேரடி வகுப்புகளுக்கான நாட்கள், நேரம், பாடம், அசைன் செய்யப்பட்ட ஆசிரியர் மற்றும் வகுப்பறை மண்டபம் (Classroom Hall). இங்கு ஜூம் லிங்க்குகள் பகிரப்பட மாட்டாது.
                </p>
              </div>

              {/* Day Selector Tabs */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedDay('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    selectedDay === 'ALL'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  அனைத்து நாட்களும் (All Days)
                </button>
                {DAYS_OF_WEEK.map((d) => (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => setSelectedDay(d.value)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      selectedDay === d.value
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {d.labelTa} ({d.shortEn})
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">நாட்கள் & வகுப்பு நேரம் (Day & Time)</th>
                    <th className="py-3 px-4">வகுப்பு & மீடியம் (Class & Medium)</th>
                    <th className="py-3 px-4">பாடம் & தலைப்பு (Subject & Topic)</th>
                    <th className="py-3 px-4">அசைன் செய்யப்பட்ட ஆசிரியர் (Assigned Teacher)</th>
                    <th className="py-3 px-4">வகுப்பறை மண்டபம் (Classroom Hall)</th>
                    <th className="py-3 px-4 text-right">திருத்தம் (Actions)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredOfflineTimetableRows.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/90">
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {(item.days || []).map((dayVal) => {
                            const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayVal);
                            return (
                              <span
                                key={dayVal}
                                className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200"
                              >
                                {dayObj ? `${dayObj.labelTa} (${dayObj.shortEn})` : dayVal}
                              </span>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 font-mono">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{item.scheduleTime}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{item.grade}</div>
                        <div className="text-xs font-semibold text-emerald-700">
                          {item.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'} · நேரடி வகுப்பு
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          கட்டணம்: ரூ. {getMonthlyFeeForGrade(item.grade, 'offline').toLocaleString()}/மாதம்
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-blue-900 text-xs">{item.subject}</div>
                        <div className="font-medium text-slate-700 text-xs mt-0.5">
                          {item.topic}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-900 text-xs font-bold">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                          <span>{item.teacherName}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-blue-600" />
                          <span>{item.classroomHall}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingOfflineTT({ ...item })}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>திருத்து</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteOfflineTimetable(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="நீக்கு"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add New Offline Timetable Entry Form (No Zoom Links) */}
          <form
            onSubmit={handleCreateOfflineTimetable}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  + புதிய ஆஃப்லைன் / நேரடி வகுப்பு நேர அட்டவணை சேர்க்க (Add Offline Class Schedule)
                </h3>
                <p className="text-xs text-slate-500">
                  ஜூம் லிங்க் இன்றி நேரடி வகுப்பிற்கான பாடம், ஆசிரியர், நேரம் மற்றும் வகுப்பறை மண்டபத்தை உள்ளிடவும்.
                </p>
              </div>
              {ttFeedback && (
                <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  {ttFeedback}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  வகுப்பு (Grade)
                </label>
                <select
                  value={ttGrade}
                  onChange={(e) => setTtGrade(e.target.value as GradeLevel)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.labelTa}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  மீடியம் (Medium)
                </label>
                <select
                  value={ttMedium}
                  onChange={(e) => setTtMedium(e.target.value as MediumType)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="Tamil">தமிழ் மீடியம் (Tamil)</option>
                  <option value="English">English Medium</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  பாடம் (Subject)
                </label>
                <select
                  value={ttSubject}
                  onChange={(e) => setTtSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {INSTITUTE_SUBJECTS.map((subj) => (
                    <option key={subj.id} value={subj.labelTa}>
                      {subj.labelTa}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  பாட ஆசிரியர் (Assigned Teacher)
                </label>
                <select
                  value={ttTeacherId}
                  onChange={(e) => setTtTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {registeredTeachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName} ({t.primarySubject})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  நேரம் (Schedule Time)
                </label>
                <input
                  type="text"
                  required
                  value={ttTime}
                  onChange={(e) => setTtTime(e.target.value)}
                  placeholder="3:30 PM – 5:00 PM"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  வகுப்பறை மண்டபம் (Classroom Hall)
                </label>
                <input
                  type="text"
                  required
                  value={ttHall}
                  onChange={(e) => setTtHall(e.target.value)}
                  placeholder="பிரதான மண்டபம் - அறை 01"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  பாடத் தலைப்பு (Topic)
                </label>
                <input
                  type="text"
                  value={ttTopic}
                  onChange={(e) => setTtTopic(e.target.value)}
                  placeholder="உ-ம்: அலகு 05 நேரடி வகுப்பு"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-700 mr-1">நாட்கள்:</span>
                {DAYS_OF_WEEK.map((d) => {
                  const active = ttDays.includes(d.value);
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => handleToggleDayInNewOfflineTT(d.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold border cursor-pointer ${
                        active
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {d.labelTa}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>நேரடி வகுப்பு டைம் டேபிளில் சேர் (Add Offline Schedule)</span>
              </button>
            </div>
          </form>
        </section>
      );
    }

    // ONLINE TIMETABLE (WITH HOST ZOOM LINKS)
    return (
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-700" />
              <h2 className="text-base font-bold text-slate-900">
                ஆன்லைன் வகுப்பு நேர அட்டவணை & ஹோஸ்ட் ஜூம் இணைப்பு (Online Class Timetable & Host Zoom)
              </h2>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              ஆன்லைன் வகுப்புகள், நேரம் மற்றும் பக்கத்திலேயே ஆசிரியர் ஹோஸ்டாக (Host) ஜூம் வகுப்பில் இணையும் நேரடி லிங்க் & பட்டன்.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDay('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                selectedDay === 'ALL'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              அனைத்து நாட்களும் (All Days)
            </button>
            {DAYS_OF_WEEK.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => setSelectedDay(d.value)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedDay === d.value
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {d.labelTa} ({d.shortEn})
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">நாட்கள் & வகுப்பு நேரம் (Day & Time)</th>
                <th className="py-3 px-4">வகுப்பு & மீடியம் (Class & Medium)</th>
                <th className="py-3 px-4">பாடத் தலைப்பு (Topic)</th>
                <th className="py-3 px-4">ஹோஸ்ட் ஜூம் லிங்க் (Host Zoom Link)</th>
                <th className="py-3 px-4 text-right">ஜூம் ஹோஸ்ட் பட்டன் & திருத்தம்</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredOnlineTimetableRows.map((z) => {
                const hostUrl = z.hostZoomUrl || z.zoomUrl;
                return (
                  <tr key={z.id} className="hover:bg-slate-50/90">
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 mb-1">
                        {(z.days || []).map((dayVal) => {
                          const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayVal);
                          return (
                            <span
                              key={dayVal}
                              className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-blue-800 text-xs font-semibold border border-blue-200"
                            >
                              {dayObj ? `${dayObj.labelTa} (${dayObj.shortEn})` : dayVal}
                            </span>
                          );
                        })}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 font-mono">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        <span>{z.scheduleTime}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{z.grade}</div>
                      <div className="text-xs font-semibold text-blue-700">
                        {z.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'} · {z.subject}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        கட்டணம்: ரூ. {getMonthlyFeeForGrade(z.grade, 'online').toLocaleString()}/மாதம்
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800 text-xs sm:text-sm">
                        {z.topic}
                      </div>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">
                        ID: {z.meetingId} · Passcode: {z.passcode}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 max-w-[240px]">
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                        <div className="text-[10px] font-bold uppercase text-slate-400">
                          Host Zoom URL (ஆசிரியர் இணைப்பு)
                        </div>
                        <a
                          href={hostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-blue-700 hover:underline truncate block mt-0.5"
                          title={hostUrl}
                        >
                          {hostUrl}
                        </a>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <a
                          href={hostUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                        >
                          <Video className="w-4 h-4" />
                          <span>ஹோஸ்டாக ஜூம் வகுப்பில் இணைக (Join as Host)</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setEditingZoom({ ...z })}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>திருத்து (Edit)</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Header with Victory Institute Title & Online / Offline Switcher */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight">
                  விக்டரி இன்ஸ்டிடியூட் (Victory Institute) — ஆசிரியர் & நிர்வாக டேஷ்போர்டு
                </h1>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                    isOfflineMode
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                      : 'bg-blue-500/20 text-blue-300 border-blue-400/30'
                  }`}
                >
                  {isOfflineMode
                    ? 'ஆஃப்லைன் / நேரடி வகுப்புகள் (Offline Mode)'
                    : 'ஆன்லைன் வகுப்புகள் (Online Mode)'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                நிர்வாகி / ஆசிரியர்: <span className="text-white font-semibold">{teacherAccount.fullName}</span> (@{teacherAccount.username}) · தரம் 6 முதல் தரம் 11 வரை · நேரடி வகுப்பு: ரூ. 1,500/மாதம் · ஆன்லைன்: ரூ. 2,000/மாதம்
              </p>
            </div>
          </div>

          {/* Online vs Offline Mode Switcher in Teacher Header */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Switch Institute Mode"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-800 border border-slate-700"
            >
              <button
                type="button"
                onClick={() => setDashboardMode('online')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  !isOfflineMode
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>ஆன்லைன் வகுப்புகள் (Online)</span>
              </button>
              <button
                type="button"
                onClick={() => setDashboardMode('offline')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  isOfflineMode
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>ஆஃப்லைன் / நேரடி வகுப்புகள் (Offline)</span>
              </button>
            </div>

            <PWAInstallButton lang="ta" />

            <button
              type="button"
              onClick={() => {
                setCredFullName(teacherAccount.fullName);
                setCredUsername(teacherAccount.username);
                setCredPassword(teacherAccount.passwordHash);
                setCredStatus(null);
                setShowCredModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>யூசர் நேம் & பாஸ்வேர்ட்</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>வெளியேறு</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Fresh Start / Duplicate & Demo Records Cleanup Control Bar */}
        <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900">
                டூப்ளிகேட்ஸ் மற்றும் டெமோ ரெக்கார்ட்ஸ் அழிப்பு & புதிய ஆரம்பம் (Clear Duplicates & Demo Records — Fresh Start)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                இதில் உள்ள அனைத்து டெமோ (Demo) மற்றும் டூப்ளிகேட் (Duplicate) ரெக்கார்ட்களையும் அழித்துவிட்டு, புதிதாக (Fresh-ஆக) உண்மையான மாணவர் விவரங்களைப் பதிவு செய்ய கீழுள்ள பட்டனை அழுத்தவும்.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const removedCount = onRemoveDuplicatesOnly();
                setCleanupFeedback(
                  removedCount > 0
                    ? `✓ மொத்தம் ${removedCount} டூப்ளிகேட் (Duplicate) ரெக்கார்ட்கள் கண்டறியப்பட்டு நீக்கப்பட்டன!`
                    : '✓ டூப்ளிகேட் (Duplicate) ரெக்கார்ட்கள் எதுவும் இல்லை — தரவு சுத்தமாக உள்ளது.'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>டூப்ளிகேட்ஸ் மட்டும் நீக்கு (Remove Duplicates)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClearAllDemoAndDuplicates();
                setCleanupFeedback(
                  '✓ அனைத்து டூப்ளிகேட்ஸ் (Duplicates) மற்றும் டெமோ ரெக்கார்ட்ஸ் (Demo Records) முழுமையாக அழிக்கப்பட்டு ஆப் பிரெஷ்ஷாக (Fresh Start) தயாராக உள்ளது!'
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>டூப்ளிகேட்ஸ் & டெமோ அழித்து பிரெஷ்ஷாக எடு (Fresh Start)</span>
            </button>
          </div>
        </div>

        {cleanupFeedback && (
          <div
            role="status"
            className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center justify-between gap-2"
          >
            <span>{cleanupFeedback}</span>
            <button
              type="button"
              onClick={() => setCleanupFeedback(null)}
              className="text-emerald-700 hover:text-emerald-950 font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Navigation Tabs & Class Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'overview', label: 'மேலோட்டம் (Overview)', icon: LayoutDashboard },
              {
                id: 'all_reports',
                label: 'மாத வரவு / மாத கணக்கு / கட்டணம் / பரீட்சை ரிப்போர்ட்கள்',
                icon: FileSpreadsheet,
              },
              {
                id: 'exam_marks',
                label: `பரீட்சை புள்ளி பதிவு (${examMarks.length})`,
                icon: Award,
              },
              {
                id: 'students_register',
                label: `மாணவர் பதிவு (${modeStudents.length})`,
                icon: UserPlus,
              },
              {
                id: 'teachers_assign',
                label: `ஆசிரியர் பதிவு & பாட அசைன் (${registeredTeachers.length})`,
                icon: UserCheck,
              },
              {
                id: 'timetable',
                label: isOfflineMode
                  ? 'நேரடி வகுப்பு டைம் டேபிள் (No Zoom)'
                  : 'ஆன்லைன் டைம் டேபிள் & ஜூம்',
                icon: isOfflineMode ? Building2 : Video,
              },
              {
                id: 'attendance',
                label: 'ஆசிரியர் வரவுப் பதிவு (Teacher Attendance)',
                icon: Users,
              },
              {
                id: 'payments',
                label: 'கட்டண விவரங்கள் & நினைவூட்டல்',
                icon: CreditCard,
              },
              { id: 'materials', label: 'பாடங்கள் & ஒப்படைகள்', icon: BookOpen },
              {
                id: 'messages',
                label: `மாணவர் மெசேஜ்கள் (${messages.length})`,
                icon: MessageSquare,
                badge: unreadMessagesCount,
              },
              { id: 'submissions', label: 'ஒப்படை பதில்கள்', icon: FileCheck2 },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id as TeacherTab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? isOfflineMode
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'bg-blue-700 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                  {t.badge ? (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                        active ? 'bg-amber-400 text-slate-950' : 'bg-amber-500 text-slate-950'
                      }`}
                    >
                      {t.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Filter by Grade"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value as GradeLevel | 'ALL')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="ALL">அனைத்து வகுப்புகளும் (தரம் 6 – 11)</option>
              {GRADE_OPTIONS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.labelTa} — ரூ. {isOfflineMode ? g.offlineMonthlyFee : g.monthlyFee}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Medium"
              value={selectedMedium}
              onChange={(e) => setSelectedMedium(e.target.value as MediumType | 'ALL')}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="ALL">தமிழ் & English Medium</option>
              <option value="Tamil">தமிழ் மீடியம் (Tamil)</option>
              <option value="English">இங்கிலீஷ் மீடியம் (English)</option>
            </select>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">
              {isOfflineMode ? 'நேரடி வகுப்பு (Offline) மாணவர்கள்' : 'ஆன்லைன் (Online) மாணவர்கள்'}
            </div>
            <div className="text-2xl font-bold text-slate-900 font-mono mt-1">
              {modeStudents.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              மொத்த மாணவர்கள் (Online + Offline): {students.length}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">
              பதிவு செய்யப்பட்ட ஆசிரியர்கள் & பாட அசைன்
            </div>
            <div className="text-2xl font-bold text-blue-700 font-mono mt-1">
              {registeredTeachers.length} ஆசிரியர்கள்
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              பாட அசைன்மென்ட்கள்: {subjectAssignments.length} வகுப்புகள்
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">
              {isOfflineMode ? 'நேரடி வகுப்பு கட்டண நிலை (அக்டோபர்)' : 'ஆன்லைன் கட்டண நிலை (அக்டோபர்)'}
            </div>
            <div className="text-2xl font-bold text-emerald-700 font-mono mt-1">
              {
                modeStudents.filter((st) =>
                  payments.some(
                    (p) =>
                      p.studentId === st.id &&
                      p.monthIndex === selectedMonthIdx &&
                      p.status === 'verified'
                  )
                ).length
              }{' '}
              / {modeStudents.length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              மாதாந்த கட்டணம்: ரூ. {isOfflineMode ? '1,500' : '2,000'} (30 ஆம் திகதி கெடு)
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-slate-500">மாணவர் பாட மெசேஜ்கள்</div>
            <div className="text-2xl font-bold text-slate-900 font-mono mt-1">{messages.length}</div>
            <div className="text-[11px] text-amber-700 font-semibold mt-1">
              பதிலளிக்க வேண்டியவை: {unreadMessagesCount}
            </div>
          </div>
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick Action Cards for Offline & Online Management */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('students_register')}
                className="p-4 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-left shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
                  <UserPlus className="w-4 h-4" />
                  <span>01. மாணவர் பதிவு (Student Reg)</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {isOfflineMode
                    ? 'நேரடி வகுப்பு (Offline) மாணவர்களைப் பதிவு செய்தல் மற்றும் விவரங்களைப் பார்த்தல்.'
                    : 'ஆன்லைன் வகுப்பு மாணவர்களைப் பதிவு செய்தல் மற்றும் விவரங்களைப் பார்த்தல்.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('teachers_assign')}
                className="p-4 rounded-xl bg-white border border-slate-200 hover:border-blue-500 text-left shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700">
                  <UserCheck className="w-4 h-4" />
                  <span>02. டீச்சர் பதிவு & பாட அசைன்</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  ஆசிரியர்களைப் பதிவு செய்து எந்தெந்த பாடங்களுக்கு எந்த டீச்சர் என்பதை அசைன் செய்தல்.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('attendance')}
                className="p-4 rounded-xl bg-white border border-slate-200 hover:border-amber-500 text-left shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
                  <Users className="w-4 h-4" />
                  <span>03. மாணவர் வரவு அறிக்கை</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {isOfflineMode
                    ? 'நேரடி வகுப்பு மாணவர் வரவுப் பதிவு (Present/Absent) மற்றும் முழுமையான வரவு அறிக்கை.'
                    : 'ஆன்லைன் ஜூம் வகுப்பு மாணவர் வரவு அறிக்கை.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('payments')}
                className="p-4 rounded-xl bg-white border border-slate-200 hover:border-rose-500 text-left shadow-xs transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-rose-700">
                  <CreditCard className="w-4 h-4" />
                  <span>04. கட்டண அறிக்கை & ரிமைண்டர்</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  மாணவர் கட்டண விவரங்கள், கட்டண அறிக்கைகள் மற்றும் பணம் செலுத்தாதோருக்கு நினைவூட்டல்.
                </p>
              </button>
            </div>

            {renderTimetableSection()}

            {/* Assigned Teachers Summary in Overview */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    பாடங்களுக்கு அசைன் செய்யப்பட்ட ஆசிரியர்கள் (Subject-Teacher Assignments)
                  </h2>
                  <p className="text-xs text-slate-500">
                    எந்தெந்த வகுப்பு மற்றும் பாடங்களுக்கு எந்த ஆசிரியர் நியமிக்கப்பட்டுள்ளார் என்ற விபரம்
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('teachers_assign')}
                  className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                >
                  புதிய ஆசிரியர் பதிவு / பாட அசைன் →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {subjectAssignments.map((asgn) => (
                  <div
                    key={asgn.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-800">{asgn.subject}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {asgn.grade} · {asgn.medium}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-900">
                      ஆசிரியர்: {asgn.teacherName}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Student Lesson Messages Section directly visible on Teacher Dashboard Overview */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-700" />
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-slate-900">
                      மாணவர்கள் அனுப்பிய பாடம் தொடர்பான மெசேஜ்கள் (Student Lesson Messages & Doubts)
                    </h2>
                    <p className="text-xs text-slate-500">
                      மாணவர்கள் தமது டேஷ்போர்டில் இருந்து பாடம் தொடர்பாக அனுப்பிய மெசேஜ்களும் உங்களது பதில்களும்
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('messages')}
                  className="text-xs font-bold text-blue-700 hover:underline cursor-pointer shrink-0"
                >
                  அனைத்து மெசேஜ்களையும் பார் ({filteredMessages.length}) →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMessages.slice(0, 4).map((msg) => {
                  const draft = replyDrafts[msg.id] || '';
                  return (
                    <div
                      key={msg.id}
                      className={`p-4 rounded-xl border space-y-2.5 text-xs ${
                        !msg.readByTeacher
                          ? 'bg-amber-50/40 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-bold text-slate-900">{msg.studentName}</span>
                          <span className="ml-2 px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[11px]">
                            {msg.grade} · {msg.medium} Medium
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">{msg.createdAt}</span>
                      </div>

                      <div className="font-semibold text-blue-800">
                        📘 பாடம் / தலைப்பு: {msg.lessonTopic}
                      </div>

                      <p className="text-slate-800 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                        "{msg.messageText}"
                      </p>

                      {msg.teacherReply ? (
                        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                          <div className="font-bold text-[11px]">✓ உங்கள் பதில் ({msg.repliedAt}):</div>
                          <p className="mt-0.5">{msg.teacherReply}</p>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!draft.trim()) return;
                            onReplyToStudentMessage(msg.id, draft.trim());
                            setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                          }}
                          className="flex gap-2 pt-1"
                        >
                          <input
                            type="text"
                            required
                            value={draft}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                            }
                            placeholder="மாணவருக்கு பாடம் தொடர்பான பதிலை இங்கே உள்ளிடவும்..."
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shrink-0 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>பதில் அனுப்பு</span>
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Teacher Alerts */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <Bell className="w-4 h-4 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-900">
                    உடனடி அறிவித்தல்கள் (Payment & Attendance Alerts)
                  </h3>
                </div>
                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {teacherNotifications.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <div className="font-bold text-slate-900">{n.titleTa}</div>
                      <p className="text-slate-600 mt-0.5">{n.messageTa}</p>
                      <div className="text-[11px] text-slate-400 font-mono mt-1">{n.createdAt}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Student Switcher */}
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  மாணவர் டேஷ்போர்டை பார்வையிட (Preview Student Portal)
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  ஆஃப்லைன் (நேரடி வகுப்பு) அல்லது ஆன்லைன் மாணவர்களின் டேஷ்போர்டை நேரடியாகப் பரிசோதிக்க கிளிக் செய்யவும்:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {modeStudents.slice(0, 6).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSwitchToStudentDemo(st)}
                      className="p-3 rounded-lg border border-slate-200 hover:border-blue-500 bg-slate-50 text-left text-xs transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 truncate">{st.fullName}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            getStudentClassMode(st) === 'offline'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {getStudentClassMode(st) === 'offline' ? 'Offline' : 'Online'}
                        </span>
                      </div>
                      <div className="text-slate-600 mt-0.5">
                        {st.grade} · {st.medium} Medium · Rs. {getStudentMonthlyFee(st).toLocaleString()}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT REGISTRATION & DIRECTORY (OFFLINE & ONLINE) */}
        {activeTab === 'students_register' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleRegisterNewStudent}
              className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4 h-fit"
            >
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isOfflineMode
                    ? 'ஆஃப்லைன் / நேரடி வகுப்பு மாணவர் பதிவு (Offline Student Registration)'
                    : 'ஆன்லைன் வகுப்பு மாணவர் பதிவு (Online Student Registration)'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  புதிய மாணவரைப் பதிவு செய்ய பெயர், வகுப்பு (தரம் 6 – 11), மீடியம் மற்றும் வாட்ஸ்அப் இலக்கத்தை உள்ளிடவும்.
                </p>
              </div>

              {stFeedback && (
                <div
                  role="status"
                  className={`p-3 rounded-lg text-xs font-bold border ${
                    stFeedback.ok
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {stFeedback.text}
                </div>
              )}

              <div>
                <label
                  htmlFor="tch-st-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  மாணவரின் முழுப் பெயர் (Student Full Name) *
                </label>
                <input
                  id="tch-st-name"
                  type="text"
                  required
                  value={stFullName}
                  onChange={(e) => setStFullName(e.target.value)}
                  placeholder="உ-ம்: பிரவீன் குமார் (Praveen Kumar)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tch-st-grade"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    வகுப்பு (Grade 6 – 11) *
                  </label>
                  <select
                    id="tch-st-grade"
                    value={stGrade}
                    onChange={(e) => setStGrade(e.target.value as GradeLevel)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.labelTa}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="tch-st-medium"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    மீடியம் (Medium) *
                  </label>
                  <select
                    id="tch-st-medium"
                    value={stMedium}
                    onChange={(e) => setStMedium(e.target.value as MediumType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="Tamil">தமிழ் மீடியம் (Tamil)</option>
                    <option value="English">English Medium</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="tch-st-whatsapp"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  வாட்ஸ்அப் தொலைபேசி இலக்கம் (WhatsApp Number) *
                </label>
                <input
                  id="tch-st-whatsapp"
                  type="tel"
                  required
                  value={stWhatsapp}
                  onChange={(e) => setStWhatsapp(e.target.value)}
                  placeholder="0771234567"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="tch-st-user"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    மாணவர் யூசர் நேம் (Username) *
                  </label>
                  <input
                    id="tch-st-user"
                    type="text"
                    required
                    value={stUsername}
                    onChange={(e) => setStUsername(e.target.value)}
                    placeholder="praveen10"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div>
                  <label
                    htmlFor="tch-st-pass"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    கடவுச்சொல் (Password) *
                  </label>
                  <input
                    id="tch-st-pass"
                    type="text"
                    required
                    value={stPassword}
                    onChange={(e) => setStPassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 px-4 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                  isOfflineMode
                    ? 'bg-emerald-700 hover:bg-emerald-800'
                    : 'bg-blue-700 hover:bg-blue-800'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {isOfflineMode
                    ? 'ஆஃப்லைன் (நேரடி) மாணவராகப் பதிவு செய்'
                    : 'ஆன்லைன் மாணவராகப் பதிவு செய்'}
                </span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isOfflineMode
                      ? `பதிவு செய்யப்பட்ட ஆஃப்லைன் / நேரடி வகுப்பு மாணவர்கள் (${filteredModeStudents.length})`
                      : `பதிவு செய்யப்பட்ட ஆன்லைன் வகுப்பு மாணவர்கள் (${filteredModeStudents.length})`}
                  </h2>
                  <p className="text-xs text-slate-500">
                    மாணவர்களின் வகுப்பு, மீடியம், கட்டண நிலை மற்றும் டேஷ்போர்டு பார்வை
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredModeStudents.map((st) => {
                  const isPaidOct = payments.some(
                    (p) =>
                      p.studentId === st.id &&
                      p.monthIndex === selectedMonthIdx &&
                      p.status === 'verified'
                  );
                  return (
                    <div
                      key={st.id}
                      className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{st.fullName}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono">
                            @{st.username}
                          </span>
                        </div>
                        <div className="text-slate-600 mt-1">
                          {st.grade} ·{' '}
                          <strong>
                            {st.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'}
                          </strong>{' '}
                          · WhatsApp: <span className="font-mono">{st.whatsapp}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded font-bold ${
                            isPaidOct
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {isPaidOct ? '✓ கட்டணம் செலுத்தியவர்' : 'கட்டணம் நிலுவை'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSwitchToStudentDemo(st)}
                          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                        >
                          மாணவர் டேஷ்போர்டு பார்
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TEACHER REGISTRATION & SUBJECT ASSIGNMENT */}
        {activeTab === 'teachers_assign' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Form: Register a New Teacher */}
              <form
                onSubmit={handleRegisterNewTeacher}
                className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4 h-fit"
              >
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    1. புதிய ஆசிரியர் பதிவு (Teacher Registration)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    விக்டரி இன்ஸ்டிடியூட்டின் நேரடி (Offline) மற்றும் ஆன்லைன் வகுப்புகளுக்கான ஆசிரியர்களை இங்கே பதிவு செய்யவும்.
                  </p>
                </div>

                {tchFeedback && (
                  <div
                    role="status"
                    className={`p-3 rounded-lg text-xs font-bold border ${
                      tchFeedback.ok
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {tchFeedback.text}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="reg-tch-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    ஆசிரியர் முழுப் பெயர் (Teacher Full Name) *
                  </label>
                  <input
                    id="reg-tch-name"
                    type="text"
                    required
                    value={tchFullName}
                    onChange={(e) => setTchFullName(e.target.value)}
                    placeholder="உ-ம்: திரு. சுரேஷ் குமார் (Mr. Suresh Kumar)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-tch-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    தொலைபேசி / வாட்ஸ்அப் இலக்கம் (Phone / WhatsApp) *
                  </label>
                  <input
                    id="reg-tch-phone"
                    type="tel"
                    required
                    value={tchPhone}
                    onChange={(e) => setTchPhone(e.target.value)}
                    placeholder="0771122334"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-tch-subject"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    பிரதான பாடம் (Primary Subject) *
                  </label>
                  <select
                    id="reg-tch-subject"
                    value={tchPrimarySubject}
                    onChange={(e) => setTchPrimarySubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {INSTITUTE_SUBJECTS.map((subj) => (
                      <option key={subj.id} value={subj.labelTa}>
                        {subj.labelTa}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reg-tch-qual"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    கல்வித் தகைமை (Qualification)
                  </label>
                  <input
                    id="reg-tch-qual"
                    type="text"
                    value={tchQualification}
                    onChange={(e) => setTchQualification(e.target.value)}
                    placeholder="உ-ம்: B.Sc. (Hons), B.Ed."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>ஆசிரியரைப் பதிவு செய் (Register Teacher)</span>
                </button>
              </form>

              {/* Right Form: Assign Teacher to Subject & Class */}
              <div className="lg:col-span-7 space-y-6">
                <form
                  onSubmit={handleCreateSubjectAssignment}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4"
                >
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      2. எந்தெந்த பாடங்களுக்கு எந்த ஆசிரியர் என அசைன் செய்க (Assign Teacher to Subject & Class)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      வகுப்பு (தரம் 6 – 11), மீடியம் மற்றும் பாடத்தைத் தெரிவு செய்து அதற்குரிய ஆசிரியரை அசைன் செய்யவும்.
                    </p>
                  </div>

                  {assignFeedback && (
                    <div
                      role="status"
                      className={`p-3 rounded-lg text-xs font-bold border ${
                        assignFeedback.ok
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {assignFeedback.text}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="assign-teacher-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        ஆசிரியரைத் தெரிவு செய்க (Select Teacher) *
                      </label>
                      <select
                        id="assign-teacher-select"
                        value={assignTeacherId}
                        onChange={(e) => setAssignTeacherId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        {registeredTeachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.fullName} — {t.primarySubject}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="assign-subject-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        பாடத்தைத் தெரிவு செய்க (Select Subject) *
                      </label>
                      <select
                        id="assign-subject-select"
                        value={assignSubject}
                        onChange={(e) => setAssignSubject(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        {INSTITUTE_SUBJECTS.map((subj) => (
                          <option key={subj.id} value={subj.labelTa}>
                            {subj.labelTa}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="assign-grade-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        வகுப்பு (Grade 6 – 11) *
                      </label>
                      <select
                        id="assign-grade-select"
                        value={assignGrade}
                        onChange={(e) => setAssignGrade(e.target.value as GradeLevel)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.labelTa}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="assign-medium-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        மீடியம் (Tamil / English Medium) *
                      </label>
                      <select
                        id="assign-medium-select"
                        value={assignMedium}
                        onChange={(e) => setAssignMedium(e.target.value as MediumType)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                      >
                        <option value="Tamil">தமிழ் மீடியம் (Tamil)</option>
                        <option value="English">English Medium</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>பாடத்திற்கு ஆசிரியரை அசைன் செய் (Assign Teacher to Subject)</span>
                  </button>
                </form>

                {/* List of Registered Teachers & Active Subject Assignments */}
                <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">
                    பதிவு செய்யப்பட்ட ஆசிரியர்கள் ({registeredTeachers.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {registeredTeachers.map((tch) => (
                      <div
                        key={tch.id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                      >
                        <div className="font-bold text-slate-900">{tch.fullName}</div>
                        <div className="text-blue-700 font-semibold">{tch.primarySubject}</div>
                        <div className="text-slate-500">
                          {tch.qualification} · Phone: <span className="font-mono">{tch.phone}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-200">
                    <h3 className="text-sm font-bold text-slate-900 mb-3">
                      பாட ரீதியாக அசைன் செய்யப்பட்ட ஆசிரியர்கள் பட்டியல் ({subjectAssignments.length})
                    </h3>
                    <div className="space-y-2">
                      {subjectAssignments.map((asgn) => (
                        <div
                          key={asgn.id}
                          className="p-3 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-bold text-slate-900">{asgn.grade}</span> ·{' '}
                            <span className="font-semibold text-blue-700">{asgn.medium} Medium</span> ·{' '}
                            <span className="font-bold text-emerald-800">{asgn.subject}</span>
                            <div className="text-slate-600 mt-0.5">
                              அசைன் செய்யப்பட்ட ஆசிரியர்: <strong>{asgn.teacherName}</strong>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteSubjectAssignment(asgn.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="நீக்கு"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: TIMETABLE TAB (OFFLINE WITHOUT ZOOM LINKS / ONLINE WITH ZOOM LINKS) */}
        {activeTab === 'timetable' && renderTimetableSection()}

        {/* ALL REPORTS & EXAM MARKS ENTRY TABS */}
        {(activeTab === 'all_reports' || activeTab === 'exam_marks') && (
          <TeacherReportsAndExamsPanel
            students={students}
            attendanceRecords={attendanceRecords}
            payments={payments}
            examMarks={examMarks}
            dashboardMode={dashboardMode}
            selectedMonthIdx={selectedMonthIdx}
            onSelectMonthIdx={setSelectedMonthIdx}
            selectedGrade={selectedGrade}
            selectedMedium={selectedMedium}
            onAddOrUpdateExamMark={onAddOrUpdateExamMark}
            onDeleteExamMark={onDeleteExamMark}
            onRecordOfflineCashPayment={onRecordOfflineCashPayment}
            onSendPaymentReminderToStudent={onSendPaymentReminderToStudent}
            initialReportSection={activeTab === 'exam_marks' ? 'exam_marks' : 'all'}
          />
        )}

        {/* TAB 5: STUDENT ATTENDANCE REPORT & TEACHER-ONLY ROLL-CALL MARKING */}
        {activeTab === 'attendance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2.5 text-xs text-blue-950">
                  <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">
                      ஆசிரியர் மட்டுமே மாணவர் வருகையைப் பதிவு செய்ய முடியும் (Teacher-Only Attendance):
                    </span>{' '}
                    மாணவர்கள் தங்கள் லாகினில் வருகையைத் தாங்களே பதிவு செய்ய முடியாது. ஆசிரியர் இங்கே பதிவு செய்யும் வருகையை மாணவர்கள் தமது மாதாந்த வரவு அறிக்கையில் பார்வையிடலாம்.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('all_reports')}
                  className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shrink-0 cursor-pointer"
                >
                  மாதாந்த வரவு ரிப்போர்ட் பார் →
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {isOfflineMode
                      ? 'ஆஃப்லைன் / நேரடி வகுப்பு — ஆசிரியர் மாணவர் வரவுப் பதிவு (Teacher Attendance Marking)'
                      : 'ஆன்லைன் வகுப்பு — ஆசிரியர் மாணவர் வரவுப் பதிவு (Teacher Attendance Marking)'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    வகுப்பிற்கு வந்த மாணவர்களின் வரவை ஆசிரியர் இங்கே பதிவு செய்யவும் (Mark Present / Absent).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onMarkAllClassAttendance(
                      selectedAttendanceGrade,
                      selectedAttendanceMedium,
                      attendanceDateKey,
                      attendanceSubject,
                      dashboardMode
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>இந்த வகுப்பின் அனைவருக்கும் வருகை பதிவு செய் (Mark All Present)</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <select
                  aria-label="Attendance Grade"
                  value={selectedAttendanceGrade}
                  onChange={(e) => setSelectedAttendanceGrade(e.target.value as GradeLevel)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.labelTa}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Attendance Medium"
                  value={selectedAttendanceMedium}
                  onChange={(e) => setSelectedAttendanceMedium(e.target.value as MediumType)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="Tamil">தமிழ் மீடியம்</option>
                  <option value="English">English Medium</option>
                </select>
                <select
                  aria-label="Attendance Subject"
                  value={attendanceSubject}
                  onChange={(e) => setAttendanceSubject(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                >
                  {INSTITUTE_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.labelTa}>
                      {s.labelTa}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  aria-label="Attendance Date"
                  value={attendanceDateKey}
                  onChange={(e) => setAttendanceDateKey(e.target.value)}
                  className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                />
              </div>

              {/* Attendance KPI Summary Row */}
              <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs">
                <div>
                  <div className="text-slate-500">மொத்த மாணவர்கள்</div>
                  <div className="text-base font-bold text-slate-900 font-mono">
                    {classAttendanceSummary.totalStudents}
                  </div>
                </div>
                <div>
                  <div className="text-emerald-700 font-semibold">வந்தவர்கள் (Present)</div>
                  <div className="text-base font-bold text-emerald-700 font-mono">
                    {classAttendanceSummary.presentCount}
                  </div>
                </div>
                <div>
                  <div className="text-rose-700 font-semibold">வராதவர்கள் (Absent)</div>
                  <div className="text-base font-bold text-rose-700 font-mono">
                    {classAttendanceSummary.absentCount}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {classAttendanceSummary.rows.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                    இந்த வகுப்பு மற்றும் மீடியத்தில் மாணவர்கள் எவரும் இல்லை.
                  </div>
                ) : (
                  classAttendanceSummary.rows.map((r) => {
                    const studentObj = students.find((s) => s.id === r.studentId);
                    return (
                      <div
                        key={r.studentId}
                        className="p-3 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <div className="font-bold text-slate-900">{r.studentName}</div>
                          <div className="text-slate-500 font-mono">
                            WhatsApp: {r.whatsapp} · {r.classMode === 'offline' ? 'நேரடி வகுப்பு' : 'ஆன்லைன்'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {r.present ? (
                            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 font-bold font-mono border border-emerald-200">
                              ✓ வந்தவர் / Present ({r.joinedAtTime})
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 font-bold border border-rose-200">
                              ✕ வராதவர் / Absent
                            </span>
                          )}
                          {studentObj && (
                            <button
                              type="button"
                              onClick={() =>
                                onToggleOfflineAttendance(
                                  studentObj,
                                  attendanceDateKey,
                                  attendanceSubject
                                )
                              }
                              className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-colors ${
                                r.present
                                  ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              }`}
                            >
                              {r.present ? 'வரவில்லை என மாற்று' : 'வந்தவர் எனப் பதிவு செய்'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                தனிப்பட்ட மாணவர் வரவு அறிக்கை (Individual Student Attendance History)
              </h2>
              <select
                aria-label="Inspect Student Attendance"
                value={inspectedStudent?.id || ''}
                onChange={(e) => setInspectStudentId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
              >
                {(modeStudents.length > 0 ? modeStudents : students).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.fullName} ({st.grade} - {st.medium})
                  </option>
                ))}
              </select>

              {individualReport && (
                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900">
                    வரவு வீதம் (Attendance Rate): {individualReport.attendanceRatePercent}% (
                    {individualReport.attendedDays}/{individualReport.totalTrackedDays} நாட்கள்)
                  </div>
                  {individualReport.history.map((h) => (
                    <div
                      key={h.dateKey}
                      className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs font-mono"
                    >
                      <span>{h.dateKey}</span>
                      <span
                        className={
                          h.present ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'
                        }
                      >
                        {h.present ? `வந்தவர் (${h.joinedAtTime})` : 'வரவில்லை (Absent)'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: PAYMENTS REPORT & REMINDERS (OFFLINE & ONLINE) */}
        {activeTab === 'payments' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {isOfflineMode
                    ? 'ஆஃப்லைன் / நேரடி வகுப்பு மாணவர் கட்டண அறிக்கை & நினைவூட்டல் (ரூ. 1,500/மாதம்)'
                    : 'ஆன்லைன் வகுப்பு மாணவர் கட்டண அறிக்கை & நினைவூட்டல் (ரூ. 2,000/மாதம்)'}
                </h2>
                <p className="text-xs text-slate-500">
                  எந்தெந்த வகுப்பில் யார் யார் பணம் செலுத்தியுள்ளார்கள், யார் செலுத்தவில்லை என்ற முழுமையான கட்டண அறிக்கை மற்றும் கட்டணம் செலுத்தாதவர்களுக்கு உடனடி ரிமைண்டர் (Reminder) அனுப்பும் வசதி.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Select Payment Month"
                  value={selectedMonthIdx}
                  onChange={(e) => setSelectedMonthIdx(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-bold bg-white"
                >
                  {MONTHS_LIST.map((m) => (
                    <option key={m.index} value={m.index}>
                      {m.nameTa} ({m.nameEn} 2026)
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    onSendBulk30thReminders(selectedMonthIdx, dashboardMode);
                    setReminderBanner(
                      `${MONTHS_LIST[selectedMonthIdx].nameTa} மாதக் கட்டணம் செலுத்தாத அனைத்து ${
                        isOfflineMode ? 'நேரடி வகுப்பு (Offline)' : 'ஆன்லைன்'
                      } மாணவர்களுக்கும் கட்டண நினைவூட்டல் (Reminder) அனுப்பப்பட்டது!`
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>கட்டணம் செலுத்தாத அனைவருக்கும் ரிமைண்டர் அனுப்பு</span>
                </button>
              </div>
            </div>

            {reminderBanner && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-900"
              >
                {reminderBanner}
              </div>
            )}

            <div className="space-y-4">
              {classWisePaymentGroups.map((grp) => (
                <div
                  key={`${grp.grade}-${grp.medium}`}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {grp.grade} — {grp.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'} (
                      {isOfflineMode ? 'நேரடி வகுப்பு · ரூ. 1,500' : 'ஆன்லைன் வகுப்பு · ரூ. 2,000'})
                    </h3>
                    <span className="text-xs font-mono font-bold text-slate-600">
                      செலுத்தியோர்: {grp.paidStudents.length} · செலுத்தாதோர்: {grp.unpaidStudents.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200">
                      <div className="text-xs font-bold text-emerald-900 mb-2">
                        ✓ கட்டணம் செலுத்திய மாணவர்கள் ({grp.paidStudents.length})
                      </div>
                      {grp.paidStudents.map(({ student: st, slip }) => (
                        <div
                          key={st.id}
                          className="text-xs py-1.5 border-b border-emerald-200/60 last:border-0 flex items-center justify-between"
                        >
                          <span className="font-semibold text-slate-900">{st.fullName}</span>
                          <span className="font-mono text-emerald-800 font-bold">
                            Rs. {slip.amount.toLocaleString()} ({slip.referenceNo})
                          </span>
                        </div>
                      ))}
                      {grp.paidStudents.length === 0 && (
                        <div className="text-xs text-slate-500">எவரும் இன்னும் செலுத்தவில்லை</div>
                      )}
                    </div>

                    <div className="p-3 rounded-lg bg-rose-50/70 border border-rose-200">
                      <div className="text-xs font-bold text-rose-900 mb-2">
                        ✕ கட்டணம் செலுத்தாத மாணவர்கள் ({grp.unpaidStudents.length})
                      </div>
                      {grp.unpaidStudents.map((st) => {
                        const waReminder = buildWhatsAppFeeReminderUrl(
                          st,
                          selectedMonthIdx,
                          getStudentMonthlyFee(st)
                        );
                        return (
                          <div
                            key={st.id}
                            className="text-xs py-2 border-b border-rose-200/60 last:border-0 flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-semibold text-slate-900">{st.fullName}</div>
                              <div className="text-[11px] font-mono text-slate-500">
                                WhatsApp: {st.whatsapp}
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onSendPaymentReminderToStudent(st, selectedMonthIdx);
                                  setReminderBanner(
                                    `${st.fullName} அவர்களுக்கு ${MONTHS_LIST[selectedMonthIdx].nameTa} மாதக் கட்டண நினைவூட்டல் (Reminder) அனுப்பப்பட்டது!`
                                  );
                                }}
                                className="px-2.5 py-1 rounded bg-white border border-rose-300 text-rose-700 font-bold hover:bg-rose-100 cursor-pointer"
                              >
                                நினைவூட்டல் அனுப்பு
                              </button>
                              <a
                                href={waReminder.whatsappUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                              >
                                WhatsApp ரிமைண்டர்
                              </a>
                              <button
                                type="button"
                                onClick={() => {
                                  onRecordOfflineCashPayment(st, selectedMonthIdx);
                                  setReminderBanner(
                                    `${st.fullName} அவர்களின் ${MONTHS_LIST[selectedMonthIdx].nameTa} மாத நேரடி வகுப்புக் கட்டணம் ரூ. ${getStudentMonthlyFee(st).toLocaleString()} பதிவு செய்யப்பட்டது!`
                                  );
                                }}
                                className="px-2.5 py-1 rounded bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
                              >
                                நேரில் செலுத்தினார்
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {grp.unpaidStudents.length === 0 && (
                        <div className="text-xs text-emerald-700 font-semibold">
                          அனைத்து மாணவர்களும் செலுத்தியுள்ளனர்!
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: MATERIALS TAB */}
        {activeTab === 'materials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleUploadMaterial}
              className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3.5 h-fit"
            >
              <h2 className="text-base font-bold text-slate-900">
                புதிய பாடம் / ஒப்படைப்பு / பரீட்சை வினாத்தாள் பதிவேற்றம்
              </h2>

              {matSuccessMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
                  {matSuccessMsg}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">வகுப்பு</label>
                  <select
                    value={matGrade}
                    onChange={(e) => setMatGrade(e.target.value as GradeLevel)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.labelTa}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">மீடியம்</label>
                  <select
                    value={matMedium}
                    onChange={(e) => setMatMedium(e.target.value as MediumType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="Tamil">தமிழ் மீடியம்</option>
                    <option value="English">English Medium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">வகை</label>
                  <select
                    value={matCategory}
                    onChange={(e) => setMatCategory(e.target.value as MaterialCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    <option value="lesson">பாடம் (Lesson)</option>
                    <option value="assignment">ஒப்படைப்பு (Assignment)</option>
                    <option value="exam">பரீட்சை வினாத்தாள் (Exam)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">பாடம்</label>
                  <select
                    value={matSubject}
                    onChange={(e) => setMatSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                  >
                    {INSTITUTE_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.labelTa}>
                        {s.labelTa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">தலைப்பு</label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="உ-ம்: அலகு 10 - வட்டத் தேற்றங்கள் & திரிகோணமிதி"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">விளக்கம்</label>
                <textarea
                  rows={3}
                  value={matDescription}
                  onChange={(e) => setMatDescription(e.target.value)}
                  placeholder="பாடக் குறிப்புகள் மற்றும் பயிற்சி வினாக்கள்..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">கெடு திகதி</label>
                  <input
                    type="date"
                    value={matDueDate}
                    onChange={(e) => setMatDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">PDF கோப்பு பெயர்</label>
                  <input
                    type="text"
                    value={matAttachment}
                    onChange={(e) => setMatAttachment(e.target.value)}
                    placeholder="Notes.pdf"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>பாடத்தை பதிவேற்று (Upload)</span>
              </button>
            </form>

            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                பதிவேற்றப்பட்ட பாடங்கள், ஒப்படைகள் & பரீட்சை வினாக்கள் ({filteredMaterials.length})
              </h2>
              {filteredMaterials.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl border border-slate-200 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-bold uppercase">
                        {m.category}
                      </span>
                      <span className="font-bold text-slate-800">
                        {m.grade} ({m.medium})
                      </span>
                      <span className="text-slate-500">· {m.subject}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{m.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{m.description}</p>
                    <div className="text-[11px] text-slate-400 font-mono mt-1">
                      📎 {m.attachmentLabel} · Due: {m.dueDate}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMaterial(m.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: STUDENT LESSON MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="border-b border-slate-200 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  மாணவர்கள் அனுப்பிய பாடம் தொடர்பான மெசேஜ்கள் ({filteredMessages.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  மாணவர்கள் தமது டேஷ்போர்டில் இருந்து பாடம், ஒப்படைப்பு மற்றும் பரீட்சை தொடர்பாக அனுப்பிய அனைத்து மெசேஜ்களும் இங்கே தோன்றும்.
                </p>
              </div>
              <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
                புதிய / பதிலளிக்காத மெசேஜ்கள்: {unreadMessagesCount}
              </span>
            </div>

            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500">
                இந்த வகுப்பு வடிகட்டலில் மெசேஜ்கள் எதுவும் இல்லை.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredMessages.map((msg) => {
                  const draft = replyDrafts[msg.id] || '';
                  return (
                    <div
                      key={msg.id}
                      className={`p-4 rounded-xl border space-y-3 text-xs ${
                        !msg.readByTeacher
                          ? 'bg-amber-50/40 border-amber-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{msg.studentName}</span>
                          <span className="px-2.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">
                            {msg.grade} · {msg.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'}
                          </span>
                          <span className="font-mono text-slate-500">WhatsApp: {msg.whatsapp}</span>
                        </div>
                        <span className="font-mono text-slate-400">{msg.createdAt}</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 font-bold text-blue-800">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>பாடம் / தலைப்பு: {msg.lessonTopic}</span>
                      </div>

                      <div className="p-3 rounded-lg bg-white border border-slate-200 text-slate-900 font-medium leading-relaxed">
                        {msg.messageText}
                      </div>

                      {msg.teacherReply ? (
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950 space-y-1">
                          <div className="flex items-center justify-between font-bold text-[11px] text-emerald-800">
                            <span>✓ ஆசிரியரின் பதில் (Sent to Student Dashboard):</span>
                            <span className="font-mono">{msg.repliedAt}</span>
                          </div>
                          <p className="leading-relaxed">{msg.teacherReply}</p>
                        </div>
                      ) : (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!draft.trim()) return;
                            onReplyToStudentMessage(msg.id, draft.trim());
                            setReplyDrafts((prev) => ({ ...prev, [msg.id]: '' }));
                          }}
                          className="flex flex-col sm:flex-row gap-2 pt-1"
                        >
                          <input
                            type="text"
                            required
                            value={draft}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                            }
                            placeholder="மாணவரின் டேஷ்போர்டுக்கு உங்கள் பதிலை இங்கே தட்டச்சு செய்து அனுப்பவும்..."
                            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs focus:border-blue-600 focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shrink-0 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>மாணவருக்கு பதில் அனுப்பு (Send Reply)</span>
                          </button>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 9: SUBMISSIONS TAB */}
        {activeTab === 'submissions' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              மாணவர்கள் சமர்ப்பித்த ஒப்படை பதில்கள் ({submissions.length})
            </h2>
            {submissions.map((sub) => (
              <div key={sub.id} className="p-4 rounded-xl border border-slate-200 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {sub.studentName} ({sub.grade} · {sub.medium})
                  </span>
                  <span className="font-mono text-slate-400">{sub.submittedAt}</span>
                </div>
                <p className="text-slate-700">{sub.answerText}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL 1: EDIT OFFLINE TIMETABLE (NO ZOOM LINKS) */}
      {editingOfflineTT && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                நேரடி வகுப்பு டைம் டேபிள் திருத்தம் ({editingOfflineTT.grade} - {editingOfflineTT.medium})
              </h3>
              <button
                type="button"
                onClick={() => setEditingOfflineTT(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                பாடம் (Subject)
              </label>
              <input
                type="text"
                value={editingOfflineTT.subject}
                onChange={(e) =>
                  setEditingOfflineTT({ ...editingOfflineTT, subject: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                அசைன் செய்யப்பட்ட ஆசிரியர் (Assigned Teacher)
              </label>
              <select
                value={editingOfflineTT.teacherId}
                onChange={(e) => {
                  const tch = registeredTeachers.find((t) => t.id === e.target.value);
                  setEditingOfflineTT({
                    ...editingOfflineTT,
                    teacherId: e.target.value,
                    teacherName: tch ? tch.fullName : editingOfflineTT.teacherName,
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
              >
                {registeredTeachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} ({t.primarySubject})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                வகுப்பு நேரம் (Schedule Time)
              </label>
              <input
                type="text"
                value={editingOfflineTT.scheduleTime}
                onChange={(e) =>
                  setEditingOfflineTT({ ...editingOfflineTT, scheduleTime: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                வகுப்பறை மண்டபம் (Classroom Hall)
              </label>
              <input
                type="text"
                value={editingOfflineTT.classroomHall}
                onChange={(e) =>
                  setEditingOfflineTT({ ...editingOfflineTT, classroomHall: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingOfflineTT(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                ரத்து
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateOfflineTimetable({
                    ...editingOfflineTT,
                    updatedAt: '2026-10-27',
                  });
                  setEditingOfflineTT(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>சேமி (Save Offline Schedule)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT ONLINE TIMETABLE & HOST ZOOM LINK */}
      {editingZoom && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                ஆன்லைன் வகுப்பு நேர அட்டவணை & ஜூம் லிங்க் திருத்தம் ({editingZoom.grade} - {editingZoom.medium})
              </h3>
              <button
                type="button"
                onClick={() => setEditingZoom(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                வகுப்பு நடைபெறும் நாட்கள் (Class Days)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DAYS_OF_WEEK.map((d) => {
                  const active = editingZoom.days.includes(d.value);
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => handleToggleDayInZoomEdit(d.value)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {d.labelTa} ({d.shortEn})
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                வகுப்பு நேரம் (Time)
              </label>
              <input
                type="text"
                value={editingZoom.scheduleTime}
                onChange={(e) =>
                  setEditingZoom({ ...editingZoom, scheduleTime: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-emerald-800 mb-1">
                ஆசிரியர் ஹோஸ்ட் ஜூம் லிங்க் (Host Zoom Link)
              </label>
              <input
                type="url"
                value={editingZoom.hostZoomUrl}
                onChange={(e) =>
                  setEditingZoom({ ...editingZoom, hostZoomUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-emerald-50/40 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                மாணவர் ஜூம் லிங்க் (Student Zoom Link)
              </label>
              <input
                type="url"
                value={editingZoom.zoomUrl}
                onChange={(e) =>
                  setEditingZoom({ ...editingZoom, zoomUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingZoom(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                ரத்து
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateZoomSchedule({
                    ...editingZoom,
                    updatedAt: '2026-10-27',
                  });
                  setEditingZoom(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>சேமி (Save Schedule)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: TEACHER USERNAME & PASSWORD SETTINGS */}
      {showCredModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTeacherCredentials}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                ஆசிரியர் யூசர் நேம் & பாஸ்வேர்ட் உருவாக்குக / மாற்றுக
              </h3>
              <button
                type="button"
                onClick={() => setShowCredModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {credStatus && (
              <div
                className={`p-3 rounded-lg text-xs font-bold ${
                  credStatus.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                }`}
              >
                {credStatus.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ஆசிரியர் பெயர் (Teacher Name)
              </label>
              <input
                type="text"
                value={credFullName}
                onChange={(e) => setCredFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ஆசிரியர் யூசர் நேம் (Teacher Username)
              </label>
              <input
                type="text"
                required
                value={credUsername}
                onChange={(e) => setCredUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ஆசிரியர் பாஸ்வேர்ட் (Teacher Password)
              </label>
              <input
                type="password"
                required
                value={credPassword}
                onChange={(e) => setCredPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCredModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold"
              >
                ரத்து
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>சேமி (Save Credentials)</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
