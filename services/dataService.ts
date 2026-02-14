
import { User, UserRole, Course, KRS, KRSStatus, AcademicRecord, Notification, Invoice, InvoiceStatus, PaymentStatus, StudyProgram, SksRule, AcademicSettings, Schedule } from '../types';
import { MOCK_USERS, MOCK_COURSES, MOCK_KRS, MOCK_ACADEMIC_HISTORY, MOCK_NOTIFICATIONS, MOCK_INVOICES, MOCK_STUDY_PROGRAMS, MOCK_SKS_RULES, MOCK_SETTINGS } from './mockData';

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

const addNotification = (userId: string, message: string, link: string) => {
    const newNotification: Notification = {
        id: `notif-${Date.now()}-${Math.random()}`,
        userId,
        message,
        link,
        read: false,
        timestamp: 'Baru saja',
    };
    MOCK_NOTIFICATIONS.unshift(newNotification);
};


// --- User Management ---
export const getUsers = async (): Promise<User[]> => {
  await simulateDelay(300);
  return [...MOCK_USERS];
};

export const getUserById = async (id: string): Promise<User | undefined> => {
  await simulateDelay(100);
  return MOCK_USERS.find(u => u.id === id);
};

export const addUser = async (user: Partial<User>): Promise<User> => {
    await simulateDelay(500);
    const isStudent = user.role === UserRole.STUDENT;
    const newId = `${isStudent ? 'mhs' : 'dsn'}-${Date.now()}`;

    const newUser: User = {
        id: newId,
        name: user.name || '',
        email: user.email || '',
        password: user.password || '123',
        role: user.role!,
        nim_nidn: user.nim_nidn || '',
        studyProgram: user.studyProgram || 'Ilmu Komputer',
        paymentStatus: isStudent ? PaymentStatus.BELUM_LUNAS : PaymentStatus.LUNAS,
        ipk: isStudent ? 0 : undefined,
        semester: isStudent ? 1 : undefined,
        advisorId: isStudent ? 'dsn-001' : undefined, // Default advisor
    };
    MOCK_USERS.unshift(newUser);
    return newUser;
};

export const updateUser = async (userId: string, userData: Partial<User>): Promise<User> => {
    await simulateDelay(500);
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        throw new Error('User not found');
    }
    // Prevent accidentally wiping the password
    if (userData.password === '' || userData.password === undefined) {
        delete userData.password;
    }
    MOCK_USERS[userIndex] = { ...MOCK_USERS[userIndex], ...userData };
    return MOCK_USERS[userIndex];
};

export const deleteUser = async (userId: string): Promise<boolean> => {
    await simulateDelay(500);
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        throw new Error('User not found');
    }
    MOCK_USERS.splice(userIndex, 1);
    return true;
};


// --- Course Management ---
export const getCourses = async (): Promise<Course[]> => {
  await simulateDelay(500);
  return [...MOCK_COURSES];
};

export const getCourseById = async (id: string): Promise<Course | undefined> => {
    await simulateDelay(100);
    return MOCK_COURSES.find(c => c.id === id);
};

export const addCourse = async (course: Partial<Course>): Promise<Course> => {
    await simulateDelay(500);
    const newCourse: Course = {
        id: `crs-${Date.now()}`,
        code: course.code || '',
        name: course.name || '',
        sks: course.sks || 0,
        semester: course.semester || 1,
        studyProgramId: course.studyProgramId || '',
        description: '',
        schedule: [],
    };
    MOCK_COURSES.unshift(newCourse);
    return newCourse;
};

export const updateCourse = async (courseId: string, courseData: Partial<Course>): Promise<Course> => {
    await simulateDelay(500);
    const courseIndex = MOCK_COURSES.findIndex(c => c.id === courseId);
    if (courseIndex === -1) throw new Error('Course not found');
    MOCK_COURSES[courseIndex] = { ...MOCK_COURSES[courseIndex], ...courseData };
    return MOCK_COURSES[courseIndex];
};

export const deleteCourse = async (courseId: string): Promise<boolean> => {
    await simulateDelay(500);
    const courseIndex = MOCK_COURSES.findIndex(c => c.id === courseId);
    if (courseIndex === -1) throw new Error('Course not found');
    MOCK_COURSES.splice(courseIndex, 1);
    return true;
};


// --- KRS Management ---
export const getKRSByStudentId = async (studentId: string): Promise<KRS | undefined> => {
  await simulateDelay(400);
  const krs = MOCK_KRS.find(k => k.studentId === studentId && k.academicYear === '2025/2026' && k.semester === 'Ganjil');
  if (krs) return krs;

  // if not exists, create a default "NOT_FILLED" krs for the student
  const defaultKrs: KRS = {
    id: `krs-new-${studentId}`,
    studentId,
    academicYear: '2025/2026',
    semester: 'Ganjil',
    courses: [],
    totalSks: 0,
    status: KRSStatus.NOT_FILLED,
  };
  return defaultKrs;
};

export const getAllKRS = async (): Promise<KRS[]> => {
    await simulateDelay(300);
    return [...MOCK_KRS];
};


export const saveKRS = async (studentId: string, courseIds: string[]): Promise<KRS> => {
  await simulateDelay(600);
  const studentCourses = MOCK_COURSES.filter(c => courseIds.includes(c.id));
  const totalSks = studentCourses.reduce((sum, course) => sum + course.sks, 0);

  if (totalSks > 23) {
    throw new Error('Total SKS tidak boleh melebihi 23.');
  }

  let krsIndex = MOCK_KRS.findIndex(k => k.studentId === studentId && k.academicYear === '2025/2026');
  
  if (krsIndex !== -1) {
    MOCK_KRS[krsIndex].courses = courseIds;
    MOCK_KRS[krsIndex].totalSks = totalSks;
    if (MOCK_KRS[krsIndex].status === KRSStatus.NOT_FILLED || MOCK_KRS[krsIndex].status === KRSStatus.REJECTED_ADVISOR || MOCK_KRS[krsIndex].status === KRSStatus.REJECTED_KAPRODI) {
        MOCK_KRS[krsIndex].status = KRSStatus.DRAFT;
    }
    return { ...MOCK_KRS[krsIndex] };
  } else {
    // FIX: Explicitly type `krs` as `KRS` to ensure the `semester` property matches the required union type ('Ganjil' | 'Genap') instead of being inferred as a generic `string`.
    const krs: KRS = {
      id: `krs-${Date.now()}`,
      studentId,
      academicYear: '2025/2026',
      semester: 'Ganjil',
      courses: courseIds,
      totalSks,
      status: KRSStatus.DRAFT,
    };
    MOCK_KRS.push(krs);
    return { ...krs };
  }
};

export const submitKRS = async (studentId: string): Promise<KRS> => {
  await simulateDelay(500);
  const krs = await getKRSByStudentId(studentId);
  if (!krs) throw new Error('KRS not found');
  if (krs.courses.length === 0) throw new Error('Anda harus memilih setidaknya satu mata kuliah.');
  
  const krsIndex = MOCK_KRS.findIndex(k => k.id === krs.id);
  if (krsIndex !== -1) {
    MOCK_KRS[krsIndex].status = KRSStatus.SUBMITTED;
    MOCK_KRS[krsIndex].submissionDate = new Date().toLocaleDateString('id-ID');

    const student = MOCK_USERS.find(u => u.id === studentId);
    if (student && student.advisorId) {
        addNotification(
            student.advisorId,
            `Mahasiswa "${student.name}" telah mengajukan KRS untuk divalidasi.`,
            `/advisor/approvals/${student.id}`
        );
    }

    return { ...MOCK_KRS[krsIndex] };
  }
  throw new Error('Could not find KRS to submit');
};


export const getSubmissionsForAdvisor = async (advisorId: string): Promise<{krs: KRS, student: User}[]> => {
    await simulateDelay(700);
    const students = MOCK_USERS.filter(u => u.role === UserRole.STUDENT && u.advisorId === advisorId);
    const studentIds = students.map(s => s.id);
    const submissions = MOCK_KRS
        .filter(k => studentIds.includes(k.studentId))
        .map(k => ({
            krs: k,
            student: MOCK_USERS.find(u => u.id === k.studentId)!
        }));
    return submissions;
}

export const getAdviseesByAdvisorId = async (advisorId: string): Promise<User[]> => {
    await simulateDelay(500);
    return MOCK_USERS.filter(u => u.role === UserRole.STUDENT && u.advisorId === advisorId);
};


export const getStudentDetailsForAdvisor = async (studentId: string, advisorId: string): Promise<{krs: KRS, student: User, courses: Course[]}> => {
    await simulateDelay(500);
    const student = MOCK_USERS.find(u => u.id === studentId && u.advisorId === advisorId);
    if (!student) throw new Error("Student not found or not under your advisement.");

    const krs = await getKRSByStudentId(studentId);
    if (!krs) throw new Error("KRS not found for this student.");

    const selectedCourses = MOCK_COURSES.filter(c => krs.courses.includes(c.id));
    
    return { krs, student, courses: selectedCourses };
}

export const approveKRSByAdvisor = async (studentId: string, notes: string): Promise<KRS> => {
    await simulateDelay(600);
    const krs = MOCK_KRS.find(k => k.studentId === studentId);
    if(!krs) throw new Error("KRS not found");
    krs.status = KRSStatus.APPROVED_ADVISOR;
    krs.advisorNotes = notes;

    const student = MOCK_USERS.find(u => u.id === studentId);
    if (student) {
        addNotification(
            student.id,
            'KRS Anda telah disetujui oleh Dosen Wali dan diteruskan ke Kaprodi.',
            '/student/krs/result'
        );
        
        const kaprodi = MOCK_USERS.find(u => u.role === UserRole.KAPRODI && u.studyProgram === student.studyProgram);
        if (kaprodi) {
            addNotification(
                kaprodi.id,
                `KRS untuk mahasiswa "${student.name}" telah disetujui Dosen Wali dan menunggu validasi Anda.`,
                `/kaprodi/validations/${student.id}`
            );
        }
    }

    return {...krs};
}

export const rejectKRSByAdvisor = async (studentId: string, notes: string): Promise<KRS> => {
    await simulateDelay(600);
    const krs = MOCK_KRS.find(k => k.studentId === studentId);
    if(!krs) throw new Error("KRS not found");
    krs.status = KRSStatus.REJECTED_ADVISOR;
    krs.advisorNotes = notes;

    addNotification(
        studentId,
        'KRS Anda ditolak oleh Dosen Wali. Silakan periksa catatan dan revisi.',
        '/student/krs/fill'
    );

    return {...krs};
}


export const getSubmissionsForKaprodi = async (studyProgram: string): Promise<{krs: KRS, student: User, advisor: User}[]> => {
    await simulateDelay(700);
    const relevantStatuses = [
        KRSStatus.APPROVED_ADVISOR, 
        KRSStatus.REJECTED_KAPRODI, 
        KRSStatus.APPROVED_KAPRODI
    ];
    const submissions = MOCK_KRS
        .filter(k => relevantStatuses.includes(k.status))
        .map(k => {
            const student = MOCK_USERS.find(u => u.id === k.studentId)!;
            const advisor = MOCK_USERS.find(u => u.id === student.advisorId)!;
            return { krs: k, student, advisor };
        })
        .filter(submission => submission.student.studyProgram === studyProgram);
    return submissions;
}


export const approveKRSByKaprodi = async (studentId: string, notes: string): Promise<KRS> => {
    await simulateDelay(600);
    const krs = MOCK_KRS.find(k => k.studentId === studentId);
    if(!krs) throw new Error("KRS not found");
    krs.status = KRSStatus.APPROVED_KAPRODI;
    krs.kaprodiNotes = notes;

    const student = MOCK_USERS.find(u => u.id === studentId);
    if (student) {
        addNotification(
            student.id,
            'Selamat! KRS Anda telah disetujui sepenuhnya oleh Kaprodi.',
            '/student/krs/result'
        );

        if (student.advisorId) {
             addNotification(
                student.advisorId,
                `KRS mahasiswa bimbingan Anda "${student.name}" telah disetujui oleh Kaprodi.`,
                `/advisor/approvals/${student.id}`
            );
        }
    }

    return {...krs};
}

export const rejectKRSByKaprodi = async (studentId: string, notes: string): Promise<KRS> => {
    await simulateDelay(600);
    const krs = MOCK_KRS.find(k => k.studentId === studentId);
    if(!krs) throw new Error("KRS not found");
    krs.status = KRSStatus.REJECTED_KAPRODI;
    krs.kaprodiNotes = notes;

    const student = MOCK_USERS.find(u => u.id === studentId);
    if (student) {
        addNotification(
            student.id,
            'KRS Anda ditolak oleh Kaprodi. Silakan hubungi Dosen Wali Anda.',
            '/student/krs/result'
        );

        if (student.advisorId) {
             addNotification(
                student.advisorId,
                `KRS mahasiswa bimbingan Anda "${student.name}" ditolak oleh Kaprodi.`,
                `/advisor/approvals/${student.id}`
            );
        }
    }

    return {...krs};
}

// Academic History
export const getAcademicHistoryByStudentId = async (studentId: string): Promise<AcademicRecord | undefined> => {
    await simulateDelay(600);
    return MOCK_ACADEMIC_HISTORY.find(ah => ah.studentId === studentId);
};

// --- Payment Management ---
export const getInvoicesByStudentId = async (studentId: string): Promise<Invoice[]> => {
    await simulateDelay(500);
    return MOCK_INVOICES.filter(inv => inv.studentId === studentId).sort((a,b) => (a.status > b.status) ? -1 : 1);
};

export const submitPaymentProof = async (invoiceId: string, proofUrl: string): Promise<boolean> => {
    await simulateDelay(1000); // Simulate upload and DB update
    const invoiceIndex = MOCK_INVOICES.findIndex(inv => inv.id === invoiceId);
    if (invoiceIndex === -1) {
        throw new Error("Tagihan tidak ditemukan.");
    }

    MOCK_INVOICES[invoiceIndex].status = InvoiceStatus.PENDING;
    MOCK_INVOICES[invoiceIndex].proofOfPaymentUrl = proofUrl;
    MOCK_INVOICES[invoiceIndex].paidDate = new Date().toISOString().split('T')[0];
    
    const invoice = MOCK_INVOICES[invoiceIndex];
    const student = MOCK_USERS.find(u => u.id === invoice.studentId);
    if (student) {
        const academicUsers = MOCK_USERS.filter(u => u.role === UserRole.ACADEMIC);
        academicUsers.forEach(acadUser => {
            addNotification(
                acadUser.id,
                `Mahasiswa "${student.name}" telah mengunggah bukti pembayaran untuk diverifikasi.`,
                '/academic/finance'
            );
        });
    }

    return true;
};

export const confirmPayment = async (invoiceId: string): Promise<boolean> => {
    await simulateDelay(800);
    const invoiceIndex = MOCK_INVOICES.findIndex(inv => inv.id === invoiceId);
    if (invoiceIndex === -1) {
        throw new Error("Tagihan tidak ditemukan.");
    }
    
    const invoice = MOCK_INVOICES[invoiceIndex];
    invoice.status = InvoiceStatus.PAID;

    const hasOtherUnpaid = MOCK_INVOICES.some(inv => inv.studentId === invoice.studentId && (inv.status === InvoiceStatus.UNPAID || inv.status === InvoiceStatus.PENDING));

    if (!hasOtherUnpaid) {
        const userIndex = MOCK_USERS.findIndex(u => u.id === invoice.studentId);
        if (userIndex !== -1) {
            MOCK_USERS[userIndex].paymentStatus = PaymentStatus.LUNAS;
        }
    }

    addNotification(
        invoice.studentId,
        'Pembayaran Anda telah dikonfirmasi. Anda sekarang dapat mengisi KRS.',
        '/student/payment'
    );

    return true;
};

export const rejectPayment = async (invoiceId: string): Promise<boolean> => {
    await simulateDelay(800);
    const invoiceIndex = MOCK_INVOICES.findIndex(inv => inv.id === invoiceId);
    if (invoiceIndex === -1) {
        throw new Error("Tagihan tidak ditemukan.");
    }
    const invoice = MOCK_INVOICES[invoiceIndex];
    invoice.status = InvoiceStatus.UNPAID;
    invoice.proofOfPaymentUrl = undefined;
    invoice.paidDate = undefined;

    if (invoice) {
         addNotification(
            invoice.studentId,
            'Bukti pembayaran Anda ditolak. Silakan unggah kembali bukti yang valid.',
            '/student/payment'
        );
    }
    return true;
};

export const getAllInvoices = async (): Promise<Invoice[]> => {
    await simulateDelay(300);
    return [...MOCK_INVOICES];
};


// --- Notification Management ---
export const getNotificationsByUserId = async (userId: string): Promise<Notification[]> => {
    await simulateDelay(400);
    return MOCK_NOTIFICATIONS.filter(n => n.userId === userId).sort((a, b) => {
        if (a.read === b.read) {
            // If both are read or unread, sort by time (assuming newer ones are at the start)
            return 0; 
        }
        return a.read ? 1 : -1;
    }); // Unread first
};

export const markNotificationAsRead = async (notificationId: string): Promise<boolean> => {
    await simulateDelay(100);
    const index = MOCK_NOTIFICATIONS.findIndex(n => n.id === notificationId);
    if (index !== -1) {
        MOCK_NOTIFICATIONS[index].read = true;
        return true;
    }
    return false;
};

// --- Academic Admin Services ---

export const getKRSMonitoringStats = async () => {
    await simulateDelay(800);
    const prodiNames = [...new Set(MOCK_USERS.filter(u => u.role === UserRole.STUDENT).map(u => u.studyProgram))];
    
    const stats = prodiNames.map(prodi => {
        const studentsInProdi = MOCK_USERS.filter(u => u.role === UserRole.STUDENT && u.studyProgram === prodi);
        const studentIdsInProdi = studentsInProdi.map(s => s.id);
        
        const krsInProdi = MOCK_KRS.filter(k => studentIdsInProdi.includes(k.studentId));
        
        const totalStudents = studentsInProdi.length;
        const filledKRS = krsInProdi.length;
        const notFilled = totalStudents - filledKRS;
        const pendingAdvisor = krsInProdi.filter(k => k.status === KRSStatus.SUBMITTED).length;
        const pendingKaprodi = krsInProdi.filter(k => k.status === KRSStatus.APPROVED_ADVISOR).length;
        const approved = krsInProdi.filter(k => k.status === KRSStatus.APPROVED_KAPRODI).length;

        return {
            prodiName: prodi,
            totalStudents,
            notFilled,
            pendingAdvisor,
            pendingKaprodi,
            approved
        };
    });

    return stats;
};

export const getAcademicSettings = async (): Promise<AcademicSettings> => {
    await simulateDelay(200);
    return { ...MOCK_SETTINGS };
};

export const updateAcademicSettings = async (settings: AcademicSettings): Promise<AcademicSettings> => {
    await simulateDelay(500);
    MOCK_SETTINGS.academicYear = settings.academicYear;
    MOCK_SETTINGS.krsStartDate = settings.krsStartDate;
    MOCK_SETTINGS.krsEndDate = settings.krsEndDate;
    return { ...MOCK_SETTINGS };
};

export const getSksRules = async (): Promise<SksRule[]> => {
    await simulateDelay(200);
    return [...MOCK_SKS_RULES];
};

export const getStudyPrograms = async (): Promise<StudyProgram[]> => {
    await simulateDelay(300);
    return [...MOCK_STUDY_PROGRAMS];
};

export const addStudyProgram = async (name: string): Promise<StudyProgram> => {
    await simulateDelay(500);
    if (!name.trim()) {
        throw new Error('Nama program studi tidak boleh kosong.');
    }
    const newProgram: StudyProgram = {
        id: `prodi-${Date.now()}`,
        name,
        isActive: true,
    };
    MOCK_STUDY_PROGRAMS.unshift(newProgram);
    return newProgram;
};

export const deleteStudyProgram = async (programId: string): Promise<boolean> => {
    await simulateDelay(500);
    const index = MOCK_STUDY_PROGRAMS.findIndex(p => p.id === programId);
    if (index === -1) {
        throw new Error('Program studi tidak ditemukan.');
    }
    MOCK_STUDY_PROGRAMS.splice(index, 1);
    return true;
};

// --- Reports Service ---
export interface KaprodiReportData {
    krsStats: { totalStudents: number; notFilled: number; pendingAdvisor: number; pendingKaprodi: number; approved: number; rejected: number; };
    performanceStats: { averageIpk: number; ipkDistribution: { label: string; count: number; }[]; };
    courseEnrollments: { courseCode: string; courseName: string; count: number; }[];
}

export const getReportDataForKaprodi = async (studyProgram: string): Promise<KaprodiReportData> => {
    await simulateDelay(1000);

    const studentsInProgram = MOCK_USERS.filter(u => u.role === UserRole.STUDENT && u.studyProgram === studyProgram);
    const studentIds = studentsInProgram.map(s => s.id);

    // KRS Stats
    const krsInProgram = MOCK_KRS.filter(k => studentIds.includes(k.studentId));
    const krsStats = {
        totalStudents: studentsInProgram.length,
        notFilled: studentsInProgram.length - krsInProgram.length,
        pendingAdvisor: krsInProgram.filter(k => k.status === KRSStatus.SUBMITTED).length,
        pendingKaprodi: krsInProgram.filter(k => k.status === KRSStatus.APPROVED_ADVISOR).length,
        approved: krsInProgram.filter(k => k.status === KRSStatus.APPROVED_KAPRODI).length,
        rejected: krsInProgram.filter(k => k.status === KRSStatus.REJECTED_ADVISOR || k.status === KRSStatus.REJECTED_KAPRODI).length,
    };

    // Performance Stats
    const totalIpk = studentsInProgram.reduce((sum, s) => sum + (s.ipk || 0), 0);
    const averageIpk = studentsInProgram.length > 0 ? totalIpk / studentsInProgram.length : 0;
    const ipkDistribution = [
        { label: '> 3.50', count: studentsInProgram.filter(s => (s.ipk || 0) >= 3.5).length },
        { label: '3.00 - 3.49', count: studentsInProgram.filter(s => (s.ipk || 0) >= 3.0 && (s.ipk || 0) < 3.5).length },
        { label: '2.50 - 2.99', count: studentsInProgram.filter(s => (s.ipk || 0) >= 2.5 && (s.ipk || 0) < 3.0).length },
        { label: '< 2.50', count: studentsInProgram.filter(s => (s.ipk || 0) < 2.5).length },
    ];
    
    // FIX: Define the `performanceStats` object from `averageIpk` and `ipkDistribution` before returning.
    const performanceStats = { averageIpk, ipkDistribution };
    // Course Enrollments
    const courseCounts: { [key: string]: number } = {};
    krsInProgram.forEach(krs => {
        krs.courses.forEach(courseId => {
            courseCounts[courseId] = (courseCounts[courseId] || 0) + 1;
        });
    });
    
    const courseEnrollments = Object.entries(courseCounts)
        .map(([courseId, count]) => {
            const course = MOCK_COURSES.find(c => c.id === courseId);
            return {
                courseCode: course?.code || 'N/A',
                courseName: course?.name || 'Unknown',
                count
            };
        })
        .sort((a, b) => b.count - a.count);

    return { krsStats, performanceStats, courseEnrollments };
};

// --- Schedule Management ---
const _getAllSchedulesWithContext = () => {
    let allSchedules: any[] = [];
    MOCK_COURSES.forEach(course => {
        course.schedule.forEach(sch => {
            const lecturer = MOCK_USERS.find(u => u.id === sch.lecturerId);
            allSchedules.push({
                ...sch,
                courseId: course.id,
                courseName: course.name,
                lecturerName: lecturer?.name || 'N/A'
            });
        });
    });
    return allSchedules;
};

export const getAllSchedules = async () => {
    await simulateDelay(300);
    return _getAllSchedulesWithContext();
}

const _checkConflict = (newSchedule: Partial<Schedule> & { id?: string }, allSchedules: any[]) => {
    const timeToMinutes = (time: string) => {
        const [hours, minutes] = time.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const newStart = timeToMinutes(newSchedule.startTime!);
    const newEnd = timeToMinutes(newSchedule.endTime!);
    
    for (const existing of allSchedules) {
        if (newSchedule.id && newSchedule.id === existing.id) continue;
        if (newSchedule.day !== existing.day) continue;

        const existingStart = timeToMinutes(existing.startTime);
        const existingEnd = timeToMinutes(existing.endTime);
        
        if (newStart < existingEnd && newEnd > existingStart) {
            if (newSchedule.lecturerId === existing.lecturerId) {
                return `Jadwal bentrok: Dosen ${existing.lecturerName} sudah mengajar di kelas ${existing.courseName} pada waktu ini.`;
            }
            if (newSchedule.room === existing.room) {
                 return `Jadwal bentrok: Ruangan ${existing.room} sudah digunakan untuk kelas ${existing.courseName} pada waktu ini.`;
            }
        }
    }
    return null;
};

export const saveSchedule = async (courseId: string, scheduleData: Partial<Schedule>): Promise<Schedule> => {
    await simulateDelay(600);
    const allSchedules = _getAllSchedulesWithContext();
    const conflict = _checkConflict(scheduleData, allSchedules);
    if (conflict) {
        throw new Error(conflict);
    }

    const courseIndex = MOCK_COURSES.findIndex(c => c.id === courseId);
    if (courseIndex === -1) throw new Error("Mata kuliah tidak ditemukan");

    if (scheduleData.id) { // Update
        const scheduleIndex = MOCK_COURSES[courseIndex].schedule.findIndex(s => s.id === scheduleData.id);
        if (scheduleIndex > -1) {
            MOCK_COURSES[courseIndex].schedule[scheduleIndex] = { ...MOCK_COURSES[courseIndex].schedule[scheduleIndex], ...scheduleData };
            return MOCK_COURSES[courseIndex].schedule[scheduleIndex];
        }
        throw new Error("Jadwal tidak ditemukan untuk diperbarui.");
    } else { // Create
        const newSchedule: Schedule = {
            id: `sch-${Date.now()}`,
            day: scheduleData.day!,
            startTime: scheduleData.startTime!,
            endTime: scheduleData.endTime!,
            room: scheduleData.room!,
            lecturerId: scheduleData.lecturerId!,
        };
        MOCK_COURSES[courseIndex].schedule.push(newSchedule);
        return newSchedule;
    }
}

export const deleteSchedule = async (courseId: string, scheduleId: string): Promise<boolean> => {
    await simulateDelay(500);
    const courseIndex = MOCK_COURSES.findIndex(c => c.id === courseId);
    if (courseIndex === -1) throw new Error("Mata kuliah tidak ditemukan");

    const scheduleIndex = MOCK_COURSES[courseIndex].schedule.findIndex(s => s.id === scheduleId);
    if (scheduleIndex === -1) throw new Error("Jadwal tidak ditemukan");

    MOCK_COURSES[courseIndex].schedule.splice(scheduleIndex, 1);
    return true;
}