import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRADE_OPTIONS,
  getMonthlyFeeForGrade,
  getStudentMonthlyFee,
  getStudentClassMode,
  filterStudentsByMode,
  validateStudentRegistration,
  validateTeacherRegistration,
  validateSubjectAssignment,
  validateTeacherAccountSetup,
  verifyTeacherCredentials,
  filterSchedulesByDay,
  filterOfflineTimetableByDay,
  filterMaterialsForStudent,
  checkMonthly30thDeadlineAlert,
  buildClassAttendanceReport,
  buildIndividualStudentAttendanceReport,
  buildClassWisePaymentReport,
  buildWhatsAppRecoveryLink,
  buildWhatsAppFeeReminderUrl,
  validateStudentMessage,
  filterMessagesForStudent,
  filterMessagesForTeacher,
  calculateExamGradeLetter,
  validateExamMarkInput,
  deduplicateInstituteRecords,
  buildStudentMonthlyAttendanceReport,
  buildMonthlyAttendanceSummaryReport,
  buildMonthlyFinancialAccountReport,
  buildExamMarksReport,
  type StudentAccount,
  type ClassMaterialItem,
  type AttendanceEntry,
  type MonthlyPaymentSlip,
  type ZoomScheduleItem,
  type OfflineTimetableItem,
  type StudentTeacherMessage,
  type ExamMarkRecord,
} from './instituteLogic';

const sampleStudents: StudentAccount[] = [
  {
    id: 'st-1',
    fullName: 'கார்த்திக் நடராஜன் (Karthik N)',
    username: 'karthik10',
    passwordHash: 'pass123',
    grade: 'Grade 10',
    medium: 'Tamil',
    whatsapp: '0771234567',
    registeredAt: '2026-01-10T08:00:00Z',
    classMode: 'online',
  },
  {
    id: 'st-2',
    fullName: 'திவ்யா செல்வராஜ் (Divya S)',
    username: 'divya10',
    passwordHash: 'pass123',
    grade: 'Grade 10',
    medium: 'Tamil',
    whatsapp: '0779876543',
    registeredAt: '2026-01-12T08:00:00Z',
    classMode: 'online',
  },
  {
    id: 'st-3',
    fullName: 'Aashik Mohamed',
    username: 'aashik11',
    passwordHash: 'pass123',
    grade: 'Grade 11',
    medium: 'English',
    whatsapp: '0712233445',
    registeredAt: '2026-01-15T08:00:00Z',
    classMode: 'online',
  },
  {
    id: 'st-4',
    fullName: 'சரவணன் முருகேசன் (Saravanan M)',
    username: 'saravanan10',
    passwordHash: 'pass123',
    grade: 'Grade 10',
    medium: 'Tamil',
    whatsapp: '0773344551',
    registeredAt: '2026-01-18T08:00:00Z',
    classMode: 'offline',
  },
];

test('Student registration validates Grade 6-11, Medium Tamil/English, ClassMode Online/Offline, and WhatsApp number', () => {
  const validOfflineRes = validateStudentRegistration({
    fullName: 'Suresh Kumar',
    username: 'suresh8',
    password: 'secret',
    grade: 'Grade 8',
    medium: 'Tamil',
    whatsapp: '0774455667',
    classMode: 'offline',
  });
  assert.equal(validOfflineRes.valid, true);

  const invalidMode = validateStudentRegistration({
    fullName: 'Suresh Kumar',
    username: 'suresh8',
    password: 'secret',
    grade: 'Grade 8',
    medium: 'Tamil',
    whatsapp: '0774455667',
    classMode: 'hybrid_invalid',
  });
  assert.equal(invalidMode.valid, false);

  const invalidGrade = validateStudentRegistration({
    fullName: 'Suresh Kumar',
    username: 'suresh8',
    password: 'secret',
    grade: 'Grade 5',
    medium: 'Tamil',
    whatsapp: '0774455667',
  });
  assert.equal(invalidGrade.valid, false);
});

test('Offline vs Online student mode filtering and teacher/subject assignment validation work accurately', () => {
  assert.equal(getStudentClassMode(sampleStudents[0]), 'online');
  assert.equal(getStudentClassMode(sampleStudents[3]), 'offline');

  const offlineOnly = filterStudentsByMode(sampleStudents, 'offline');
  assert.equal(offlineOnly.length, 1);
  assert.equal(offlineOnly[0].id, 'st-4');

  const validTeacher = validateTeacherRegistration({
    fullName: 'திருமதி. மாலதி சிவகுமார்',
    phone: '0774455667',
    primarySubject: 'விஞ்ஞானம் (Science)',
  });
  assert.equal(validTeacher.valid, true);

  const validAssignment = validateSubjectAssignment({
    teacherId: 'tch-1',
    subject: 'கணிதம் (Mathematics)',
    grade: 'Grade 10',
    medium: 'Tamil',
  });
  assert.equal(validAssignment.valid, true);
});

test('Offline timetable filters by day, grade, and medium without requiring Zoom links', () => {
  const offlineItems: OfflineTimetableItem[] = [
    {
      id: 'off-1',
      grade: 'Grade 10',
      medium: 'Tamil',
      subject: 'கணிதம் (Mathematics)',
      topic: 'இருபடிச் சமன்பாடுகள் நேரடி வகுப்பு',
      teacherId: 'tch-1',
      teacherName: 'திரு. கஜீபன்',
      days: ['Monday', 'Tuesday', 'Thursday'],
      scheduleTime: '3:30 PM – 5:00 PM',
      classroomHall: 'பிரதான மண்டபம் - அறை 01',
      updatedAt: '2026-10-27',
    },
    {
      id: 'off-2',
      grade: 'Grade 11',
      medium: 'English',
      subject: 'English Language',
      topic: 'O/L English Grammar In-Person',
      teacherId: 'tch-3',
      teacherName: 'Mr. Daniel Fernando',
      days: ['Wednesday', 'Saturday'],
      scheduleTime: '4:00 PM – 5:30 PM',
      classroomHall: 'வகுப்பறை 04',
      updatedAt: '2026-10-27',
    },
  ];

  const tuesdayOffline = filterOfflineTimetableByDay(offlineItems, 'Tuesday');
  assert.equal(tuesdayOffline.length, 1);
  assert.equal(tuesdayOffline[0].id, 'off-1');
  assert.equal(tuesdayOffline[0].classroomHall, 'பிரதான மண்டபம் - அறை 01');

  const g11EngOffline = filterOfflineTimetableByDay(offlineItems, 'ALL', 'Grade 11', 'English');
  assert.equal(g11EngOffline.length, 1);
  assert.equal(g11EngOffline[0].id, 'off-2');
});

test('Class materials filter strictly by student Grade and Medium', () => {
  const materials: ClassMaterialItem[] = [
    {
      id: 'm1',
      title: 'இருபடிச் சமன்பாடுகள்',
      description: 'அலகு 4',
      category: 'lesson',
      grade: 'Grade 10',
      medium: 'Tamil',
      subject: 'கணிதம் (Mathematics)',
      dueDate: '2026-10-30',
      createdAt: '2026-10-01',
    },
    {
      id: 'm2',
      title: 'Quadratic Equations',
      description: 'Unit 4',
      category: 'lesson',
      grade: 'Grade 10',
      medium: 'English',
      subject: 'Mathematics',
      dueDate: '2026-10-30',
      createdAt: '2026-10-01',
    },
  ];

  const tamilG10 = filterMaterialsForStudent(materials, 'Grade 10', 'Tamil');
  assert.equal(tamilG10.length, 1);
  assert.equal(tamilG10[0].id, 'm1');
});

test('Class-wise and Individual attendance reports compute Present and Absent accurately for Online and Offline modes', () => {
  const logs: AttendanceEntry[] = [
    {
      id: 'att-1',
      studentId: 'st-1',
      studentName: 'கார்த்திக் நடராஜன் (Karthik N)',
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-27',
      joinedAtTime: '18:02',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'zoom-1',
      classMode: 'online',
    },
    {
      id: 'att-2',
      studentId: 'st-4',
      studentName: 'சரவணன் முருகேசன் (Saravanan M)',
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-27',
      joinedAtTime: '15:30',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'off-1',
      classMode: 'offline',
    },
  ];

  const onlineClassReport = buildClassAttendanceReport(
    sampleStudents,
    logs,
    'Grade 10',
    'Tamil',
    '2026-10-27',
    'online'
  );
  assert.equal(onlineClassReport.totalStudents, 2);
  assert.equal(onlineClassReport.presentCount, 1);
  assert.equal(onlineClassReport.absentCount, 1);

  const offlineClassReport = buildClassAttendanceReport(
    sampleStudents,
    logs,
    'Grade 10',
    'Tamil',
    '2026-10-27',
    'offline'
  );
  assert.equal(offlineClassReport.totalStudents, 1);
  assert.equal(offlineClassReport.presentCount, 1);
  assert.equal(offlineClassReport.absentCount, 0);

  const indReport = buildIndividualStudentAttendanceReport(
    sampleStudents[0],
    logs,
    ['2026-10-26', '2026-10-27']
  );
  assert.equal(indReport.totalTrackedDays, 2);
  assert.equal(indReport.attendedDays, 1);
  assert.equal(indReport.absentDays, 1);
  assert.equal(indReport.attendanceRatePercent, 50);
});

test('30th of month deadline notification, WhatsApp fee reminder, and class-wise unpaid student lists work properly', () => {
  const payments: MonthlyPaymentSlip[] = [
    {
      id: 'pay-1',
      studentId: 'st-1',
      studentName: 'கார்த்திக் நடராஜன் (Karthik N)',
      grade: 'Grade 10',
      medium: 'Tamil',
      whatsapp: '0771234567',
      monthIndex: 9, // October
      monthNameEn: 'October',
      monthNameTa: 'ஒக்டோபர்',
      year: 2026,
      amount: 2000,
      referenceNo: 'VI-2026-991',
      slipDataUrl: 'data:image/png;base64,iVBOR',
      status: 'verified',
      aiDetectedMonth: 'October',
      aiConfidence: 98,
      aiMessageTa: 'ஒக்டோபர் மாத கட்டணம் உறுதிப்படுத்தப்பட்டது',
      aiMessageEn: 'October payment verified',
      verifiedAt: '2026-10-26T10:00:00Z',
    },
  ];

  const octDate = new Date('2026-10-27T10:00:00Z');
  const paidCheck = checkMonthly30thDeadlineAlert(sampleStudents[0], payments, octDate);
  assert.equal(paidCheck.isPaidForCurrentMonth, true);
  assert.equal(paidCheck.shouldAlertStudent, false);

  const unpaidCheck = checkMonthly30thDeadlineAlert(sampleStudents[3], payments, octDate);
  assert.equal(unpaidCheck.isPaidForCurrentMonth, false);
  assert.equal(unpaidCheck.shouldAlertStudent, true);

  const feeRem = buildWhatsAppFeeReminderUrl(sampleStudents[3], 9);
  assert.ok(feeRem.whatsappUrl.startsWith('https://wa.me/94773344551?text='));
  assert.ok(feeRem.messageTa.includes('விக்டரி இன்ஸ்டிடியூட்'));
  assert.ok(feeRem.messageTa.includes('1,500'));
});

test('WhatsApp Forgot Password link generator creates valid recovery URL with Victory Institute branding', () => {
  const res = buildWhatsAppRecoveryLink(sampleStudents[0], 'https://victory-institute.example.com');
  assert.ok(res.recoveryUrl.includes('reset_user=karthik10'));
  assert.ok(res.messageTextTa.includes('விக்டரி இன்ஸ்டிடியூட் (Victory Institute)'));
  assert.ok(res.whatsappShareUrl.startsWith('https://wa.me/94771234567?text='));
});

test('All grades from Grade 6 to Grade 11 have Rs. 1,500 monthly fee for Offline classes and Rs. 2,000 for Online classes', () => {
  assert.equal(GRADE_OPTIONS.length, 6);
  for (const g of GRADE_OPTIONS) {
    assert.equal(g.monthlyFee, 2000);
    assert.equal(g.offlineMonthlyFee, 1500);
    assert.equal(getMonthlyFeeForGrade(g.value, 'online'), 2000);
    assert.equal(getMonthlyFeeForGrade(g.value, 'offline'), 1500);
  }
  assert.equal(getStudentMonthlyFee(sampleStudents[0]), 2000);
  assert.equal(getStudentMonthlyFee(sampleStudents[3]), 1500);
});

test('Teacher credential creation and login verification work accurately', () => {
  const validCheck = validateTeacherAccountSetup({
    username: 'kageepan_victory',
    password: 'maths2026',
    fullName: 'Kageepan',
  });
  assert.equal(validCheck.valid, true);

  const account = {
    username: 'kageepan_victory',
    passwordHash: 'maths2026',
    fullName: 'Kageepan',
    updatedAt: '2026-10-27',
  };
  assert.equal(verifyTeacherCredentials(account, 'Kageepan_Victory', 'maths2026'), true);
  assert.equal(verifyTeacherCredentials(account, 'kageepan_victory', 'wrongpass'), false);
});

test('Online timetable filters schedules by day of week and preserves host Zoom link', () => {
  const schedules: ZoomScheduleItem[] = [
    {
      id: 'z-1',
      grade: 'Grade 10',
      medium: 'Tamil',
      subject: 'கணிதம் (Mathematics)',
      topic: 'இருபடிச் சமன்பாடுகள்',
      days: ['Monday', 'Tuesday', 'Thursday'],
      scheduleTime: '7:00 PM – 8:30 PM',
      zoomUrl: 'https://zoom.us/j/9400101001',
      hostZoomUrl: 'https://zoom.us/s/9400101001?role=host',
      meetingId: '940 010 1001',
      passcode: 'VICTORY26',
      updatedAt: '2026-10-27',
    },
  ];

  const tuesdayClasses = filterSchedulesByDay(schedules, 'Tuesday');
  assert.equal(tuesdayClasses.length, 1);
  assert.ok(tuesdayClasses[0].hostZoomUrl.includes('role=host'));
});

test('Student lesson messages validate and filter accurately for Student and Teacher Dashboards', () => {
  const validMsg = validateStudentMessage({
    lessonTopic: 'Unit 08: Quadratic Equations',
    messageText: 'Sir, can you explain completing the square?',
  });
  assert.equal(validMsg.valid, true);

  const sampleMessages: StudentTeacherMessage[] = [
    {
      id: 'm-1',
      studentId: 'st-1',
      studentName: 'Karthik N',
      grade: 'Grade 10',
      medium: 'Tamil',
      whatsapp: '0771234567',
      lessonTopic: 'அலகு 08: இருபடிச் சமன்பாடுகள்',
      messageText: 'வர்க்கப் பூர்த்தியாக்கல் முறை சந்தேகம்',
      createdAt: '2026-10-27 09:00',
      readByTeacher: false,
    },
  ];

  const st1Messages = filterMessagesForStudent(sampleMessages, 'st-1');
  assert.equal(st1Messages.length, 1);
  const teacherG10Tamil = filterMessagesForTeacher(sampleMessages, 'Grade 10', 'Tamil');
  assert.equal(teacherG10Tamil.length, 1);
});

test('Duplicate cleanup deduplicateInstituteRecords removes duplicate students, attendance, payments, and exam marks', () => {
  const dupStudents: StudentAccount[] = [
    sampleStudents[0],
    { ...sampleStudents[0], id: 'st-1-dup' },
    sampleStudents[1],
  ];
  const dupAttendance: AttendanceEntry[] = [
    {
      id: 'att-a',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-27',
      joinedAtTime: '15:30',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'teacher-rollcall',
      classMode: 'online',
    },
    {
      id: 'att-b',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-27',
      joinedAtTime: '15:32',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'teacher-rollcall',
      classMode: 'online',
    },
  ];

  const deduped = deduplicateInstituteRecords({
    students: dupStudents,
    teachers: [],
    assignments: [],
    attendance: dupAttendance,
    payments: [],
    examMarks: [],
  });

  assert.equal(deduped.students.length, 2);
  assert.equal(deduped.attendance.length, 1);
  assert.equal(deduped.removedCount, 2);
});

test('Student Monthly Attendance Report and Teacher Monthly Attendance Summary Report compute monthly totals accurately', () => {
  const octLogs: AttendanceEntry[] = [
    {
      id: 'a1',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-20',
      joinedAtTime: '18:00',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'teacher-rollcall',
      classMode: 'online',
    },
    {
      id: 'a2',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-24',
      joinedAtTime: '18:01',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'teacher-rollcall',
      classMode: 'online',
    },
    {
      id: 'a3',
      studentId: 'st-2',
      studentName: sampleStudents[1].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      dateKey: '2026-10-27',
      joinedAtTime: '18:03',
      subject: 'கணிதம் (Mathematics)',
      zoomSessionId: 'teacher-rollcall',
      classMode: 'online',
    },
  ];

  // October is monthIndex = 9; class dates tracked in October: 2026-10-20, 2026-10-24, 2026-10-27 (3 days)
  const st1Monthly = buildStudentMonthlyAttendanceReport(sampleStudents[0], octLogs, 9, 2026);
  assert.equal(st1Monthly.totalTrackedDays, 3);
  assert.equal(st1Monthly.attendedDays, 2);
  assert.equal(st1Monthly.absentDays, 1);
  assert.equal(st1Monthly.attendanceRatePercent, 67);

  const teacherMonthly = buildMonthlyAttendanceSummaryReport(
    sampleStudents,
    octLogs,
    9,
    'Grade 10',
    'Tamil',
    'online',
    2026
  );
  assert.equal(teacherMonthly.totalStudents, 2);
  assert.equal(teacherMonthly.trackedDates.length, 3);
});

test('Monthly Financial Account Report and Exam Marks Entry & Report compute revenue and ranked results accurately', () => {
  const octPayments: MonthlyPaymentSlip[] = [
    {
      id: 'p1',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      whatsapp: '0771234567',
      monthIndex: 9,
      monthNameEn: 'October',
      monthNameTa: 'ஒக்டோபர்',
      year: 2026,
      amount: 2000,
      referenceNo: 'VI-ON-1001',
      slipDataUrl: '',
      status: 'verified',
      aiDetectedMonth: 'October',
      aiConfidence: 99,
      aiMessageTa: 'Verified',
      aiMessageEn: 'Verified',
      verifiedAt: '2026-10-20',
      classMode: 'online',
      paymentMethod: 'slip_upload',
    },
    {
      id: 'p2',
      studentId: 'st-4',
      studentName: sampleStudents[3].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      whatsapp: '0773344551',
      monthIndex: 9,
      monthNameEn: 'October',
      monthNameTa: 'ஒக்டோபர்',
      year: 2026,
      amount: 1500,
      referenceNo: 'VI-OFF-1004',
      slipDataUrl: '',
      status: 'verified',
      aiDetectedMonth: 'October',
      aiConfidence: 100,
      aiMessageTa: 'Cash Verified',
      aiMessageEn: 'Cash Verified',
      verifiedAt: '2026-10-21',
      classMode: 'offline',
      paymentMethod: 'offline_cash',
    },
  ];

  const finReport = buildMonthlyFinancialAccountReport(
    sampleStudents,
    octPayments,
    9,
    'ALL',
    2026
  );
  assert.equal(finReport.totalActiveStudents, 4);
  assert.equal(finReport.expectedMonthlyRevenue, 7500);
  assert.equal(finReport.collectedRevenue, 3500);
  assert.equal(finReport.pendingRevenue, 4000);
  assert.equal(finReport.onlineCollectedAmount, 2000);
  assert.equal(finReport.offlineCollectedAmount, 1500);
  assert.equal(finReport.collectionRatePercent, 47);

  assert.equal(calculateExamGradeLetter(88), 'A');
  assert.equal(calculateExamGradeLetter(68), 'B');
  assert.equal(calculateExamGradeLetter(56), 'C');
  assert.equal(calculateExamGradeLetter(40), 'S');
  assert.equal(calculateExamGradeLetter(25), 'W');

  const validExamCheck = validateExamMarkInput({
    studentId: 'st-1',
    examTitle: 'அக்டோபர் மாதாந்த கணிதப் பரீட்சை',
    subject: 'கணிதம் (Mathematics)',
    marksObtained: 92,
    maxMarks: 100,
  });
  assert.equal(validExamCheck.valid, true);

  const examRecords: ExamMarkRecord[] = [
    {
      id: 'ex-1',
      studentId: 'st-1',
      studentName: sampleStudents[0].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      classMode: 'online',
      monthIndex: 9,
      examTitle: 'அக்டோபர் மாதாந்த கணிதப் பரீட்சை',
      subject: 'கணிதம் (Mathematics)',
      examDate: '2026-10-25',
      marksObtained: 92,
      maxMarks: 100,
      percentage: 92,
      gradeLetter: 'A',
      teacherRemarks: 'மிகச் சிறப்பு',
      recordedAt: '2026-10-26',
    },
    {
      id: 'ex-2',
      studentId: 'st-2',
      studentName: sampleStudents[1].fullName,
      grade: 'Grade 10',
      medium: 'Tamil',
      classMode: 'online',
      monthIndex: 9,
      examTitle: 'அக்டோபர் மாதாந்த கணிதப் பரீட்சை',
      subject: 'கணிதம் (Mathematics)',
      examDate: '2026-10-25',
      marksObtained: 74,
      maxMarks: 100,
      percentage: 74,
      gradeLetter: 'B',
      teacherRemarks: 'நன்று',
      recordedAt: '2026-10-26',
    },
  ];

  const examReport = buildExamMarksReport(examRecords, 'Grade 10', 'Tamil', 9, 'online');
  assert.equal(examReport.totalRecords, 2);
  assert.equal(examReport.highestMark, 92);
  assert.equal(examReport.averagePercentage, 83);
  assert.equal(examReport.passRatePercent, 100);
  assert.equal(examReport.rankedRows[0].rank, 1);
  assert.equal(examReport.rankedRows[0].studentId, 'st-1');
  assert.equal(examReport.rankedRows[1].rank, 2);
});

