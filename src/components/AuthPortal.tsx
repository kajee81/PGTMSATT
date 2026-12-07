import React, { useState } from 'react';
import {
  GRADE_OPTIONS,
  getStudentClassMode,
  validateStudentRegistration,
  validateTeacherAccountSetup,
  verifyTeacherCredentials,
  buildWhatsAppRecoveryLink,
  type GradeLevel,
  type MediumType,
  type ClassMode,
  type StudentAccount,
  type TeacherAccount,
} from '../utils/instituteLogic';
import { PWAInstallButton } from './PWAInstallButton';
import {
  GraduationCap,
  KeyRound,
  LogIn,
  MessageSquare,
  ShieldCheck,
  UserPlus,
  ExternalLink,
  CheckCircle2,
  Building2,
  Monitor,
  UserCheck,
} from 'lucide-react';

interface AuthPortalProps {
  students: StudentAccount[];
  teacherAccount: TeacherAccount;
  selectedPortalMode: ClassMode;
  onSelectPortalMode: (mode: ClassMode) => void;
  onRegisterStudent: (student: StudentAccount) => void;
  onLoginStudent: (student: StudentAccount) => void;
  onLoginTeacher: (preferredMode?: ClassMode) => void;
  onSaveTeacherAccount: (account: TeacherAccount) => void;
  onResetStudentPassword: (studentId: string, newPassword: string) => void;
  onGoogleLogin: () => Promise<void>;
  initialResetUsername?: string | null;
}

type AuthTab = 'student_login' | 'register' | 'forgot_password' | 'teacher_login';

export const AuthPortal: React.FC<AuthPortalProps> = ({
  students,
  teacherAccount,
  selectedPortalMode,
  onSelectPortalMode,
  onRegisterStudent,
  onLoginStudent,
  onLoginTeacher,
  onSaveTeacherAccount,
  onResetStudentPassword,
  onGoogleLogin,
  initialResetUsername,
}) => {
  const [activeTab, setActiveTab] = useState<AuthTab>(
    initialResetUsername ? 'forgot_password' : 'student_login'
  );

  // Registration state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regGrade, setRegGrade] = useState<GradeLevel>('Grade 10');
  const [regMedium, setRegMedium] = useState<MediumType>('Tamil');
  const [regClassMode, setRegClassMode] = useState<ClassMode>(selectedPortalMode);
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regError, setRegError] = useState<string | null>(null);

  // Student Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Forgot Password / WhatsApp recovery state
  const [recoveryInput, setRecoveryInput] = useState(initialResetUsername || '');
  const [recoveryStudent, setRecoveryStudent] = useState<StudentAccount | null>(() => {
    if (!initialResetUsername) return null;
    return (
      students.find(
        (s) => s.username.toLowerCase() === initialResetUsername.toLowerCase()
      ) || null
    );
  });
  const [recoveryLinkData, setRecoveryLinkData] = useState<{
    resetToken: string;
    recoveryUrl: string;
    whatsappShareUrl: string;
    messageTextTa: string;
    messageTextEn: string;
  } | null>(null);
  const [isResetModeUnlocked, setIsResetModeUnlocked] = useState(
    Boolean(initialResetUsername)
  );
  const [newResetPassword, setNewResetPassword] = useState('');
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoverySuccess, setRecoverySuccess] = useState<string | null>(null);

  // Teacher Login & Create Credentials state
  const [teacherMode, setTeacherMode] = useState<'login' | 'create_credentials'>('login');
  const [teacherUsername, setTeacherUsername] = useState(teacherAccount.username);
  const [teacherPassword, setTeacherPassword] = useState('');
  const [newTeacherName, setNewTeacherName] = useState(teacherAccount.fullName);
  const [newTeacherUsername, setNewTeacherUsername] = useState('');
  const [newTeacherPassword, setNewTeacherPassword] = useState('');
  const [teacherError, setTeacherError] = useState<string | null>(null);
  const [teacherSuccess, setTeacherSuccess] = useState<string | null>(null);

  const handlePortalModeSwitch = (mode: ClassMode) => {
    onSelectPortalMode(mode);
    setRegClassMode(mode);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);

    const validation = validateStudentRegistration({
      fullName: regName,
      username: regUsername,
      password: regPassword,
      grade: regGrade,
      medium: regMedium,
      whatsapp: regWhatsapp,
      classMode: regClassMode,
    });

    if (!validation.valid) {
      setRegError(validation.errorEn || 'Please check your registration details.');
      return;
    }

    const exists = students.some(
      (s) => s.username.toLowerCase() === regUsername.trim().toLowerCase()
    );
    if (exists) {
      setRegError('This username is already taken. Please choose another username.');
      return;
    }

    const newStudent: StudentAccount = {
      id: `st-${Date.now()}`,
      fullName: regName.trim(),
      username: regUsername.trim(),
      passwordHash: regPassword,
      grade: regGrade,
      medium: regMedium,
      whatsapp: regWhatsapp.trim(),
      registeredAt: new Date().toISOString(),
      classMode: regClassMode,
    };

    onRegisterStudent(newStudent);
  };

  const handleStudentLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const trimmed = loginIdentifier.trim().toLowerCase();
    const cleanedPhone = loginIdentifier.replace(/[^0-9]/g, '');

    const matched = students.find(
      (s) =>
        s.username.toLowerCase() === trimmed ||
        s.fullName.toLowerCase() === trimmed ||
        (cleanedPhone.length >= 8 && s.whatsapp.replace(/[^0-9]/g, '') === cleanedPhone)
    );

    if (!matched || matched.passwordHash !== loginPassword) {
      setLoginError(
        'Invalid username or password. If you forgot your password, click "Forgot Password?" below.'
      );
      return;
    }

    onLoginStudent(matched);
  };

  const handleGenerateWhatsAppRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError(null);
    setRecoverySuccess(null);

    const q = recoveryInput.trim().toLowerCase();
    const qDigits = recoveryInput.replace(/[^0-9]/g, '');

    const matched = students.find(
      (s) =>
        s.username.toLowerCase() === q ||
        s.fullName.toLowerCase().includes(q) ||
        (qDigits.length >= 8 && s.whatsapp.replace(/[^0-9]/g, '') === qDigits)
    );

    if (!matched) {
      setRecoveryError(
        'No registered student found with this WhatsApp number or username.'
      );
      return;
    }

    const linkInfo = buildWhatsAppRecoveryLink(matched, window.location.origin);
    setRecoveryStudent(matched);
    setRecoveryLinkData(linkInfo);
    setIsResetModeUnlocked(false);
  };

  const handleCompletePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recoveryStudent) return;
    if (!newResetPassword || newResetPassword.length < 4) {
      setRecoveryError('New password must be at least 4 characters long.');
      return;
    }
    onResetStudentPassword(recoveryStudent.id, newResetPassword);
    setRecoverySuccess('Password updated! Logging you into Victory Institute portal...');
    onLoginStudent({
      ...recoveryStudent,
      passwordHash: newResetPassword,
    });
  };

  const handleTeacherLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherError(null);
    setTeacherSuccess(null);

    if (verifyTeacherCredentials(teacherAccount, teacherUsername, teacherPassword)) {
      onLoginTeacher(selectedPortalMode);
    } else {
      setTeacherError(
        'Invalid Teacher username or password. Use "Create / Set My Username & Password" if you want to set new credentials.'
      );
    }
  };

  const handleCreateTeacherAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherError(null);
    setTeacherSuccess(null);

    const check = validateTeacherAccountSetup({
      username: newTeacherUsername,
      password: newTeacherPassword,
      fullName: newTeacherName,
    });

    if (!check.valid) {
      setTeacherError(check.errorEn || 'Please enter a valid username and password.');
      return;
    }

    const updatedAccount: TeacherAccount = {
      username: newTeacherUsername.trim(),
      passwordHash: newTeacherPassword,
      fullName: newTeacherName.trim() || 'Victory Institute Lecturer',
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onSaveTeacherAccount(updatedAccount);
    setTeacherUsername(updatedAccount.username);
    setTeacherPassword(updatedAccount.passwordHash);
    setTeacherSuccess(
      `Teacher credentials created for "${updatedAccount.username}". Entering Teacher Dashboard...`
    );
    onLoginTeacher(selectedPortalMode);
  };

  const modeFilteredStudents = students.filter(
    (s) => getStudentClassMode(s) === selectedPortalMode
  );

  const onlineDemoStudent: StudentAccount | null =
    students.find((s) => getStudentClassMode(s) === 'online') || students[0] || null;
  const offlineDemoStudent: StudentAccount | null =
    students.find((s) => getStudentClassMode(s) === 'offline') || students[0] || null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar: Victory Institute Branding + Online/Offline Mode Switch + Navigation */}
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-white border-b border-slate-200">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('student_login');
          }}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display"
        >
          <span className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center font-bold text-sm">
            VI
          </span>
          <div>
            <div className="leading-tight">விக்டரி இன்ஸ்டிடியூட் (Victory Institute)</div>
            <div className="text-[11px] font-medium text-slate-500">
              ஆன்லைன் & ஆஃப்லைன் (நேரடி) வகுப்புகள் · தரம் 6 – 11
            </div>
          </div>
        </a>

        {/* Online vs Offline (நேரடி வகுப்புகள்) Mode Selector */}
        <div
          role="group"
          aria-label="Class Mode Selection"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200"
        >
          <button
            type="button"
            onClick={() => handlePortalModeSwitch('online')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              selectedPortalMode === 'online'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>ஆன்லைன் வகுப்புகள் (Online)</span>
          </button>
          <button
            type="button"
            onClick={() => handlePortalModeSwitch('offline')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              selectedPortalMode === 'offline'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>ஆஃப்லைன் / நேரடி வகுப்புகள் (Offline)</span>
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <PWAInstallButton />
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Victory Institute Overview (Online & Offline Modes) */}
          <section className="lg:col-span-5 flex flex-col justify-between bg-slate-900 text-white rounded-xl p-6 sm:p-8 border border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-500/20 border border-blue-400/30 text-xs text-blue-200 font-semibold">
                {selectedPortalMode === 'offline' ? (
                  <>
                    <Building2 className="w-3.5 h-3.5 text-emerald-300" />
                    <span>ஆஃப்லைன் / நேரடி வகுப்புகள் பிரிவு (Offline In-Person Classes)</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-3.5 h-3.5 text-blue-300" />
                    <span>ஆன்லைன் வகுப்புகள் பிரிவு (Online Classes)</span>
                  </>
                )}
              </div>

              <h1
                className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-white font-display leading-snug"
                style={{ textWrap: 'balance' }}
              >
                விக்டரி இன்ஸ்டிடியூட் — Victory Institute
              </h1>
              <p className="mt-2 text-xs font-semibold text-amber-300">
                தரம் 6 முதல் தரம் 11 வரை · தமிழ் மீடியம் & English Medium · ஆன்லைன் மற்றும் ஆஃப்லைன் (நேரடி) வகுப்புகள்
              </p>

              {selectedPortalMode === 'offline' ? (
                <div className="mt-5 pt-5 border-t border-slate-800 space-y-3.5 text-xs text-slate-300">
                  <div>
                    <p className="font-semibold text-emerald-300">
                      01. நேரடி வகுப்பு (Offline) மாணவர் & ஆசிரியர் பதிவு
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      ஆஃப்லைன் நேரடி வகுப்புகளுக்கு மாணவர்கள் பதிவு செய்தல், ஆசிரியர்களைப் பதிவு செய்தல் மற்றும் எந்தெந்த பாடங்களுக்கு எந்த ஆசிரியர் என்பதை அசைன் (Assign) செய்தல்.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-300">
                      02. நேரடி வகுப்பு டைம் டேபிள் (ஜூம் லிங்க் இன்றி)
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      ஆஃப்லைன் நேரடி வகுப்புகளில் ஜூம் லிங்க்குகள் பகிரப்பட மாட்டாது. மாறாக வகுப்பு நாட்கள், நேரம், பாடம், அசைன் செய்யப்பட்ட ஆசிரியர் மற்றும் வகுப்பறை மண்டபம் (Classroom Hall) காட்டப்படும்.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-300">
                      03. மாணவர் வரவு அறிக்கை & கட்டண அறிக்கை + நினைவூட்டல்
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      நேரடி வகுப்பு வரவுப் பதிவு (Attendance Report), நேரடி வகுப்பு மாதாந்த கட்டண விவரங்கள் (ரூ. 1,500), கட்டண அறிக்கைகள் மற்றும் கட்டணம் செலுத்தாத மாணவர்களுக்கு உடனடி நினைவூட்டல் (Reminder).
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-5 pt-5 border-t border-slate-800 space-y-3.5 text-xs text-slate-300">
                  <div>
                    <p className="font-semibold text-blue-300">
                      01. ஆன்லைன் வகுப்பு (Online) மாணவர் பதிவு & கற்றல்
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      தரம் 6 முதல் தரம் 11 வரை தமிழ் மீடியம் மற்றும் இங்கிலீஷ் மீடியம் மாணவர்களுக்கான பாடங்கள், ஒப்படைப்புகள் மற்றும் மாதிரிப் பரீட்சை வினாத்தாள்கள்.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-300">
                      02. நேரடி ஜூம் வகுப்புகள் & தன்னியக்க வரவுப் பதிவு
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      ஆன்லைன் வகுப்புகளுக்கு ஜூம் லிங்க் ஊடாக இணையும் போது மாணவர் வரவு தன்னியக்கமாகப் பதிவு செய்யப்படும்.
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-blue-300">
                      03. மாதாந்த கட்டண ஸ்லிப் (Jan–Dec) & ஆசிரியர் மெசேஜ்
                    </p>
                    <p className="mt-0.5 text-slate-400">
                      மாதாந்த கட்டணம் ரூ. 2,000. 12 மாதப் பெட்டிகளில் கட்டண ஸ்லிப் இணைப்பு மற்றும் ஆசிரியருக்குப் பாடம் தொடர்பான மெசேஜ் அனுப்பும் வசதி.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Demo Selector for Online & Offline */}
            <div className="mt-6 pt-5 border-t border-slate-800 space-y-2.5">
              <p className="text-xs text-slate-400">
                உடனடி நுழைவு (Quick Access Portals):
              </p>
              {offlineDemoStudent || onlineDemoStudent ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {offlineDemoStudent && (
                    <button
                      type="button"
                      onClick={() => onLoginStudent(offlineDemoStudent)}
                      className="px-3.5 py-2.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 text-left transition-colors border border-emerald-700/60 cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-emerald-200 whitespace-nowrap truncate">
                        Offline Student Portal (நேரடி வகுப்பு)
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {offlineDemoStudent.fullName} · No Zoom Links
                      </div>
                    </button>
                  )}
                  {onlineDemoStudent && (
                    <button
                      type="button"
                      onClick={() => onLoginStudent(onlineDemoStudent)}
                      className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-left transition-colors border border-slate-700 cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-blue-200 whitespace-nowrap truncate">
                        Online Student Portal (ஆன்லைன்)
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {onlineDemoStudent.fullName} · Live Zoom
                      </div>
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs text-center border border-slate-700 transition-colors cursor-pointer"
                >
                  + புதிய மாணவர் கணக்கைப் பதிவு செய்க (New Student Registration) →
                </button>
              )}
              <button
                type="button"
                onClick={() => onLoginTeacher(selectedPortalMode)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs text-center transition-colors cursor-pointer"
              >
                ஆசிரியர் & நிர்வாக டேஷ்போர்டு (ஆன்லைன் + ஆஃப்லைன் நேரடி வகுப்புகள்) →
              </button>
            </div>
          </section>

          {/* Right Column: Student Login / Registration / WhatsApp Recovery / Teacher Login */}
          <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Segmented Filter Control */}
              <div
                role="tablist"
                aria-label="Authentication Mode"
                className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg mb-6"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'student_login'}
                  onClick={() => setActiveTab('student_login')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    activeTab === 'student_login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Student Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'register'}
                  onClick={() => setActiveTab('register')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    activeTab === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Student Register
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'forgot_password'}
                  onClick={() => setActiveTab('forgot_password')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    activeTab === 'forgot_password'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Forgot Password
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'teacher_login'}
                  onClick={() => setActiveTab('teacher_login')}
                  className={`px-3 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap truncate cursor-pointer ${
                    activeTab === 'teacher_login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Teacher Login
                </button>
              </div>

              {/* TAB 1: STUDENT LOGIN */}
              {activeTab === 'student_login' && (
                <form onSubmit={handleStudentLoginSubmit} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Student Login — Victory Institute (விக்டரி இன்ஸ்டிடியூட்)
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Log in to your {selectedPortalMode === 'offline' ? 'Offline (நேரடி வகுப்பு)' : 'Online (ஆன்லைன் வகுப்பு)'} student dashboard using your username or WhatsApp number.
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        selectedPortalMode === 'offline'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {selectedPortalMode === 'offline'
                        ? 'ஆஃப்லைன் / நேரடி வகுப்பு (Offline)'
                        : 'ஆன்லைன் வகுப்பு (Online)'}
                    </span>
                  </div>

                  {loginError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                    >
                      {loginError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="login-identifier"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Username or Registered WhatsApp Number
                    </label>
                    <input
                      id="login-identifier"
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder="e.g. saravanan10, aashik10 or 0773344551"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setRecoveryInput(loginIdentifier);
                          setActiveTab('forgot_password');
                        }}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      id="login-password"
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Login to Victory Institute</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('register')}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                    >
                      New student? Register for Online or Offline Class
                    </button>
                  </div>

                  {/* Quick Fill Registered Students for current mode */}
                  {students.length > 0 ? (
                    <div className="mt-6 pt-4 border-t border-slate-200">
                      <p className="text-xs font-semibold text-slate-700 mb-2">
                        {selectedPortalMode === 'offline'
                          ? 'Registered Offline (நேரடி வகுப்பு) Students — Click to Auto-Fill:'
                          : 'Registered Online (ஆன்லைன் வகுப்பு) Students — Click to Auto-Fill:'}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(modeFilteredStudents.length > 0 ? modeFilteredStudents : students)
                          .slice(0, 4)
                          .map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => {
                                setLoginIdentifier(st.username);
                                setLoginPassword(st.passwordHash);
                              }}
                              className="p-2.5 rounded-lg border border-slate-200 hover:border-blue-400 bg-slate-50 text-left text-xs transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-semibold text-slate-900 truncate">
                                  {st.fullName}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                    getStudentClassMode(st) === 'offline'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {getStudentClassMode(st) === 'offline' ? 'Offline' : 'Online'}
                                </span>
                              </div>
                              <div className="text-slate-500 mt-0.5 font-mono">
                                {st.grade} · {st.medium} · User: {st.username}
                              </div>
                            </button>
                          ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 pt-4 border-t border-slate-200">
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2">
                        <span>
                          தற்போது மாணவர்கள் எவரும் பதிவு செய்யப்படவில்லை (Fresh Start). புதிய மாணவர்கள் கணக்கைப் பதிவு செய்யலாம்.
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('register')}
                          className="px-3 py-1.5 rounded-md bg-blue-600 text-white font-bold shrink-0 cursor-pointer"
                        >
                          புதிய மாணவர் பதிவு →
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}

              {/* TAB 2: STUDENT REGISTRATION (ONLINE & OFFLINE SUPPORT) */}
              {activeTab === 'register' && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Student Registration (மாணவர் பதிவு) — விக்டரி இன்ஸ்டிடியூட்
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Register for Online (ரூ. 2,000/மாதம்) or Offline நேரடி வகுப்பு (ரூ. 1,500/மாதம்) classes across Grade 6 to Grade 11 (Tamil & English Medium).
                    </p>
                  </div>

                  {regError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                    >
                      {regError}
                    </div>
                  )}

                  {/* Select Online vs Offline Class Mode */}
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                      வகுப்பு முறை (Select Class Mode: Online / Offline நேரடி வகுப்பு) *
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRegClassMode('online')}
                        aria-pressed={regClassMode === 'online'}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          regClassMode === 'online'
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Monitor className="w-4 h-4" />
                        <span>ஆன்லைன் வகுப்பு (Online Class)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRegClassMode('offline')}
                        aria-pressed={regClassMode === 'offline'}
                        className={`py-2.5 px-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          regClassMode === 'offline'
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                        <span>ஆஃப்லைன் / நேரடி வகுப்பு (Offline)</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-fullname"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Student Full Name (மாணவர் பெயர்) *
                      </label>
                      <input
                        id="reg-fullname"
                        type="text"
                        required
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="e.g. Arun Kumar"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-whatsapp"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        WhatsApp Phone Number *
                      </label>
                      <input
                        id="reg-whatsapp"
                        type="tel"
                        required
                        value={regWhatsapp}
                        onChange={(e) => setRegWhatsapp(e.target.value)}
                        placeholder="0771234567"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 font-mono tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-grade"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Select Class (தரம் 6 – தரம் 11) *
                      </label>
                      <select
                        id="reg-grade"
                        value={regGrade}
                        onChange={(e) => setRegGrade(e.target.value as GradeLevel)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      >
                        {GRADE_OPTIONS.map((g) => (
                          <option key={g.value} value={g.value}>
                            {g.labelTa} — Rs. {regClassMode === 'offline' ? g.offlineMonthlyFee : g.monthlyFee}/month
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Select Medium (தமிழ் / English) *
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRegMedium('Tamil')}
                          aria-pressed={regMedium === 'Tamil'}
                          className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            regMedium === 'Tamil'
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          தமிழ் மீடியம் (Tamil)
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegMedium('English')}
                          aria-pressed={regMedium === 'English'}
                          className={`py-2 px-3 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            regMedium === 'English'
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          English Medium
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-username"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Login Username *
                      </label>
                      <input
                        id="reg-username"
                        type="text"
                        required
                        value={regUsername}
                        onChange={(e) => setRegUsername(e.target.value)}
                        placeholder="e.g. arun10"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Password *
                      </label>
                      <input
                        id="reg-password"
                        type="password"
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="At least 4 characters"
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>
                        {regClassMode === 'offline'
                          ? 'Register for Offline Class (நேரடி வகுப்பு பதிவு)'
                          : 'Register for Online Class (ஆன்லைன் பதிவு)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('student_login')}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 underline cursor-pointer"
                    >
                      Already registered? Login here
                    </button>
                  </div>
                </form>
              )}

              {/* TAB 3: FORGOT PASSWORD VIA WHATSAPP LOGIN LINK */}
              {activeTab === 'forgot_password' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Password Recovery — WhatsApp Login Link
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Forgot your username or password? Enter your registered WhatsApp number to receive a recovery login link and set a new password.
                    </p>
                  </div>

                  {recoveryError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                    >
                      {recoveryError}
                    </div>
                  )}

                  {recoverySuccess && (
                    <div
                      role="status"
                      className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium"
                    >
                      {recoverySuccess}
                    </div>
                  )}

                  <form onSubmit={handleGenerateWhatsAppRecovery} className="space-y-3">
                    <div>
                      <label
                        htmlFor="recovery-whatsapp"
                        className="block text-xs font-semibold text-slate-700 mb-1.5"
                      >
                        Registered WhatsApp Number or Username
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          id="recovery-whatsapp"
                          type="text"
                          required
                          value={recoveryInput}
                          onChange={(e) => setRecoveryInput(e.target.value)}
                          placeholder="e.g. 0771234567 or aashik10"
                          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 font-mono tabular-nums focus:border-blue-600 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>Send WhatsApp Login Link</span>
                        </button>
                      </div>
                    </div>
                  </form>

                  {recoveryStudent && recoveryLinkData && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900">
                          WhatsApp Recovery Login Link Ready
                        </span>
                        <span className="text-xs font-mono text-emerald-700">
                          WhatsApp: {recoveryStudent.whatsapp}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                        {recoveryLinkData.messageTextEn}
                      </p>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={recoveryLinkData.whatsappShareUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open in WhatsApp ({recoveryStudent.whatsapp})</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => setIsResetModeUnlocked(true)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Open Login Link & Reset Password</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {recoveryStudent && isResetModeUnlocked && (
                    <form
                      onSubmit={handleCompletePasswordReset}
                      className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 space-y-3"
                    >
                      <div className="text-xs font-semibold text-slate-900">
                        Student: {recoveryStudent.fullName} (Username:{' '}
                        <span className="font-mono">{recoveryStudent.username}</span> ·{' '}
                        {recoveryStudent.grade})
                      </div>
                      <div>
                        <label
                          htmlFor="new-reset-password"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Enter New Password
                        </label>
                        <input
                          id="new-reset-password"
                          type="password"
                          required
                          value={newResetPassword}
                          onChange={(e) => setNewResetPassword(e.target.value)}
                          placeholder="Enter new password (min 4 chars)"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Save Password & Login</span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* TAB 4: TEACHER LOGIN & CREDENTIAL CREATION */}
              {activeTab === 'teacher_login' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        Teacher & Institute Portal — விக்டரி இன்ஸ்டிடியூட்
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Log in to manage Online & Offline (நேரடி) classes, teacher registrations, subject assignments, timetables, attendance, and fee reports.
                      </p>
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setTeacherMode('login');
                          setTeacherError(null);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          teacherMode === 'login'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Teacher Login
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTeacherMode('create_credentials');
                          setTeacherError(null);
                        }}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          teacherMode === 'create_credentials'
                            ? 'bg-white text-blue-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Create Username & Password
                      </button>
                    </div>
                  </div>

                  {teacherError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
                    >
                      {teacherError}
                    </div>
                  )}

                  {teacherSuccess && (
                    <div
                      role="status"
                      className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium"
                    >
                      {teacherSuccess}
                    </div>
                  )}

                  {teacherMode === 'login' ? (
                    <form onSubmit={handleTeacherLoginSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="teacher-user"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Teacher Username (ஆசிரியர் யூசர் நேம்)
                          </label>
                          <input
                            id="teacher-user"
                            type="text"
                            required
                            value={teacherUsername}
                            onChange={(e) => setTeacherUsername(e.target.value)}
                            placeholder="Enter teacher username"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="teacher-pass"
                            className="block text-xs font-semibold text-slate-700 mb-1.5"
                          >
                            Teacher Password (கடவுச்சொல்)
                          </label>
                          <input
                            id="teacher-pass"
                            type="password"
                            required
                            value={teacherPassword}
                            onChange={(e) => setTeacherPassword(e.target.value)}
                            placeholder="Enter teacher password (default: victory2026)"
                            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="submit"
                            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Login to Teacher Dashboard</span>
                          </button>

                          <button
                            type="button"
                            onClick={onGoogleLogin}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                          >
                            <span>Sign in with Google</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setTeacherMode('create_credentials')}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline cursor-pointer"
                        >
                          Create my own Teacher Username & Password
                        </button>
                      </div>
                    </form>
                  ) : (
                    <form
                      onSubmit={handleCreateTeacherAccountSubmit}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-4"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Create / Set Your Personal Teacher Username & Password (ஆசிரியர் யூசர் நேம் & பாஸ்வேர்ட் உருவாக்குக)
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Set your own preferred username and password for logging into the Victory Institute Teacher Dashboard.
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="new-teacher-name"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Teacher Name
                        </label>
                        <input
                          id="new-teacher-name"
                          type="text"
                          value={newTeacherName}
                          onChange={(e) => setNewTeacherName(e.target.value)}
                          placeholder="e.g. Kageepan (Victory Institute)"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="new-teacher-user"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Create Teacher Username *
                          </label>
                          <input
                            id="new-teacher-user"
                            type="text"
                            required
                            value={newTeacherUsername}
                            onChange={(e) => setNewTeacherUsername(e.target.value)}
                            placeholder="e.g. kageepan_victory"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="new-teacher-pass"
                            className="block text-xs font-semibold text-slate-700 mb-1"
                          >
                            Create Teacher Password *
                          </label>
                          <input
                            id="new-teacher-pass"
                            type="password"
                            required
                            value={newTeacherPassword}
                            onChange={(e) => setNewTeacherPassword(e.target.value)}
                            placeholder="At least 4 characters"
                            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 font-mono focus:border-blue-600 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                          <UserCheck className="w-4 h-4" />
                          <span>Save My Teacher Credentials & Login</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTeacherMode('login')}
                          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Back to Login
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Summary Strip */}
            <div className="mt-8 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-slate-400" />
                <span>விக்டரி இன்ஸ்டிடியூட் (Victory Institute) · Grades 6 – 11</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span>நேரடி வகுப்பு (Offline): ரூ. 1,500/மாதம் · ஆன்லைன் (Online): ரூ. 2,000/மாதம்</span>
              </span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
