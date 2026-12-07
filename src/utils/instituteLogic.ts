export type GradeLevel =
  | 'Grade 6'
  | 'Grade 7'
  | 'Grade 8'
  | 'Grade 9'
  | 'Grade 10'
  | 'Grade 11';

export type MediumType = 'Tamil' | 'English';

export type ClassMode = 'online' | 'offline';

export type MaterialCategory = 'lesson' | 'assignment' | 'exam';

export interface GradeOption {
  value: GradeLevel;
  labelTa: string;
  labelEn: string;
  monthlyFee: number;
  offlineMonthlyFee: number;
}

export const ONLINE_MONTHLY_FEE = 2000;
export const OFFLINE_MONTHLY_FEE = 1500;

export const GRADE_OPTIONS: GradeOption[] = [
  { value: 'Grade 6', labelTa: 'தரம் 6 (Grade 6)', labelEn: 'Grade 6', monthlyFee: 2000, offlineMonthlyFee: 1500 },
  { value: 'Grade 7', labelTa: 'தரம் 7 (Grade 7)', labelEn: 'Grade 7', monthlyFee: 2000, offlineMonthlyFee: 1500 },
  { value: 'Grade 8', labelTa: 'தரம் 8 (Grade 8)', labelEn: 'Grade 8', monthlyFee: 2000, offlineMonthlyFee: 1500 },
  { value: 'Grade 9', labelTa: 'தரம் 9 (Grade 9)', labelEn: 'Grade 9', monthlyFee: 2000, offlineMonthlyFee: 1500 },
  { value: 'Grade 10', labelTa: 'தரம் 10 - சாதாரண தரம் (O/L)', labelEn: 'Grade 10 (O/L)', monthlyFee: 2000, offlineMonthlyFee: 1500 },
  { value: 'Grade 11', labelTa: 'தரம் 11 - சாதாரண தரம் (O/L)', labelEn: 'Grade 11 (O/L Final)', monthlyFee: 2000, offlineMonthlyFee: 1500 },
];

export interface SubjectOption {
  id: string;
  labelTa: string;
  labelEn: string;
}

export const INSTITUTE_SUBJECTS: SubjectOption[] = [
  { id: 'Mathematics', labelTa: 'கணிதம் (Mathematics)', labelEn: 'Mathematics' },
  { id: 'Science', labelTa: 'விஞ்ஞானம் (Science)', labelEn: 'Science' },
  { id: 'English', labelTa: 'ஆங்கிலம் (English Language)', labelEn: 'English Language' },
  { id: 'Tamil', labelTa: 'தமிழ் மொழியும் இலக்கியமும் (Tamil)', labelEn: 'Tamil Language' },
  { id: 'History', labelTa: 'வரலாறு (History)', labelEn: 'History' },
  { id: 'ICT', labelTa: 'தகவல் தொடர்பாடல் தொழினுட்பம் (ICT)', labelEn: 'Information & Communication Technology (ICT)' },
];

export interface MonthDefinition {
  index: number; // 0..11
  key: string;
  nameEn: string;
  nameTa: string;
  shortEn: string;
}

export const MONTHS_LIST: MonthDefinition[] = [
  { index: 0, key: 'jan', nameEn: 'January', nameTa: 'ஜனவரி', shortEn: 'Jan' },
  { index: 1, key: 'feb', nameEn: 'February', nameTa: 'பெப்ரவரி', shortEn: 'Feb' },
  { index: 2, key: 'mar', nameEn: 'March', nameTa: 'மார்ச்', shortEn: 'Mar' },
  { index: 3, key: 'apr', nameEn: 'April', nameTa: 'ஏப்ரல்', shortEn: 'Apr' },
  { index: 4, key: 'may', nameEn: 'May', nameTa: 'மே', shortEn: 'May' },
  { index: 5, key: 'jun', nameEn: 'June', nameTa: 'ஜூன்', shortEn: 'Jun' },
  { index: 6, key: 'jul', nameEn: 'July', nameTa: 'ஜூலை', shortEn: 'Jul' },
  { index: 7, key: 'aug', nameEn: 'August', nameTa: 'ஆகஸ்ட்', shortEn: 'Aug' },
  { index: 8, key: 'sep', nameEn: 'September', nameTa: 'செப்டம்பர்', shortEn: 'Sep' },
  { index: 9, key: 'oct', nameEn: 'October', nameTa: 'ஒக்டோபர்', shortEn: 'Oct' },
  { index: 10, key: 'nov', nameEn: 'November', nameTa: 'நவம்பர்', shortEn: 'Nov' },
  { index: 11, key: 'dec', nameEn: 'December', nameTa: 'டிசம்பர்', shortEn: 'Dec' },
];

export type DayOfWeek =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface DayOption {
  value: DayOfWeek;
  labelTa: string;
  labelEn: string;
  shortEn: string;
}

export const DAYS_OF_WEEK: DayOption[] = [
  { value: 'Monday', labelTa: 'திங்கள்', labelEn: 'Monday', shortEn: 'Mon' },
  { value: 'Tuesday', labelTa: 'செவ்வாய்', labelEn: 'Tuesday', shortEn: 'Tue' },
  { value: 'Wednesday', labelTa: 'புதன்', labelEn: 'Wednesday', shortEn: 'Wed' },
  { value: 'Thursday', labelTa: 'வியாழன்', labelEn: 'Thursday', shortEn: 'Thu' },
  { value: 'Friday', labelTa: 'வெள்ளி', labelEn: 'Friday', shortEn: 'Fri' },
  { value: 'Saturday', labelTa: 'சனி', labelEn: 'Saturday', shortEn: 'Sat' },
  { value: 'Sunday', labelTa: 'ஞாயிறு', labelEn: 'Sunday', shortEn: 'Sun' },
];

export interface TeacherAccount {
  username: string;
  passwordHash: string;
  fullName: string;
  updatedAt: string;
}

export interface RegisteredTeacher {
  id: string;
  fullName: string;
  username: string;
  phone: string;
  qualification: string;
  primarySubject: string;
  classMode: 'online' | 'offline' | 'both';
  registeredAt: string;
}

export interface TeacherSubjectAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  grade: GradeLevel;
  medium: MediumType;
  classMode: ClassMode;
  assignedAt: string;
}

export interface StudentAccount {
  id: string;
  fullName: string;
  username: string;
  passwordHash: string;
  grade: GradeLevel;
  medium: MediumType;
  whatsapp: string;
  registeredAt: string;
  classMode?: ClassMode;
  resetToken?: string;
}

export interface ClassMaterialItem {
  id: string;
  title: string;
  description: string;
  category: MaterialCategory;
  grade: GradeLevel;
  medium: MediumType;
  subject: string;
  dueDate: string;
  attachmentLabel?: string;
  createdAt: string;
  classMode?: ClassMode | 'both';
  teacherName?: string;
}

export interface AssignmentSubmission {
  id: string;
  materialId: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  answerText: string;
  submittedAt: string;
  classMode?: ClassMode;
}

export interface ZoomScheduleItem {
  id: string;
  grade: GradeLevel;
  medium: MediumType;
  subject: string;
  topic: string;
  days: DayOfWeek[];
  scheduleTime: string;
  zoomUrl: string;
  hostZoomUrl: string;
  meetingId: string;
  passcode: string;
  updatedAt: string;
}

export interface OfflineTimetableItem {
  id: string;
  grade: GradeLevel;
  medium: MediumType;
  subject: string;
  topic: string;
  teacherId: string;
  teacherName: string;
  days: DayOfWeek[];
  scheduleTime: string;
  classroomHall: string;
  updatedAt: string;
}

export interface AttendanceEntry {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  dateKey: string; // YYYY-MM-DD
  joinedAtTime: string; // HH:MM
  subject: string;
  zoomSessionId: string;
  classMode?: ClassMode;
  recordedBy?: 'teacher_manual' | 'offline_rollcall' | 'zoom_auto' | 'offline_checkin';
}

export type ExamGradeLetter = 'A' | 'B' | 'C' | 'S' | 'W';

export interface ExamMarkRecord {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  classMode: ClassMode;
  examTitle: string;
  subject: string;
  monthIndex: number; // 0..11
  examDate: string; // YYYY-MM-DD
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  gradeLetter: ExamGradeLetter;
  teacherRemarks: string;
  recordedAt: string;
}

export interface MonthlyPaymentSlip {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  whatsapp: string;
  monthIndex: number; // 0..11
  monthNameEn: string;
  monthNameTa: string;
  year: number;
  amount: number;
  referenceNo: string;
  slipDataUrl: string;
  status: 'verified' | 'rejected';
  aiDetectedMonth: string;
  aiConfidence: number;
  aiMessageTa: string;
  aiMessageEn: string;
  verifiedAt: string;
  classMode?: ClassMode;
  paymentMethod?: 'slip_upload' | 'offline_cash';
}

export interface InstituteNotification {
  id: string;
  targetRole: 'student' | 'teacher';
  targetStudentId?: string;
  type:
    | 'payment_due_30th'
    | 'payment_confirmed'
    | 'payment_teacher_alert'
    | 'attendance_logged'
    | 'password_reset'
    | 'student_message'
    | 'teacher_reply'
    | 'exam_marks_published';
  titleTa: string;
  titleEn: string;
  messageTa: string;
  messageEn: string;
  createdAt: string;
  read: boolean;
  classMode?: ClassMode;
}

export interface StudentTeacherMessage {
  id: string;
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  whatsapp: string;
  lessonTopic: string;
  messageText: string;
  createdAt: string;
  teacherReply?: string;
  repliedAt?: string;
  readByTeacher: boolean;
  classMode?: ClassMode;
}

export function isValidGrade(val: string): val is GradeLevel {
  return GRADE_OPTIONS.some((g) => g.value === val);
}

export function isValidMedium(val: string): val is MediumType {
  return val === 'Tamil' || val === 'English';
}

export function isValidClassMode(val: string): val is ClassMode {
  return val === 'online' || val === 'offline';
}

export function getStudentClassMode(
  student: Pick<StudentAccount, 'classMode'>
): ClassMode {
  return student.classMode === 'offline' ? 'offline' : 'online';
}

export function filterStudentsByMode(
  students: StudentAccount[],
  mode: ClassMode | 'ALL'
): StudentAccount[] {
  if (mode === 'ALL') return students;
  return students.filter((s) => getStudentClassMode(s) === mode);
}

export function getMonthlyFeeForGrade(
  grade: GradeLevel,
  classMode: ClassMode = 'online'
): number {
  const found = GRADE_OPTIONS.find((g) => g.value === grade);
  if (classMode === 'offline') {
    return found ? found.offlineMonthlyFee : OFFLINE_MONTHLY_FEE;
  }
  return found ? found.monthlyFee : ONLINE_MONTHLY_FEE;
}

export function getStudentMonthlyFee(
  student: Pick<StudentAccount, 'grade' | 'classMode'>
): number {
  return getMonthlyFeeForGrade(student.grade, getStudentClassMode(student));
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/[^0-9+]/g, '');
  return digits.trim();
}

export function validateStudentRegistration(input: {
  fullName: string;
  username: string;
  password: string;
  grade: string;
  medium: string;
  whatsapp: string;
  classMode?: string;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  const name = input.fullName.trim();
  if (name.length < 2 || name.length > 100) {
    return {
      valid: false,
      errorTa: 'மாணவரின் முழுப் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துக்கள்).',
      errorEn: 'Please enter a valid student full name (at least 2 characters).',
    };
  }
  const uname = input.username.trim();
  if (uname.length < 3 || uname.length > 50) {
    return {
      valid: false,
      errorTa: 'பயனர்பெயர் குறைந்தது 3 எழுத்துக்கள் இருக்க வேண்டும்.',
      errorEn: 'Username must be at least 3 characters long.',
    };
  }
  if (!input.password || input.password.length < 4) {
    return {
      valid: false,
      errorTa: 'கடவுச்சொல் குறைந்தது 4 எழுத்துக்கள் இருக்க வேண்டும்.',
      errorEn: 'Password must be at least 4 characters long.',
    };
  }
  if (!isValidGrade(input.grade)) {
    return {
      valid: false,
      errorTa: 'தரம் 6 முதல் தரம் 11 வரையான வகுப்பைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a valid grade from Grade 6 to Grade 11.',
    };
  }
  if (!isValidMedium(input.medium)) {
    return {
      valid: false,
      errorTa: 'தமிழ் மீடியம் அல்லது இங்கிலீஷ் மீடியத்தைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select Tamil Medium or English Medium.',
    };
  }
  if (input.classMode !== undefined && !isValidClassMode(input.classMode)) {
    return {
      valid: false,
      errorTa: 'ஆன்லைன் அல்லது ஆஃப்லைன் (நேரடி) வகுப்பு முறையைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select Online or Offline (In-Person) class mode.',
    };
  }
  const wa = normalizeWhatsAppNumber(input.whatsapp);
  if (wa.length < 9 || wa.length > 16) {
    return {
      valid: false,
      errorTa: 'சரியான வாட்ஸ்அப் இலக்கத்தை உள்ளிடவும் (உ-ம்: 0771234567).',
      errorEn: 'Please enter a valid WhatsApp phone number (e.g., 0771234567).',
    };
  }
  return { valid: true };
}

export function validateTeacherRegistration(input: {
  fullName: string;
  phone: string;
  primarySubject: string;
  qualification?: string;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  const name = input.fullName.trim();
  if (name.length < 2 || name.length > 100) {
    return {
      valid: false,
      errorTa: 'ஆசிரியரின் முழுப் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துக்கள்).',
      errorEn: 'Please enter the teacher full name (at least 2 characters).',
    };
  }
  const phoneDigits = normalizeWhatsAppNumber(input.phone);
  if (phoneDigits.length < 9 || phoneDigits.length > 16) {
    return {
      valid: false,
      errorTa: 'சரியான தொலைபேசி / வாட்ஸ்அப் இலக்கத்தை உள்ளிடவும்.',
      errorEn: 'Please enter a valid phone / WhatsApp number.',
    };
  }
  if (!input.primarySubject || !input.primarySubject.trim()) {
    return {
      valid: false,
      errorTa: 'ஆசிரியரின் பிரதான பாடத்தைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select or enter the primary subject.',
    };
  }
  return { valid: true };
}

export function validateSubjectAssignment(input: {
  teacherId: string;
  subject: string;
  grade: string;
  medium: string;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  if (!input.teacherId || !input.teacherId.trim()) {
    return {
      valid: false,
      errorTa: 'ஆசிரியரைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a teacher.',
    };
  }
  if (!input.subject || !input.subject.trim()) {
    return {
      valid: false,
      errorTa: 'பாடத்தைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a subject.',
    };
  }
  if (!isValidGrade(input.grade)) {
    return {
      valid: false,
      errorTa: 'சரியான வகுப்பைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a valid grade.',
    };
  }
  if (!isValidMedium(input.medium)) {
    return {
      valid: false,
      errorTa: 'சரியான மீடியத்தைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a valid medium.',
    };
  }
  return { valid: true };
}

export function filterMaterialsForStudent(
  materials: ClassMaterialItem[],
  grade: GradeLevel,
  medium: MediumType,
  category?: MaterialCategory
): ClassMaterialItem[] {
  return materials.filter(
    (m) =>
      m.grade === grade &&
      m.medium === medium &&
      (category ? m.category === category : true)
  );
}

export function checkMonthly30thDeadlineAlert(
  student: StudentAccount,
  payments: MonthlyPaymentSlip[],
  currentDate: Date
): {
  isPaidForCurrentMonth: boolean;
  shouldAlertStudent: boolean;
  monthIndex: number;
  monthNameTa: string;
  monthNameEn: string;
  dayOfMonth: number;
  deadlineMessageTa: string;
  deadlineMessageEn: string;
} {
  const monthIndex = currentDate.getMonth();
  const dayOfMonth = currentDate.getDate();
  const monthDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];

  const isPaid = payments.some(
    (p) =>
      p.studentId === student.id &&
      p.monthIndex === monthIndex &&
      p.status === 'verified'
  );

  // Every month by the 30th students must complete payment; if not paid, automatic notification goes out
  const shouldAlertStudent = !isPaid;

  const urgencyPrefixTa =
    dayOfMonth >= 25
      ? `முக்கிய அறிவித்தல் (${monthDef.nameTa} 30 கெடு நெருங்குகிறது!):`
      : `மாதாந்த கட்டண நினைவூட்டல் (${monthDef.nameTa}):`;

  const modeLabelTa =
    getStudentClassMode(student) === 'offline' ? 'நேரடி வகுப்பு (Offline)' : 'ஆன்லைன் வகுப்பு (Online)';

  const deadlineMessageTa = `${urgencyPrefixTa} ${student.fullName} (${student.grade} - ${
    student.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'இங்கிலீஷ் மீடியம்'
  } · ${modeLabelTa}), ஒவ்வொரு மாதமும் 30 ஆம் திகதிக்கு முன் கட்டணம் செலுத்தப்பட வேண்டும். ${
    monthDef.nameTa
  } மாதத்திற்கான கட்டண ஸ்லிப்பை உடனடியாக இணைக்கவும் அல்லது நேரடியாகச் செலுத்தவும்.`;

  const deadlineMessageEn = `Payment Reminder (${monthDef.nameEn} 30th Deadline): ${student.fullName} (${student.grade} - ${student.medium} Medium), monthly tuition fees must be settled by the 30th of every month. Please attach your ${monthDef.nameEn} payment slip in the ${monthDef.nameEn} box.`;

  return {
    isPaidForCurrentMonth: isPaid,
    shouldAlertStudent,
    monthIndex,
    monthNameTa: monthDef.nameTa,
    monthNameEn: monthDef.nameEn,
    dayOfMonth,
    deadlineMessageTa,
    deadlineMessageEn,
  };
}

export interface ClassAttendanceSummaryRow {
  studentId: string;
  studentName: string;
  grade: GradeLevel;
  medium: MediumType;
  whatsapp: string;
  present: boolean;
  joinedAtTime: string | null;
  subject: string | null;
  classMode: ClassMode;
}

export function buildClassAttendanceReport(
  students: StudentAccount[],
  attendanceRecords: AttendanceEntry[],
  grade: GradeLevel,
  medium: MediumType,
  dateKey: string,
  classMode?: ClassMode | 'ALL'
): {
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  rows: ClassAttendanceSummaryRow[];
} {
  const classStudents = students.filter((s) => {
    if (s.grade !== grade || s.medium !== medium) return false;
    if (classMode && classMode !== 'ALL' && getStudentClassMode(s) !== classMode) {
      return false;
    }
    return true;
  });

  const rows: ClassAttendanceSummaryRow[] = classStudents.map((student) => {
    const entry = attendanceRecords.find(
      (a) => a.studentId === student.id && a.dateKey === dateKey
    );
    return {
      studentId: student.id,
      studentName: student.fullName,
      grade: student.grade,
      medium: student.medium,
      whatsapp: student.whatsapp,
      present: Boolean(entry),
      joinedAtTime: entry ? entry.joinedAtTime : null,
      subject: entry ? entry.subject : null,
      classMode: getStudentClassMode(student),
    };
  });

  const presentCount = rows.filter((r) => r.present).length;
  return {
    totalStudents: rows.length,
    presentCount,
    absentCount: rows.length - presentCount,
    rows,
  };
}

export function buildIndividualStudentAttendanceReport(
  student: StudentAccount,
  attendanceRecords: AttendanceEntry[],
  trackedDates: string[]
): {
  student: StudentAccount;
  totalTrackedDays: number;
  attendedDays: number;
  absentDays: number;
  attendanceRatePercent: number;
  history: {
    dateKey: string;
    present: boolean;
    joinedAtTime: string | null;
    subject: string | null;
  }[];
} {
  const studentLogs = attendanceRecords.filter((a) => a.studentId === student.id);
  const allDatesSet = new Set<string>([
    ...trackedDates,
    ...studentLogs.map((l) => l.dateKey),
  ]);
  const sortedDates = Array.from(allDatesSet).sort((a, b) => b.localeCompare(a));

  const history = sortedDates.map((dateKey) => {
    const match = studentLogs.find((l) => l.dateKey === dateKey);
    return {
      dateKey,
      present: Boolean(match),
      joinedAtTime: match ? match.joinedAtTime : null,
      subject: match ? match.subject : null,
    };
  });

  const attendedDays = history.filter((h) => h.present).length;
  const totalTrackedDays = history.length;
  const absentDays = totalTrackedDays - attendedDays;
  const attendanceRatePercent =
    totalTrackedDays > 0 ? Math.round((attendedDays / totalTrackedDays) * 100) : 0;

  return {
    student,
    totalTrackedDays,
    attendedDays,
    absentDays,
    attendanceRatePercent,
    history,
  };
}

export interface ClassPaymentStatusGroup {
  grade: GradeLevel;
  medium: MediumType;
  monthIndex: number;
  monthNameEn: string;
  monthNameTa: string;
  paidStudents: {
    student: StudentAccount;
    slip: MonthlyPaymentSlip;
  }[];
  unpaidStudents: StudentAccount[];
}

export function buildClassWisePaymentReport(
  students: StudentAccount[],
  payments: MonthlyPaymentSlip[],
  monthIndex: number
): ClassPaymentStatusGroup[] {
  const monthDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
  const groups: ClassPaymentStatusGroup[] = [];

  for (const gradeOpt of GRADE_OPTIONS) {
    for (const medium of ['Tamil', 'English'] as MediumType[]) {
      const classStudents = students.filter(
        (s) => s.grade === gradeOpt.value && s.medium === medium
      );
      if (classStudents.length === 0) continue;

      const paidStudents: { student: StudentAccount; slip: MonthlyPaymentSlip }[] = [];
      const unpaidStudents: StudentAccount[] = [];

      for (const st of classStudents) {
        const verifiedSlip = payments.find(
          (p) =>
            p.studentId === st.id &&
            p.monthIndex === monthIndex &&
            p.status === 'verified'
        );
        if (verifiedSlip) {
          paidStudents.push({ student: st, slip: verifiedSlip });
        } else {
          unpaidStudents.push(st);
        }
      }

      groups.push({
        grade: gradeOpt.value,
        medium,
        monthIndex,
        monthNameEn: monthDef.nameEn,
        monthNameTa: monthDef.nameTa,
        paidStudents,
        unpaidStudents,
      });
    }
  }

  return groups;
}

export function buildWhatsAppRecoveryLink(
  student: StudentAccount,
  appBaseUrl: string
): {
  resetToken: string;
  recoveryUrl: string;
  whatsappShareUrl: string;
  messageTextTa: string;
  messageTextEn: string;
} {
  const token =
    student.resetToken ||
    `VI-RESET-${student.id.slice(-4).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
  const cleanBase = appBaseUrl.replace(/\/$/, '');
  const recoveryUrl = `${cleanBase}/?reset_user=${encodeURIComponent(student.username)}&token=${encodeURIComponent(token)}`;
  const messageTextTa = `விக்டரி இன்ஸ்டிடியூட் (Victory Institute) - கடவுச்சொல் மீட்பு இணைப்பு (Password Reset Login Link) மாணவர்: ${student.fullName} (பயனர்பெயர்: ${student.username}). மீண்டும் உள்நுழைந்து புதிய கடவுச்சொல்லை மாற்ற இந்த இணைப்பை கிளிக் செய்யவும்: ${recoveryUrl}`;
  const messageTextEn = `Victory Institute - Password Reset Login Link for ${student.fullName} (Username: ${student.username}). Click this link to log back in and set a new password: ${recoveryUrl}`;
  const phoneDigits = student.whatsapp.replace(/[^0-9]/g, '');
  const intlPhone = phoneDigits.startsWith('0')
    ? `94${phoneDigits.slice(1)}`
    : phoneDigits;
  const whatsappShareUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(messageTextEn)}`;

  return {
    resetToken: token,
    recoveryUrl,
    whatsappShareUrl,
    messageTextTa,
    messageTextEn,
  };
}

export function buildWhatsAppFeeReminderUrl(
  student: StudentAccount,
  monthIndex: number,
  feeAmount?: number
): {
  whatsappUrl: string;
  messageTa: string;
  messageEn: string;
} {
  const resolvedFee = feeAmount ?? getStudentMonthlyFee(student);
  const mDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
  const modeLabelTa =
    getStudentClassMode(student) === 'offline' ? 'நேரடி வகுப்பு (Offline)' : 'ஆன்லைன் வகுப்பு (Online)';
  const messageTa = `விக்டரி இன்ஸ்டிடியூட் (Victory Institute) கட்டண நினைவூட்டல்: ${student.fullName} (${student.grade} - ${
    student.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'
  } · ${modeLabelTa}), ${mDef.nameTa} (${mDef.nameEn}) மாதத்திற்கான வகுப்புக் கட்டணம் ரூ. ${resolvedFee.toLocaleString()} இன்னும் செலுத்தப்படவில்லை. தயவுசெய்து இம்மாதம் 30 ஆம் திகதிக்குள் கட்டணத்தைச் செலுத்தவும்.`;
  const messageEn = `Victory Institute Fee Reminder: Dear ${student.fullName} (${student.grade} - ${student.medium} Medium), your ${mDef.nameEn} tuition fee of Rs. ${resolvedFee.toLocaleString()} is pending. Please settle it before the 30th.`;

  const phoneDigits = student.whatsapp.replace(/[^0-9]/g, '');
  const intlPhone = phoneDigits.startsWith('0')
    ? `94${phoneDigits.slice(1)}`
    : phoneDigits;
  const textToSend = student.medium === 'English' ? messageEn : messageTa;
  const whatsappUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(textToSend)}`;

  return {
    whatsappUrl,
    messageTa,
    messageEn,
  };
}

export function validateTeacherAccountSetup(input: {
  username: string;
  password: string;
  fullName?: string;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  const uname = input.username.trim();
  if (uname.length < 3 || uname.length > 40) {
    return {
      valid: false,
      errorTa: 'ஆசிரியர் பயனர்பெயர் குறைந்தது 3 எழுத்துக்கள் இருக்க வேண்டும்.',
      errorEn: 'Teacher username must be at least 3 characters long.',
    };
  }
  if (!input.password || input.password.length < 4) {
    return {
      valid: false,
      errorTa: 'கடவுச்சொல் குறைந்தது 4 எழுத்துக்கள் இருக்க வேண்டும்.',
      errorEn: 'Teacher password must be at least 4 characters long.',
    };
  }
  return { valid: true };
}

export function verifyTeacherCredentials(
  account: TeacherAccount,
  username: string,
  password: string
): boolean {
  return (
    account.username.trim().toLowerCase() === username.trim().toLowerCase() &&
    account.passwordHash === password
  );
}

export function filterSchedulesByDay(
  schedules: ZoomScheduleItem[],
  day: DayOfWeek | 'ALL'
): ZoomScheduleItem[] {
  if (day === 'ALL') return schedules;
  return schedules.filter((s) => Array.isArray(s.days) && s.days.includes(day));
}

export function filterOfflineTimetableByDay(
  items: OfflineTimetableItem[],
  day: DayOfWeek | 'ALL',
  grade: GradeLevel | 'ALL' = 'ALL',
  medium: MediumType | 'ALL' = 'ALL'
): OfflineTimetableItem[] {
  return items.filter((item) => {
    if (day !== 'ALL' && (!Array.isArray(item.days) || !item.days.includes(day))) {
      return false;
    }
    if (grade !== 'ALL' && item.grade !== grade) return false;
    if (medium !== 'ALL' && item.medium !== medium) return false;
    return true;
  });
}

export function validateStudentMessage(input: {
  lessonTopic: string;
  messageText: string;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  const topic = input.lessonTopic.trim();
  if (!topic) {
    return {
      valid: false,
      errorTa: 'தயவுசெய்து பாடம் அல்லது தலைப்பைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select or enter a lesson topic.',
    };
  }
  const text = input.messageText.trim();
  if (text.length < 3 || text.length > 1000) {
    return {
      valid: false,
      errorTa: 'உங்கள் மெசேஜை குறைந்தது 3 எழுத்துக்களில் தெளிவாக உள்ளிடவும்.',
      errorEn: 'Please enter a clear message (between 3 and 1000 characters).',
    };
  }
  return { valid: true };
}

export function filterMessagesForStudent(
  messages: StudentTeacherMessage[],
  studentId: string
): StudentTeacherMessage[] {
  return messages.filter((m) => m.studentId === studentId);
}

export function filterMessagesForTeacher(
  messages: StudentTeacherMessage[],
  grade: GradeLevel | 'ALL',
  medium: MediumType | 'ALL'
): StudentTeacherMessage[] {
  return messages.filter((m) => {
    if (grade !== 'ALL' && m.grade !== grade) return false;
    if (medium !== 'ALL' && m.medium !== medium) return false;
    return true;
  });
}

export function calculateExamGradeLetter(percentage: number): ExamGradeLetter {
  if (percentage >= 75) return 'A';
  if (percentage >= 65) return 'B';
  if (percentage >= 50) return 'C';
  if (percentage >= 35) return 'S';
  return 'W';
}

export function validateExamMarkInput(input: {
  studentId: string;
  examTitle: string;
  subject: string;
  marksObtained: number;
  maxMarks?: number;
}): { valid: boolean; errorTa?: string; errorEn?: string } {
  if (!input.studentId || !input.studentId.trim()) {
    return {
      valid: false,
      errorTa: 'தயவுசெய்து மாணவரைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a student.',
    };
  }
  if (!input.examTitle || input.examTitle.trim().length < 2) {
    return {
      valid: false,
      errorTa: 'பரீட்சை தலைப்பை உள்ளிடவும் (உ-ம்: மூன்றாம் தவணைப் பரீட்சை).',
      errorEn: 'Please enter the exam title (at least 2 characters).',
    };
  }
  if (!input.subject || !input.subject.trim()) {
    return {
      valid: false,
      errorTa: 'பாடத்தைத் தெரிவு செய்யவும்.',
      errorEn: 'Please select a subject.',
    };
  }
  const max = input.maxMarks ?? 100;
  if (
    typeof input.marksObtained !== 'number' ||
    Number.isNaN(input.marksObtained) ||
    input.marksObtained < 0 ||
    input.marksObtained > max
  ) {
    return {
      valid: false,
      errorTa: `புள்ளிகள் 0 முதல் ${max} வரை இருக்க வேண்டும்.`,
      errorEn: `Marks must be between 0 and ${max}.`,
    };
  }
  return { valid: true };
}

export function deduplicateInstituteRecords(data: {
  students: StudentAccount[];
  teachers: RegisteredTeacher[];
  assignments: TeacherSubjectAssignment[];
  attendance: AttendanceEntry[];
  payments: MonthlyPaymentSlip[];
  examMarks: ExamMarkRecord[];
}): {
  students: StudentAccount[];
  teachers: RegisteredTeacher[];
  assignments: TeacherSubjectAssignment[];
  attendance: AttendanceEntry[];
  payments: MonthlyPaymentSlip[];
  examMarks: ExamMarkRecord[];
  removedCount: number;
} {
  let removedCount = 0;

  const seenStudentKeys = new Set<string>();
  const students = data.students.filter((s) => {
    const uKey = `u:${s.username.trim().toLowerCase()}`;
    const nameKey = `n:${s.fullName.trim().toLowerCase()}|${s.grade}|${s.medium}|${getStudentClassMode(s)}`;
    if (seenStudentKeys.has(uKey) || seenStudentKeys.has(nameKey)) {
      removedCount++;
      return false;
    }
    seenStudentKeys.add(uKey);
    seenStudentKeys.add(nameKey);
    return true;
  });

  const seenTeacherKeys = new Set<string>();
  const teachers = data.teachers.filter((t) => {
    const key = `${t.fullName.trim().toLowerCase()}|${normalizeWhatsAppNumber(t.phone)}`;
    if (seenTeacherKeys.has(key)) {
      removedCount++;
      return false;
    }
    seenTeacherKeys.add(key);
    return true;
  });

  const seenAssignKeys = new Set<string>();
  const assignments = data.assignments.filter((a) => {
    const key = `${a.teacherId}|${a.subject.trim().toLowerCase()}|${a.grade}|${a.medium}|${a.classMode}`;
    if (seenAssignKeys.has(key)) {
      removedCount++;
      return false;
    }
    seenAssignKeys.add(key);
    return true;
  });

  const seenAttKeys = new Set<string>();
  const attendance = data.attendance.filter((att) => {
    const key = `${att.studentId}|${att.dateKey}`;
    if (seenAttKeys.has(key)) {
      removedCount++;
      return false;
    }
    seenAttKeys.add(key);
    return true;
  });

  const seenPayKeys = new Set<string>();
  const payments = data.payments.filter((p) => {
    const key = `${p.studentId}|${p.monthIndex}|${p.year || 2026}`;
    if (seenPayKeys.has(key)) {
      removedCount++;
      return false;
    }
    seenPayKeys.add(key);
    return true;
  });

  const seenExamKeys = new Set<string>();
  const examMarks = data.examMarks.filter((em) => {
    const key = `${em.studentId}|${em.examTitle.trim().toLowerCase()}|${em.subject.trim().toLowerCase()}|${em.monthIndex}`;
    if (seenExamKeys.has(key)) {
      removedCount++;
      return false;
    }
    seenExamKeys.add(key);
    return true;
  });

  return {
    students,
    teachers,
    assignments,
    attendance,
    payments,
    examMarks,
    removedCount,
  };
}

export interface StudentMonthlyAttendanceRow {
  dateKey: string;
  present: boolean;
  joinedAtTime: string | null;
  subject: string | null;
  recordedByTeacher: boolean;
}

export function buildStudentMonthlyAttendanceReport(
  student: StudentAccount,
  attendanceRecords: AttendanceEntry[],
  monthIndex: number,
  year = 2026
): {
  student: StudentAccount;
  monthIndex: number;
  monthNameTa: string;
  monthNameEn: string;
  year: number;
  totalTrackedDays: number;
  attendedDays: number;
  absentDays: number;
  attendanceRatePercent: number;
  rows: StudentMonthlyAttendanceRow[];
} {
  const monthDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;

  // All dates tracked in that month across the institute or for that student
  const monthRecords = attendanceRecords.filter((a) => a.dateKey.startsWith(monthPrefix));
  const studentMonthRecords = monthRecords.filter((a) => a.studentId === student.id);

  const trackedDateSet = new Set<string>();
  for (const rec of monthRecords) {
    trackedDateSet.add(rec.dateKey);
  }
  // If October 2026 has standard class dates, include any date present in monthRecords
  const sortedDates = Array.from(trackedDateSet).sort((a, b) => b.localeCompare(a));

  const rows: StudentMonthlyAttendanceRow[] = sortedDates.map((dateKey) => {
    const match = studentMonthRecords.find((r) => r.dateKey === dateKey);
    return {
      dateKey,
      present: Boolean(match),
      joinedAtTime: match ? match.joinedAtTime : null,
      subject: match ? match.subject : null,
      recordedByTeacher: true,
    };
  });

  const attendedDays = rows.filter((r) => r.present).length;
  const totalTrackedDays = rows.length;
  const absentDays = Math.max(0, totalTrackedDays - attendedDays);
  const attendanceRatePercent =
    totalTrackedDays > 0 ? Math.round((attendedDays / totalTrackedDays) * 100) : 0;

  return {
    student,
    monthIndex,
    monthNameTa: monthDef.nameTa,
    monthNameEn: monthDef.nameEn,
    year,
    totalTrackedDays,
    attendedDays,
    absentDays,
    attendanceRatePercent,
    rows,
  };
}

export interface MonthlyAttendanceStudentSummary {
  student: StudentAccount;
  totalTrackedDays: number;
  presentDays: number;
  absentDays: number;
  attendancePercent: number;
  presentDates: string[];
}

export function buildMonthlyAttendanceSummaryReport(
  students: StudentAccount[],
  attendanceRecords: AttendanceEntry[],
  monthIndex: number,
  gradeFilter: GradeLevel | 'ALL' = 'ALL',
  mediumFilter: MediumType | 'ALL' = 'ALL',
  modeFilter: ClassMode | 'ALL' = 'ALL',
  year = 2026
): {
  monthIndex: number;
  monthNameTa: string;
  monthNameEn: string;
  year: number;
  trackedDates: string[];
  totalStudents: number;
  totalPresentEntries: number;
  averageAttendancePercent: number;
  studentRows: MonthlyAttendanceStudentSummary[];
} {
  const monthDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;

  const filteredStudents = students.filter((s) => {
    if (gradeFilter !== 'ALL' && s.grade !== gradeFilter) return false;
    if (mediumFilter !== 'ALL' && s.medium !== mediumFilter) return false;
    if (modeFilter !== 'ALL' && getStudentClassMode(s) !== modeFilter) return false;
    return true;
  });

  const monthRecords = attendanceRecords.filter((a) => a.dateKey.startsWith(monthPrefix));
  const trackedDateSet = new Set<string>(monthRecords.map((r) => r.dateKey));
  const trackedDates = Array.from(trackedDateSet).sort((a, b) => a.localeCompare(b));
  const totalTrackedDays = trackedDates.length;

  let totalPresentEntries = 0;

  const studentRows: MonthlyAttendanceStudentSummary[] = filteredStudents.map((st) => {
    const stRecords = monthRecords.filter((r) => r.studentId === st.id);
    const presentDateSet = new Set<string>(stRecords.map((r) => r.dateKey));
    const presentDates = Array.from(presentDateSet).sort();
    const presentDays = presentDates.length;
    totalPresentEntries += presentDays;
    const absentDays = Math.max(0, totalTrackedDays - presentDays);
    const attendancePercent =
      totalTrackedDays > 0 ? Math.round((presentDays / totalTrackedDays) * 100) : 0;

    return {
      student: st,
      totalTrackedDays,
      presentDays,
      absentDays,
      attendancePercent,
      presentDates,
    };
  });

  const averageAttendancePercent =
    studentRows.length > 0
      ? Math.round(
          studentRows.reduce((acc, r) => acc + r.attendancePercent, 0) / studentRows.length
        )
      : 0;

  return {
    monthIndex,
    monthNameTa: monthDef.nameTa,
    monthNameEn: monthDef.nameEn,
    year,
    trackedDates,
    totalStudents: studentRows.length,
    totalPresentEntries,
    averageAttendancePercent,
    studentRows,
  };
}

export interface GradeFinancialBreakdown {
  grade: GradeLevel;
  labelTa: string;
  studentCount: number;
  paidCount: number;
  unpaidCount: number;
  expectedAmount: number;
  collectedAmount: number;
  pendingAmount: number;
}

export function buildMonthlyFinancialAccountReport(
  students: StudentAccount[],
  payments: MonthlyPaymentSlip[],
  monthIndex: number,
  modeFilter: ClassMode | 'ALL' = 'ALL',
  year = 2026
): {
  monthIndex: number;
  monthNameTa: string;
  monthNameEn: string;
  year: number;
  totalActiveStudents: number;
  expectedMonthlyRevenue: number;
  collectedRevenue: number;
  pendingRevenue: number;
  paidStudentsCount: number;
  unpaidStudentsCount: number;
  collectionRatePercent: number;
  onlineCollectedAmount: number;
  offlineCollectedAmount: number;
  cashCollectedAmount: number;
  slipCollectedAmount: number;
  gradeBreakdown: GradeFinancialBreakdown[];
  yearlyMonths: {
    monthIndex: number;
    monthNameTa: string;
    monthNameEn: string;
    paidCount: number;
    collectedAmount: number;
    pendingAmount: number;
  }[];
} {
  const monthDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
  const filteredStudents = students.filter((s) =>
    modeFilter === 'ALL' ? true : getStudentClassMode(s) === modeFilter
  );
  const studentIdSet = new Set(filteredStudents.map((s) => s.id));

  const verifiedMonthPayments = payments.filter(
    (p) =>
      p.monthIndex === monthIndex &&
      p.status === 'verified' &&
      studentIdSet.has(p.studentId)
  );

  const totalActiveStudents = filteredStudents.length;
  const expectedMonthlyRevenue = filteredStudents.reduce(
    (sum, s) => sum + getStudentMonthlyFee(s),
    0
  );
  const collectedRevenue = verifiedMonthPayments.reduce((sum, p) => sum + p.amount, 0);
  const pendingRevenue = Math.max(0, expectedMonthlyRevenue - collectedRevenue);
  const paidStudentsCount = verifiedMonthPayments.length;
  const unpaidStudentsCount = Math.max(0, totalActiveStudents - paidStudentsCount);
  const collectionRatePercent =
    expectedMonthlyRevenue > 0
      ? Math.round((collectedRevenue / expectedMonthlyRevenue) * 100)
      : 0;

  let onlineCollectedAmount = 0;
  let offlineCollectedAmount = 0;
  let cashCollectedAmount = 0;
  let slipCollectedAmount = 0;

  for (const p of verifiedMonthPayments) {
    const st = filteredStudents.find((s) => s.id === p.studentId);
    const mode = p.classMode || (st ? getStudentClassMode(st) : 'online');
    if (mode === 'offline') {
      offlineCollectedAmount += p.amount;
    } else {
      onlineCollectedAmount += p.amount;
    }
    if (p.paymentMethod === 'offline_cash') {
      cashCollectedAmount += p.amount;
    } else {
      slipCollectedAmount += p.amount;
    }
  }

  const gradeBreakdown: GradeFinancialBreakdown[] = GRADE_OPTIONS.map((g) => {
    const gStudents = filteredStudents.filter((s) => s.grade === g.value);
    const gStudentIds = new Set(gStudents.map((s) => s.id));
    const gPaidSlips = verifiedMonthPayments.filter((p) => gStudentIds.has(p.studentId));
    const expectedAmount = gStudents.reduce((sum, s) => sum + getStudentMonthlyFee(s), 0);
    const collectedAmount = gPaidSlips.reduce((sum, p) => sum + p.amount, 0);
    return {
      grade: g.value,
      labelTa: g.labelTa,
      studentCount: gStudents.length,
      paidCount: gPaidSlips.length,
      unpaidCount: Math.max(0, gStudents.length - gPaidSlips.length),
      expectedAmount,
      collectedAmount,
      pendingAmount: Math.max(0, expectedAmount - collectedAmount),
    };
  });

  const yearlyMonths = MONTHS_LIST.map((m) => {
    const mSlips = payments.filter(
      (p) =>
        p.monthIndex === m.index &&
        p.status === 'verified' &&
        studentIdSet.has(p.studentId)
    );
    const collectedAmount = mSlips.reduce((sum, p) => sum + p.amount, 0);
    return {
      monthIndex: m.index,
      monthNameTa: m.nameTa,
      monthNameEn: m.nameEn,
      paidCount: mSlips.length,
      collectedAmount,
      pendingAmount: Math.max(0, expectedMonthlyRevenue - collectedAmount),
    };
  });

  return {
    monthIndex,
    monthNameTa: monthDef.nameTa,
    monthNameEn: monthDef.nameEn,
    year,
    totalActiveStudents,
    expectedMonthlyRevenue,
    collectedRevenue,
    pendingRevenue,
    paidStudentsCount,
    unpaidStudentsCount,
    collectionRatePercent,
    onlineCollectedAmount,
    offlineCollectedAmount,
    cashCollectedAmount,
    slipCollectedAmount,
    gradeBreakdown,
    yearlyMonths,
  };
}

export interface RankedExamMarkRow extends ExamMarkRecord {
  rank: number;
}

export function buildExamMarksReport(
  examMarks: ExamMarkRecord[],
  gradeFilter: GradeLevel | 'ALL' = 'ALL',
  mediumFilter: MediumType | 'ALL' = 'ALL',
  monthFilter: number | 'ALL' = 'ALL',
  modeFilter: ClassMode | 'ALL' = 'ALL'
): {
  totalRecords: number;
  averagePercentage: number;
  highestMark: number;
  lowestMark: number;
  passCount: number;
  failCount: number;
  passRatePercent: number;
  gradeDistribution: Record<ExamGradeLetter, number>;
  rankedRows: RankedExamMarkRow[];
} {
  const filtered = examMarks.filter((em) => {
    if (gradeFilter !== 'ALL' && em.grade !== gradeFilter) return false;
    if (mediumFilter !== 'ALL' && em.medium !== mediumFilter) return false;
    if (monthFilter !== 'ALL' && em.monthIndex !== monthFilter) return false;
    if (modeFilter !== 'ALL' && em.classMode !== modeFilter) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => b.percentage - a.percentage);
  const rankedRows: RankedExamMarkRow[] = sorted.map((item, idx) => ({
    ...item,
    rank: idx + 1,
  }));

  const gradeDistribution: Record<ExamGradeLetter, number> = {
    A: 0,
    B: 0,
    C: 0,
    S: 0,
    W: 0,
  };

  for (const r of rankedRows) {
    gradeDistribution[r.gradeLetter] = (gradeDistribution[r.gradeLetter] || 0) + 1;
  }

  const totalRecords = rankedRows.length;
  const averagePercentage =
    totalRecords > 0
      ? Math.round(rankedRows.reduce((sum, r) => sum + r.percentage, 0) / totalRecords)
      : 0;
  const highestMark = totalRecords > 0 ? rankedRows[0].percentage : 0;
  const lowestMark = totalRecords > 0 ? rankedRows[totalRecords - 1].percentage : 0;
  const passCount = rankedRows.filter((r) => r.percentage >= 35).length;
  const failCount = totalRecords - passCount;
  const passRatePercent = totalRecords > 0 ? Math.round((passCount / totalRecords) * 100) : 0;

  return {
    totalRecords,
    averagePercentage,
    highestMark,
    lowestMark,
    passCount,
    failCount,
    passRatePercent,
    gradeDistribution,
    rankedRows,
  };
}

