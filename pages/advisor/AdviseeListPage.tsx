import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getAdviseesByAdvisorId, getUsers, updateUser } from '../../services/dataService';
import { User, UserRole } from '../../types';
import { PlusCircle, Search, X, Loader2, UserPlus, Trash } from 'lucide-react';
import DeleteConfirmationModal from '../../components/DeleteConfirmationModal';

const AddAdviseeModal = ({ isOpen, onClose, onAssignSuccess, currentAdvisorId, currentAdviseeIds }: { isOpen: boolean, onClose: () => void, onAssignSuccess: () => void, currentAdvisorId: string, currentAdviseeIds: string[] }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [allStudents, setAllStudents] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [isAssigningId, setIsAssigningId] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            const fetchAllStudents = async () => {
                setLoading(true);
                try {
                    const users = await getUsers();
                    setAllStudents(users.filter(u => u.role === UserRole.STUDENT));
                } catch (error) {
                    console.error("Failed to fetch all students:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchAllStudents();
        }
    }, [isOpen]);

    const handleAssign = async (studentToAssign: User) => {
        setIsAssigningId(studentToAssign.id);
        try {
            await updateUser(studentToAssign.id, { advisorId: currentAdvisorId });
            onAssignSuccess();
        } catch (error) {
            console.error("Failed to assign student:", error);
        } finally {
            setIsAssigningId(null);
        }
    };
    
    const filteredStudents = useMemo(() => {
        return allStudents.filter(student =>
            (student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             student.nim_nidn.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [allStudents, searchTerm]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl m-4 transform transition-all" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="text-lg font-semibold text-gray-800">Tambah Mahasiswa Bimbingan</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20} /></button>
                </div>
                <div className="p-6">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Cari mahasiswa berdasarkan nama atau NIM..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="px-6 pb-6 max-h-[50vh] overflow-y-auto">
                    {loading ? <div className="text-center p-8"><Loader2 className="animate-spin text-primary-600 mx-auto" /></div> : (
                        <ul className="divide-y divide-gray-200">
                            {filteredStudents.map(student => {
                                const isCurrentAdvisee = currentAdviseeIds.includes(student.id);
                                return (
                                <li key={student.id} className="py-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">{student.name}</p>
                                        <p className="text-sm text-gray-500">{student.nim_nidn} - {student.studyProgram}</p>
                                    </div>
                                    <button
                                        onClick={() => handleAssign(student)}
                                        disabled={isAssigningId === student.id || isCurrentAdvisee}
                                        className={`inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-md transition ${
                                            isCurrentAdvisee 
                                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                            : 'bg-primary-600 text-white hover:bg-primary-700 disabled:bg-primary-300'
                                        }`}
                                    >
                                        {isAssigningId === student.id ? <Loader2 size={16} className="animate-spin" /> : isCurrentAdvisee ? 'Sudah Dibimbing' : <><UserPlus size={14} className="mr-2"/> Jadikan Bimbingan</>}
                                    </button>
                                </li>
                            )})}
                             {filteredStudents.length === 0 && <p className="text-center text-gray-500 py-4">Mahasiswa tidak ditemukan.</p>}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

const AdviseeListPage: React.FC = () => {
    const { user } = useAuth();
    const [advisees, setAdvisees] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedAdvisee, setSelectedAdvisee] = useState<User | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const fetchAdvisees = useCallback(async () => {
        if (user) {
            try {
                setLoading(true);
                const data = await getAdviseesByAdvisorId(user.id);
                setAdvisees(data);
            } catch (error) {
                console.error("Failed to fetch advisees:", error);
            } finally {
                setLoading(false);
            }
        }
    }, [user]);

    useEffect(() => {
        fetchAdvisees();
    }, [fetchAdvisees]);

    const handleAssignSuccess = () => {
        setIsModalOpen(false);
        fetchAdvisees();
    };

    const handleOpenDeleteModal = (advisee: User) => {
        setSelectedAdvisee(advisee);
        setIsDeleteModalOpen(true);
    };

    const handleRemoveAdvisee = async () => {
        if (!selectedAdvisee) return;
        setIsSaving(true);
        try {
            await updateUser(selectedAdvisee.id, { advisorId: undefined });
            setIsDeleteModalOpen(false);
            await fetchAdvisees();
        } catch (error) {
            console.error("Failed to remove advisee:", error);
        } finally {
            setIsSaving(false);
            setSelectedAdvisee(null);
        }
    };

    const filteredAdvisees = useMemo(() => advisees.filter(advisee =>
        advisee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        advisee.nim_nidn.toLowerCase().includes(searchTerm.toLowerCase())
    ), [advisees, searchTerm]);


    if (loading) {
        return <div className="text-center mt-10">Memuat daftar mahasiswa bimbingan...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Daftar Mahasiswa Bimbingan</h1>
                        <p className="mt-1 text-sm text-gray-500">Berikut adalah daftar mahasiswa yang berada di bawah bimbingan Anda.</p>
                    </div>
                     <button onClick={() => setIsModalOpen(true)} className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm whitespace-nowrap">
                        <PlusCircle className="mr-2 h-5 w-5"/> Tambah Mahasiswa
                    </button>
                </div>

                <div className="relative mt-6">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20}/>
                    <input 
                        type="text"
                        placeholder="Cari mahasiswa bimbingan berdasarkan nama atau NIM..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="overflow-x-auto mt-4">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="table-header">NIM</th>
                                <th className="table-header">Nama</th>
                                <th className="table-header">Prodi</th>
                                <th className="table-header">Semester</th>
                                <th className="table-header">IPK</th>
                                <th className="table-header">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredAdvisees.map((advisee) => (
                                <tr key={advisee.id} className="hover:bg-gray-50">
                                    <td className="table-cell">{advisee.nim_nidn}</td>
                                    <td className="table-cell font-medium">{advisee.name}</td>
                                    <td className="table-cell">{advisee.studyProgram}</td>
                                    <td className="table-cell">{advisee.semester}</td>
                                    <td className="table-cell">{advisee.ipk?.toFixed(2)}</td>
                                    <td className="table-cell">
                                        <button 
                                            onClick={() => handleOpenDeleteModal(advisee)} 
                                            className="text-red-500 hover:text-red-700"
                                            aria-label={`Keluarkan ${advisee.name} dari bimbingan`}
                                        >
                                            <Trash size={18}/>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {filteredAdvisees.length === 0 && !loading && (
                        <p className="text-center py-8 text-gray-500">Mahasiswa tidak ditemukan.</p>
                    )}
                </div>
            </div>
             <style>{`
                .table-header { padding: 0.75rem 1.5rem; text-align: left; font-size: 0.75rem; font-weight: 600; color: #4B5563; text-transform: uppercase; letter-spacing: 0.05em; }
                .table-cell { padding: 1rem 1.5rem; white-space: nowrap; font-size: 0.875rem; color: #374151; }
            `}</style>

            {user && <AddAdviseeModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onAssignSuccess={handleAssignSuccess}
                currentAdvisorId={user.id}
                currentAdviseeIds={advisees.map(a => a.id)}
            />}

            {selectedAdvisee && <DeleteConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleRemoveAdvisee}
                isDeleting={isSaving}
                title="Keluarkan Mahasiswa Bimbingan"
                confirmText="Ya, Keluarkan"
                userName={selectedAdvisee.name}
                message={
                    <>
                        Apakah Anda yakin ingin mengeluarkan <span className="font-bold">{selectedAdvisee.name}</span> dari daftar bimbingan Anda?
                        <br/><br/>
                        <span className="text-sm">Tindakan ini tidak akan menghapus data mahasiswa dari sistem.</span>
                    </>
                }
            />}
        </div>
    );
};

export default AdviseeListPage;