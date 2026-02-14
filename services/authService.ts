import { User, UserRole, PaymentStatus, InvoiceStatus } from '../types';
import { MOCK_USERS, MOCK_INVOICES } from './mockData';

const CURRENT_USER_KEY = 'krs_online_current_user_id';

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const login = async (email: string, password: string): Promise<User> => {
    await simulateDelay(500);
    const user = MOCK_USERS.find(u => u.email === email);
    if (!user || password !== user.password) { 
        throw new Error('Email atau password salah.');
    }
    sessionStorage.setItem(CURRENT_USER_KEY, user.id);
    return { ...user };
};

export const register = async (data: { name: string, nim_nidn: string, email: string, password: string, studyProgram: string }): Promise<User> => {
    await simulateDelay(700);
    if (MOCK_USERS.some(u => u.email === data.email)) {
        throw new Error('Email sudah terdaftar.');
    }
    if (MOCK_USERS.some(u => u.nim_nidn === data.nim_nidn)) {
        throw new Error('NIM sudah terdaftar.');
    }

    const newUserId = `mhs-${Date.now()}`;
    const newUser: User = {
        id: newUserId,
        name: data.name,
        email: data.email,
        password: data.password,
        nim_nidn: data.nim_nidn,
        role: UserRole.STUDENT,
        studyProgram: data.studyProgram,
        advisorId: 'dsn-001', 
        paymentStatus: PaymentStatus.BELUM_LUNAS, // New users start with unpaid status
        semester: 1,
        ipk: 0,
    };

    // Create a default invoice for the new user
    const newInvoice = {
        id: `inv-${Date.now()}`,
        studentId: newUserId,
        description: 'Biaya SPP Semester Ganjil 2025/2026',
        amount: 3500000,
        dueDate: '2025-08-15',
        status: InvoiceStatus.UNPAID,
    };
    
    MOCK_INVOICES.push(newInvoice);
    MOCK_USERS.push(newUser);
    sessionStorage.setItem(CURRENT_USER_KEY, newUser.id);
    return { ...newUser };
};

export const logout = async (): Promise<void> => {
    await simulateDelay(200);
    sessionStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = async (): Promise<User | null> => {
    await simulateDelay(100);
    const userId = sessionStorage.getItem(CURRENT_USER_KEY);
    if (!userId) {
        return null;
    }
    const user = MOCK_USERS.find(u => u.id === userId);
    return user ? { ...user } : null;
};

export const updateUserProfile = async (userId: string, data: Partial<User>, photoBase64?: string): Promise<User> => {
    await simulateDelay(600);
    const userIndex = MOCK_USERS.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        throw new Error('User not found.');
    }

    const updatedUser = { ...MOCK_USERS[userIndex], ...data };
    if (photoBase64) {
        updatedUser.photoUrl = photoBase64;
    }
    
    MOCK_USERS[userIndex] = updatedUser;

    return { ...updatedUser };
}
