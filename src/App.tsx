import React, { useEffect, useState } from 'react';
import {
  MONTHS_LIST,
  getStudentClassMode,
  getStudentMonthlyFee,
  deduplicateInstituteRecords,
  type ClassMode,
  type GradeLevel,
  type MediumType,
  type TeacherAccount,
  type RegisteredTeacher,
  type TeacherSubjectAssignment,
  type StudentAccount,
  type ClassMaterialItem,
  type ZoomScheduleItem,
  type OfflineTimetableItem,
  type AttendanceEntry,
  type MonthlyPaymentSlip,
  type InstituteNotification,
  type AssignmentSubmission,
  type StudentTeacherMessage,
  type ExamMarkRecord,
} from './utils/instituteLogic';
import {
  STORAGE_KEYS,
  INITIAL_TEACHER_ACCOUNT,
  INITIAL_REGISTERED_TEACHERS,
  INITIAL_SUBJECT_ASSIGNMENTS,
  INITIAL_STUDENTS,
  INITIAL_MATERIALS,
  INITIAL_ZOOM_SCHEDULES,
  INITIAL_OFFLINE_TIMETABLE,
  INITIAL_ATTENDANCE,
  INITIAL_PAYMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUBMISSIONS,
  INITIAL_MESSAGES,
  INITIAL_EXAM_MARKS,
} from './utils/seedData';
import { AuthPortal } from './components/AuthPortal';
import { StudentDashboard } from './components/StudentDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { OfflineIndicator } from './components/PWAInstallButton';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebase,
  syncStudentToFirestore,
} from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

type ActiveSession =
  | { role: 'none' }
  | { role: 'student'; studentId: string }
  | { role: 'teacher'; preferredMode?: ClassMode };

function isFreshStartEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.FRESH_START_FLAG) === 'true';
  } catch {
    return false;
  }
}

function loadFromStorage<T>(key: string, fallback: T, emptyIfFreshStart?: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      if (emptyIfFreshStart !== undefined && isFreshStartEnabled()) {
        return emptyIfFreshStart;
      }
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [selectedPortalMode, setSelectedPortalMode] = useState<ClassMode>('offline');

  const [teacherAccount, setTeacherAccount] = useState<TeacherAccount>(() =>
    loadFromStorage(STORAGE_KEYS.TEACHER, INITIAL_TEACHER_ACCOUNT)
  );
  const [registeredTeachers, setRegisteredTeachers] = useState<RegisteredTeacher[]>(() =>
    loadFromStorage(STORAGE_KEYS.REGISTERED_TEACHERS, INITIAL_REGISTERED_TEACHERS, [])
  );
  const [subjectAssignments, setSubjectAssignments] = useState<TeacherSubjectAssignment[]>(() =>
    loadFromStorage(STORAGE_KEYS.SUBJECT_ASSIGNMENTS, INITIAL_SUBJECT_ASSIGNMENTS, [])
  );
  const [students, setStudents] = useState<StudentAccount[]>(() =>
    loadFromStorage(STORAGE_KEYS.STUDENTS, INITIAL_STUDENTS, [])
  );
  const [materials, setMaterials] = useState<ClassMaterialItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.MATERIALS, INITIAL_MATERIALS, [])
  );
  const [zoomSchedules, setZoomSchedules] = useState<ZoomScheduleItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.ZOOM_LINKS, INITIAL_ZOOM_SCHEDULES)
  );
  const [offlineTimetable, setOfflineTimetable] = useState<OfflineTimetableItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.OFFLINE_TIMETABLE, INITIAL_OFFLINE_TIMETABLE, [])
  );
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceEntry[]>(() =>
    loadFromStorage(STORAGE_KEYS.ATTENDANCE, INITIAL_ATTENDANCE, [])
  );
  const [payments, setPayments] = useState<MonthlyPaymentSlip[]>(() =>
    loadFromStorage(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS, [])
  );
  const [notifications, setNotifications] = useState<InstituteNotification[]>(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS, [])
  );
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>(() =>
    loadFromStorage(STORAGE_KEYS.SUBMISSIONS, INITIAL_SUBMISSIONS, [])
  );
  const [messages, setMessages] = useState<StudentTeacherMessage[]>(() =>
    loadFromStorage(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES, [])
  );
  const [examMarks, setExamMarks] = useState<ExamMarkRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.EXAM_MARKS, INITIAL_EXAM_MARKS, [])
  );

  const searchParams =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
  const initialResetUsername = searchParams.get('reset_user');
  const isAutostart = searchParams.get('autostart') === '1';

  const [session, setSession] = useState<ActiveSession>(() => {
    if (initialResetUsername) {
      return { role: 'none' };
    }
    if (isAutostart) {
      return { role: 'teacher', preferredMode: 'offline' };
    }
    return loadFromStorage<ActiveSession>(STORAGE_KEYS.SESSION, { role: 'none' });
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.TEACHER, JSON.stringify(teacherAccount));
    } catch {
      // Ignore storage quota errors
    }
  }, [teacherAccount]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.REGISTERED_TEACHERS,
        JSON.stringify(registeredTeachers)
      );
    } catch {
      // Ignore
    }
  }, [registeredTeachers]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.SUBJECT_ASSIGNMENTS,
        JSON.stringify(subjectAssignments)
      );
    } catch {
      // Ignore
    }
  }, [subjectAssignments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {
      // Ignore storage quota errors
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(materials));
    } catch {
      // Ignore
    }
  }, [materials]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ZOOM_LINKS, JSON.stringify(zoomSchedules));
    } catch {
      // Ignore
    }
  }, [zoomSchedules]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.OFFLINE_TIMETABLE,
        JSON.stringify(offlineTimetable)
      );
    } catch {
      // Ignore
    }
  }, [offlineTimetable]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.ATTENDANCE,
        JSON.stringify(attendanceRecords)
      );
    } catch {
      // Ignore
    }
  }, [attendanceRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
    } catch {
      // Ignore
    }
  }, [payments]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.NOTIFICATIONS,
        JSON.stringify(notifications)
      );
    } catch {
      // Ignore
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SUBMISSIONS, JSON.stringify(submissions));
    } catch {
      // Ignore
    }
  }, [submissions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
    } catch {
      // Ignore
    }
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.EXAM_MARKS, JSON.stringify(examMarks));
    } catch {
      // Ignore
    }
  }, [examMarks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } catch {
      // Ignore
    }
  }, [session]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email === 'kageepan2mail@gmail.com') {
        setSession({ role: 'teacher', preferredMode: selectedPortalMode });
      }
    });
    return () => unsubscribe();
  }, [selectedPortalMode]);

  const addWelcomeNotificationForStudent = (newStudent: StudentAccount) => {
    const modeLabelTa =
      getStudentClassMode(newStudent) === 'offline'
        ? 'நேரடி வகுப்பு (Offline Class)'
        : 'ஆன்லைன் வகுப்பு (Online Class)';
    const welcomeNotif: InstituteNotification = {
      id: `notif-welcome-${Date.now()}`,
      targetRole: 'student',
      targetStudentId: newStudent.id,
      type: 'payment_due_30th',
      titleTa: `நல்வரவு ${newStudent.fullName}! (${newStudent.grade} - ${modeLabelTa})`,
      titleEn: `Welcome ${newStudent.fullName} to Victory Institute!`,
      messageTa: `விக்டரி இன்ஸ்டிடியூட் ${newStudent.grade} (${
        newStudent.medium === 'Tamil' ? 'தமிழ் மீடியம்' : 'English Medium'
      } · ${modeLabelTa}) வகுப்பிற்கு வெற்றிகரமாகப் பதிவு செய்துள்ளீர்கள். ஒவ்வொரு மாதமும் 30 ஆம் திகதிக்குள் கட்டணத்தைச் செலுத்தவும்.`,
      messageEn: `Registered for ${newStudent.grade} (${newStudent.medium} Medium). Please settle your monthly tuition fee by the 30th of each month.`,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      read: false,
      classMode: getStudentClassMode(newStudent),
    };
    setNotifications((prev) => [welcomeNotif, ...prev]);

    syncStudentToFirestore({
      fullName: newStudent.fullName,
      grade: newStudent.grade,
      medium: newStudent.medium,
      whatsapp: newStudent.whatsapp,
    }).catch(() => {});
  };

  const handleRegisterStudent = (newStudent: StudentAccount) => {
    setStudents((prev) => [newStudent, ...prev]);
    setSession({ role: 'student', studentId: newStudent.id });
    addWelcomeNotificationForStudent(newStudent);
  };

  const handleRegisterStudentFromTeacher = (newStudent: StudentAccount) => {
    setStudents((prev) => [newStudent, ...prev]);
    addWelcomeNotificationForStudent(newStudent);
  };

  const handleRegisterTeacher = (newTeacher: RegisteredTeacher) => {
    setRegisteredTeachers((prev) => [newTeacher, ...prev]);
  };

  const handleAssignTeacherToSubject = (assignment: TeacherSubjectAssignment) => {
    setSubjectAssignments((prev) => [assignment, ...prev]);
  };

  const handleDeleteSubjectAssignment = (id: string) => {
    setSubjectAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleLoginStudent = (student: StudentAccount) => {
    setSession({ role: 'student', studentId: student.id });
  };

  const handleLoginTeacher = (preferredMode?: ClassMode) => {
    setSession({ role: 'teacher', preferredMode: preferredMode || selectedPortalMode });
  };

  const handleResetStudentPassword = (studentId: string, newPassword: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, passwordHash: newPassword } : s
      )
    );
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGooglePopup();
      setSession({ role: 'teacher', preferredMode: selectedPortalMode });
    } catch {
      setSession({ role: 'teacher', preferredMode: selectedPortalMode });
    }
  };

  const handleLogout = () => {
    signOutFirebase().catch(() => {});
    try {
      if (typeof window !== 'undefined' && window.location.search) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ role: 'none' }));
    } catch {
      // Ignore
    }
    setSession({ role: 'none' });
  };

  // Teacher-only Attendance Toggling (Online & Offline)
  const handleToggleOfflineAttendance = (
    student: StudentAccount,
    dateKey: string,
    subject: string
  ) => {
    const existing = attendanceRecords.find(
      (a) => a.studentId === student.id && a.dateKey === dateKey
    );
    if (existing) {
      setAttendanceRecords((prev) =>
        prev.filter((a) => !(a.studentId === student.id && a.dateKey === dateKey))
      );
    } else {
      const nowTime = new Date().toTimeString().slice(0, 5);
      const newEntry: AttendanceEntry = {
        id: `att-roll-${student.id}-${Date.now()}`,
        studentId: student.id,
        studentName: student.fullName,
        grade: student.grade,
        medium: student.medium,
        dateKey,
        joinedAtTime: nowTime,
        subject,
        zoomSessionId: 'teacher-rollcall',
        classMode: getStudentClassMode(student),
        recordedBy: 'offline_rollcall',
      };
      setAttendanceRecords((prev) => [newEntry, ...prev]);
    }
  };

  const handleMarkAllClassAttendance = (
    grade: GradeLevel,
    medium: MediumType,
    dateKey: string,
    subject: string,
    mode: ClassMode
  ) => {
    const targetStudents = students.filter(
      (s) =>
        s.grade === grade &&
        s.medium === medium &&
        getStudentClassMode(s) === mode
    );
    const nowTime = new Date().toTimeString().slice(0, 5);
    setAttendanceRecords((prev) => {
      const existingIds = new Set(
        prev
          .filter((a) => a.dateKey === dateKey)
          .map((a) => a.studentId)
      );
      const additions: AttendanceEntry[] = targetStudents
        .filter((st) => !existingIds.has(st.id))
        .map((st, idx) => ({
          id: `att-bulk-${st.id}-${Date.now() + idx}`,
          studentId: st.id,
          studentName: st.fullName,
          grade: st.grade,
          medium: st.medium,
          dateKey,
          joinedAtTime: nowTime,
          subject,
          zoomSessionId: 'teacher-rollcall',
          classMode: getStudentClassMode(st),
          recordedBy: 'offline_rollcall',
        }));
      return [...additions, ...prev];
    });
  };

  const handleAddOrUpdateExamMark = (mark: ExamMarkRecord) => {
    setExamMarks((prev) => {
      const filtered = prev.filter(
        (e) =>
          !(
            e.id === mark.id ||
            (e.studentId === mark.studentId &&
              e.monthIndex === mark.monthIndex &&
              e.examTitle.trim().toLowerCase() === mark.examTitle.trim().toLowerCase())
          )
      );
      return [mark, ...filtered];
    });
  };

  const handleDeleteExamMark = (id: string) => {
    setExamMarks((prev) => prev.filter((e) => e.id !== id));
  };

  const handleRemoveDuplicatesOnly = (): number => {
    const deduped = deduplicateInstituteRecords({
      students,
      teachers: registeredTeachers,
      assignments: subjectAssignments,
      attendance: attendanceRecords,
      payments,
      examMarks,
    });
    setStudents(deduped.students);
    setRegisteredTeachers(deduped.teachers);
    setSubjectAssignments(deduped.assignments);
    setAttendanceRecords(deduped.attendance);
    setPayments(deduped.payments);
    setExamMarks(deduped.examMarks);
    return deduped.removedCount;
  };

  const handleClearAllDemoAndDuplicates = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.FRESH_START_FLAG, 'true');
    } catch {
      // Ignore
    }
    setStudents([]);
    setRegisteredTeachers([]);
    setSubjectAssignments([]);
    setMaterials([]);
    setOfflineTimetable([]);
    setAttendanceRecords([]);
    setPayments([]);
    setNotifications([]);
    setSubmissions([]);
    setMessages([]);
    setExamMarks([]);
  };

  const handlePaymentVerified = (slip: MonthlyPaymentSlip) => {
    setPayments((prev) => {
      const filtered = prev.filter(
        (p) =>
          !(p.studentId === slip.studentId && p.monthIndex === slip.monthIndex)
      );
      return [slip, ...filtered];
    });

    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

    const studentConfirmNotif: InstituteNotification = {
      id: `notif-pay-st-${Date.now()}`,
      targetRole: 'student',
      targetStudentId: slip.studentId,
      type: 'payment_confirmed',
      titleTa: `${slip.monthNameTa} (${slip.monthNameEn}) கட்டணம் உறுதிப்படுத்தப்பட்டது!`,
      titleEn: `${slip.monthNameEn} Fee Payment Confirmed!`,
      messageTa: `உங்களது ${slip.monthNameTa} மாதத்திற்கான ரூ. ${slip.amount.toLocaleString()} கட்டணம் (Ref: ${slip.referenceNo}) உறுதிப்படுத்தப்பட்டு ஏற்றுக்கொள்ளப்பட்டது.`,
      messageEn: `Your ${slip.monthNameEn} payment of Rs. ${slip.amount.toLocaleString()} (Ref: ${slip.referenceNo}) has been verified and confirmed.`,
      createdAt: nowStamp,
      read: false,
    };

    const teacherAlertNotif: InstituteNotification = {
      id: `notif-pay-tch-${Date.now() + 1}`,
      targetRole: 'teacher',
      type: 'payment_teacher_alert',
      titleTa: `பணம் செலுத்தப்பட்டது: ${slip.studentName} (${slip.grade})`,
      titleEn: `Payment Received: ${slip.studentName} (${slip.grade})`,
      messageTa: `${slip.studentName} (${slip.grade} - ${
        slip.medium === 'Tamil' ? 'தமிழ்' : 'English'
      }) ${slip.monthNameTa} மாதத்திற்கான ரூ. ${slip.amount.toLocaleString()} கட்டணத்தை (Ref: ${slip.referenceNo}) செலுத்தியுள்ளார்.`,
      messageEn: `${slip.studentName} paid Rs. ${slip.amount.toLocaleString()} for ${slip.monthNameEn} (Ref: ${slip.referenceNo}).`,
      createdAt: nowStamp,
      read: false,
    };

    setNotifications((prev) => [studentConfirmNotif, teacherAlertNotif, ...prev]);
  };

  const handleRecordOfflineCashPayment = (
    student: StudentAccount,
    monthIndex: number
  ) => {
    const mDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
    const feeAmount = getStudentMonthlyFee(student);
    const refNo = `VI-OFF-${String(monthIndex + 1).padStart(2, '0')}${Math.floor(
      1000 + Math.random() * 8999
    )}`;
    const cashSlip: MonthlyPaymentSlip = {
      id: `pay-off-${student.id}-${monthIndex}-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      grade: student.grade,
      medium: student.medium,
      whatsapp: student.whatsapp,
      monthIndex,
      monthNameEn: mDef.nameEn,
      monthNameTa: mDef.nameTa,
      year: 2026,
      amount: feeAmount,
      referenceNo: refNo,
      slipDataUrl: '',
      status: 'verified',
      aiDetectedMonth: mDef.nameEn,
      aiConfidence: 100,
      aiMessageTa: `${mDef.nameTa} மாதத்திற்கான நேரடி வகுப்புக் கட்டணம் ரூ. ${feeAmount.toLocaleString()} நேரில் செலுத்தப்பட்டு ரசீது (${refNo}) உறுதிப்படுத்தப்பட்டது.`,
      aiMessageEn: `${mDef.nameEn} Offline class fee of Rs. ${feeAmount.toLocaleString()} paid in person (${refNo}).`,
      verifiedAt: new Date().toISOString(),
      classMode: getStudentClassMode(student),
      paymentMethod: 'offline_cash',
    };
    handlePaymentVerified(cashSlip);
  };

  const handleSubmitAssignment = (materialId: string, answerText: string) => {
    if (session.role !== 'student') return;
    const currentStudent = students.find((s) => s.id === session.studentId);
    if (!currentStudent) return;

    const newSub: AssignmentSubmission = {
      id: `sub-${Date.now()}`,
      materialId,
      studentId: currentStudent.id,
      studentName: currentStudent.fullName,
      grade: currentStudent.grade,
      medium: currentStudent.medium,
      answerText,
      submittedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      classMode: getStudentClassMode(currentStudent),
    };
    setSubmissions((prev) => [newSub, ...prev]);
  };

  const handleAddMaterial = (item: ClassMaterialItem) => {
    setMaterials((prev) => [item, ...prev]);
  };

  const handleDeleteMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateZoomSchedule = (updated: ZoomScheduleItem) => {
    setZoomSchedules((prev) =>
      prev.map((z) => (z.id === updated.id ? updated : z))
    );
  };

  const handleAddOfflineTimetable = (item: OfflineTimetableItem) => {
    setOfflineTimetable((prev) => [item, ...prev]);
  };

  const handleUpdateOfflineTimetable = (updated: OfflineTimetableItem) => {
    setOfflineTimetable((prev) =>
      prev.map((t) => (t.id === updated.id ? updated : t))
    );
  };

  const handleDeleteOfflineTimetable = (id: string) => {
    setOfflineTimetable((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSendPaymentReminderToStudent = (
    student: StudentAccount,
    monthIndex: number
  ) => {
    const mDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
    const feeAmount = getStudentMonthlyFee(student);
    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const modeLabelTa =
      getStudentClassMode(student) === 'offline' ? 'நேரடி வகுப்பு (Offline)' : 'ஆன்லைன் வகுப்பு (Online)';
    const reminderNotif: InstituteNotification = {
      id: `notif-rem-${student.id}-${Date.now()}`,
      targetRole: 'student',
      targetStudentId: student.id,
      type: 'payment_due_30th',
      titleTa: `முக்கிய கட்டண நினைவூட்டல்: ${mDef.nameTa} மாத கட்டணம் (${modeLabelTa})`,
      titleEn: `Payment Due Reminder: ${mDef.nameEn} Tuition Fee`,
      messageTa: `${student.fullName} (${student.grade} · ${modeLabelTa}), ${mDef.nameTa} மாதத்திற்கான வகுப்புக் கட்டணம் ரூ. ${feeAmount.toLocaleString()} இனை 30 ஆம் திகதிக்குள் செலுத்தவும்.`,
      messageEn: `Please complete your ${mDef.nameEn} tuition payment of Rs. ${feeAmount.toLocaleString()} by the 30th.`,
      createdAt: nowStamp,
      read: false,
      classMode: getStudentClassMode(student),
    };
    setNotifications((prev) => [reminderNotif, ...prev]);
  };

  const handleSendBulk30thReminders = (
    monthIndex: number,
    mode: ClassMode | 'ALL' = 'ALL'
  ) => {
    const mDef = MONTHS_LIST[monthIndex] || MONTHS_LIST[9];
    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');

    const unpaidStudents = students.filter((st) => {
      if (mode !== 'ALL' && getStudentClassMode(st) !== mode) return false;
      return !payments.some(
        (p) =>
          p.studentId === st.id &&
          p.monthIndex === monthIndex &&
          p.status === 'verified'
      );
    });

    const bulkNotifs: InstituteNotification[] = unpaidStudents.map((st, idx) => {
      const feeAmount = getStudentMonthlyFee(st);
      return {
        id: `notif-bulk-${st.id}-${Date.now() + idx}`,
        targetRole: 'student',
        targetStudentId: st.id,
        type: 'payment_due_30th',
        titleTa: `30 ஆம் திகதி கட்டண நினைவூட்டல் — ${mDef.nameTa} (${mDef.nameEn})`,
        titleEn: `30th Deadline Payment Alert — ${mDef.nameEn}`,
        messageTa: `${st.fullName} (${st.grade}), ஒவ்வொரு மாதமும் 30 ஆம் திகதிக்குள் கட்டணம் செலுத்தப்பட வேண்டும். ${mDef.nameTa} மாத கட்டணம் ரூ. ${feeAmount.toLocaleString()} இனை உடனடியாகச் செலுத்தவும்.`,
        messageEn: `Monthly fee of Rs. ${feeAmount.toLocaleString()} for ${mDef.nameEn} is due by the 30th. Please settle your tuition fee.`,
        createdAt: nowStamp,
        read: false,
        classMode: getStudentClassMode(st),
      };
    });

    setNotifications((prev) => [...bulkNotifs, ...prev]);
  };

  const handleSendMessageToTeacher = (lessonTopic: string, messageText: string) => {
    if (session.role !== 'student') return;
    const currentStudent = students.find((s) => s.id === session.studentId);
    if (!currentStudent) return;

    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const newMsg: StudentTeacherMessage = {
      id: `msg-${Date.now()}`,
      studentId: currentStudent.id,
      studentName: currentStudent.fullName,
      grade: currentStudent.grade,
      medium: currentStudent.medium,
      whatsapp: currentStudent.whatsapp,
      lessonTopic,
      messageText,
      createdAt: nowStamp,
      readByTeacher: false,
      classMode: getStudentClassMode(currentStudent),
    };

    setMessages((prev) => [newMsg, ...prev]);

    const teacherMsgNotif: InstituteNotification = {
      id: `notif-msg-${Date.now()}`,
      targetRole: 'teacher',
      type: 'student_message',
      titleTa: `மாணவர் பாட மெசேஜ்: ${currentStudent.fullName} (${currentStudent.grade})`,
      titleEn: `Student Lesson Message: ${currentStudent.fullName} (${currentStudent.grade})`,
      messageTa: `${currentStudent.fullName} (${currentStudent.grade} - ${
        currentStudent.medium === 'Tamil' ? 'தமிழ்' : 'English'
      }) "${lessonTopic}" தொடர்பாக மெசேஜ் அனுப்பியுள்ளார்: "${messageText}"`,
      messageEn: `${currentStudent.fullName} sent a message regarding "${lessonTopic}": "${messageText}"`,
      createdAt: nowStamp,
      read: false,
    };
    setNotifications((prev) => [teacherMsgNotif, ...prev]);
  };

  const handleReplyToStudentMessage = (messageId: string, replyText: string) => {
    const nowStamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const targetMsg = messages.find((m) => m.id === messageId);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? {
              ...m,
              teacherReply: replyText,
              repliedAt: nowStamp,
              readByTeacher: true,
            }
          : m
      )
    );

    if (targetMsg) {
      const replyNotif: InstituteNotification = {
        id: `notif-reply-${Date.now()}`,
        targetRole: 'student',
        targetStudentId: targetMsg.studentId,
        type: 'teacher_reply',
        titleTa: `ஆசிரியரின் பதில்: ${targetMsg.lessonTopic}`,
        titleEn: `Teacher Reply: ${targetMsg.lessonTopic}`,
        messageTa: `உங்களது "${targetMsg.lessonTopic}" தொடர்பான மெசேஜுக்கு ஆசிரியர் பதில் அளித்துள்ளார்: "${replyText}"`,
        messageEn: `Your teacher replied to your message on "${targetMsg.lessonTopic}": "${replyText}"`,
        createdAt: nowStamp,
        read: false,
      };
      setNotifications((prev) => [replyNotif, ...prev]);
    }
  };

  const activeStudent =
    session.role === 'student'
      ? students.find((s) => s.id === session.studentId) || students[0]
      : null;

  return (
    <>
      <OfflineIndicator />
      {session.role === 'student' && activeStudent ? (
        <StudentDashboard
          student={activeStudent}
          materials={materials}
          zoomSchedules={zoomSchedules}
          offlineTimetable={offlineTimetable}
          subjectAssignments={subjectAssignments}
          attendanceRecords={attendanceRecords}
          payments={payments}
          notifications={notifications}
          submissions={submissions}
          messages={messages}
          examMarks={examMarks}
          onPaymentVerified={handlePaymentVerified}
          onSubmitAssignment={handleSubmitAssignment}
          onSendMessageToTeacher={handleSendMessageToTeacher}
          onSwitchToTeacherDemo={() =>
            setSession({
              role: 'teacher',
              preferredMode: getStudentClassMode(activeStudent),
            })
          }
          onLogout={handleLogout}
        />
      ) : session.role === 'teacher' ? (
        <TeacherDashboard
          students={students}
          registeredTeachers={registeredTeachers}
          subjectAssignments={subjectAssignments}
          materials={materials}
          zoomSchedules={zoomSchedules}
          offlineTimetable={offlineTimetable}
          attendanceRecords={attendanceRecords}
          payments={payments}
          notifications={notifications}
          submissions={submissions}
          messages={messages}
          examMarks={examMarks}
          teacherAccount={teacherAccount}
          initialMode={session.preferredMode || selectedPortalMode}
          onSaveTeacherAccount={setTeacherAccount}
          onRegisterStudentFromTeacher={handleRegisterStudentFromTeacher}
          onRegisterTeacher={handleRegisterTeacher}
          onAssignTeacherToSubject={handleAssignTeacherToSubject}
          onDeleteSubjectAssignment={handleDeleteSubjectAssignment}
          onAddMaterial={handleAddMaterial}
          onDeleteMaterial={handleDeleteMaterial}
          onUpdateZoomSchedule={handleUpdateZoomSchedule}
          onAddOfflineTimetable={handleAddOfflineTimetable}
          onUpdateOfflineTimetable={handleUpdateOfflineTimetable}
          onDeleteOfflineTimetable={handleDeleteOfflineTimetable}
          onToggleOfflineAttendance={handleToggleOfflineAttendance}
          onMarkAllClassAttendance={handleMarkAllClassAttendance}
          onRecordOfflineCashPayment={handleRecordOfflineCashPayment}
          onSendPaymentReminderToStudent={handleSendPaymentReminderToStudent}
          onSendBulk30thReminders={handleSendBulk30thReminders}
          onReplyToStudentMessage={handleReplyToStudentMessage}
          onAddOrUpdateExamMark={handleAddOrUpdateExamMark}
          onDeleteExamMark={handleDeleteExamMark}
          onClearAllDemoAndDuplicates={handleClearAllDemoAndDuplicates}
          onRemoveDuplicatesOnly={handleRemoveDuplicatesOnly}
          onSwitchToStudentDemo={(st) =>
            setSession({ role: 'student', studentId: st.id })
          }
          onLogout={handleLogout}
        />
      ) : (
        <AuthPortal
          students={students}
          teacherAccount={teacherAccount}
          selectedPortalMode={selectedPortalMode}
          onSelectPortalMode={setSelectedPortalMode}
          onRegisterStudent={handleRegisterStudent}
          onLoginStudent={handleLoginStudent}
          onLoginTeacher={handleLoginTeacher}
          onSaveTeacherAccount={setTeacherAccount}
          onResetStudentPassword={handleResetStudentPassword}
          onGoogleLogin={handleGoogleLogin}
          initialResetUsername={initialResetUsername}
        />
      )}
    </>
  );
}

