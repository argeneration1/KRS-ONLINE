import React, { useState, useEffect } from 'react';
import { User, UserRole, StudyProgram } from '../types';
import { X } from 'lucide-react';
import { getStudyPrograms } from '../services/dataService';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: Partial<User>) => void;
  userToEdit?: User | null;
  roleType: 'mahasiswa' | 'dosen';
  isSaving: boolean;
}

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSave, userToEdit, roleType, isSaving }) => {
  const [formData, setFormData] = useState<Partial<User>>({});
  const [studyPrograms, setStudyPrograms] = useState<StudyProgram[]>([]);

  useEffect(() => {
    if (userToEdit) {
      setFormData(userToEdit);
    } else {
      setFormData({
        role: roleType === 'mahasiswa' ? UserRole.STUDENT : UserRole.LECTURER,
        studyProgram: 'Ilmu Komputer',
      });
    }

    if (isOpen && roleType === 'dosen') {
        getStudyPrograms().then(setStudyPrograms);
    }
  }, [userToEdit, roleType, isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isEditMode = !!userToEdit;
  const title = `${isEditMode ? 'Edit' : 'Tambah'} Data ${roleType === 'mahasiswa' ? 'Mahasiswa' : 'Dosen'}`;
  const idLabel = roleType === 'mahasiswa' ? 'NIM' : 'NIDN';

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg m-4 transform transition-all" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label htmlFor="name" className={labelClass}>Nama Lengkap</label>
              <input type="text" id="name" name="name" value={formData.name || ''} onChange={handleInputChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="nim_nidn" className={labelClass}>{idLabel}</label>
              <input type="text" id="nim_nidn" name="nim_nidn" value={formData.nim_nidn || ''} onChange={handleInputChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input type="email" id="email" name="email" value={formData.email || ''} onChange={handleInputChange} className={inputClass} required />
            </div>
             {roleType === 'dosen' && (
                <div>
                    <label htmlFor="role" className={labelClass}>Peran</label>
                    <select id="role" name="role" value={formData.role || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required>
                        <option value={UserRole.LECTURER}>Dosen</option>
                        <option value={UserRole.ADVISOR}>Dosen Wali</option>
                        <option value={UserRole.KAPRODI}>Kaprodi</option>
                    </select>
                </div>
            )}
            {roleType === 'dosen' && formData.role === UserRole.KAPRODI && (
                <div>
                    <label htmlFor="studyProgram" className={labelClass}>Program Studi Kaprodi</label>
                    <select id="studyProgram" name="studyProgram" value={formData.studyProgram || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required>
                        <option value="" disabled>Pilih Program Studi</option>
                        {studyPrograms.map(program => (
                            <option key={program.id} value={program.name}>{program.name}</option>
                        ))}
                    </select>
                </div>
            )}
            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input type="password" id="password" name="password" onChange={handleInputChange} className={inputClass} placeholder={isEditMode ? 'Kosongkan jika tidak ingin mengubah' : ''} />
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">
              Batal
            </button>
            <button type="submit" disabled={isSaving} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium disabled:bg-primary-300">
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;