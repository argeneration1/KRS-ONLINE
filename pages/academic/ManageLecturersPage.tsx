import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getUsers, addUser, updateUser, deleteUser } from '../../services/dataService';
import { User, UserRole } from '../../types';
import { Edit, Trash, PlusCircle, Search } from 'lucide-react';
import UserFormModal from '../../components/UserFormModal';
import DeleteConfirmationModal from '../../components/DeleteConfirmationModal';

const ManageLecturersPage: React.FC = () => {
    const [lecturers, setLecturers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    
    const fetchLecturers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getUsers();
            setLecturers(data.filter(u => u.role === UserRole.ADVISOR || u.role === UserRole.KAPRODI || u.role === UserRole.LECTURER));
        } catch (error) {
            console.error("Failed to fetch lecturers:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLecturers();
    }, [fetchLecturers]);

    const handleOpenAddModal = () => {
        setSelectedUser(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = (user: User) => {
        setSelectedUser(user);
        setIsFormModalOpen(true);
    };

    const handleOpenDeleteModal = (user: User) => {
        setSelectedUser(user);
        setIsDeleteModalOpen(true);
    };

    const handleSaveUser = async (userData: Partial<User>) => {
        setIsSaving(true);
        try {
            if (selectedUser) {
                await updateUser(selectedUser.id, userData);
            } else {
                await addUser(userData);
            }
            await fetchLecturers();
            setIsFormModalOpen(false);
        } catch (error) {
            console.error("Failed to save user:", error);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleDeleteUser = async () => {
        if (!selectedUser) return;
        setIsSaving(true);
        try {
            await deleteUser(selectedUser.id);
            await fetchLecturers();
            setIsDeleteModalOpen(false);
        } catch (error) {
            console.error("Failed to delete user:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const filteredLecturers = useMemo(() =>
        lecturers.filter(user =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.nim_nidn.toLowerCase().includes(searchTerm.toLowerCase())
        ),
        [lecturers, searchTerm]
    );

    const getRoleChip = (user: User) => {
        const roleMap: { [key in UserRole]?: {name: string, color: string} } = {
            [UserRole.ADVISOR]: { name: 'Dosen Wali', color: 'bg-green-100 text-green-800' },
            [UserRole.KAPRODI]: { name: 'Kaprodi', color: 'bg-purple-100 text-purple-800' },
            [UserRole.LECTURER]: { name: 'Dosen', color: 'bg-gray-200 text-gray-800' },
        };
        const roleInfo = roleMap[user.role];
        if (!roleInfo) return null;

        const roleText = user.role === UserRole.KAPRODI
            ? `${roleInfo.name} ${user.studyProgram || ''}`.trim()
            : roleInfo.name;
            
        return (
            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${roleInfo.color}`}>
                {roleText}
            </span>
        );
    };
    
    if (loading) return <div className="text-center mt-10">Memuat data dosen...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                     <h1 className="text-2xl font-bold text-gray-800">Kelola Data Dosen</h1>
                     <p className="mt-1 text-sm text-gray-500">Tambah, ubah, atau hapus data dosen dalam sistem.</p>
                </div>
                <button onClick={handleOpenAddModal} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm">
                    <PlusCircle className="mr-2 h-5 w-5"/> Tambah Dosen
                </button>
            </div>

             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                <input 
                    type="text"
                    placeholder="Cari dosen berdasarkan nama atau NIDN..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">Nama</th>
                                <th className="table-header">Email</th>
                                <th className="table-header">NIDN</th>
                                <th className="table-header">Peran</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredLecturers.map((user) => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="table-cell font-medium">{user.name}</td>
                                    <td className="table-cell">{user.email}</td>
                                    <td className="table-cell">{user.nim_nidn}</td>
                                    <td className="table-cell">{getRoleChip(user)}</td>
                                    <td className="table-cell">
                                        <div className="flex space-x-4">
                                            <button onClick={() => handleOpenEditModal(user)} className="text-blue-500 hover:text-blue-700"><Edit size={18}/></button>
                                            <button onClick={() => handleOpenDeleteModal(user)} className="text-red-500 hover:text-red-700"><Trash size={18}/></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <UserFormModal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSave={handleSaveUser}
                userToEdit={selectedUser}
                roleType="dosen"
                isSaving={isSaving}
            />
            <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteUser}
                userName={selectedUser?.name || ''}
                isDeleting={isSaving}
            />

             <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>
        </div>
    );
};

export default ManageLecturersPage;