import React, { useState, useEffect } from 'react';
import { Course, StudyProgram } from '../types';
import { X } from 'lucide-react';

interface CourseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (course: Partial<Course>) => void;
  courseToEdit?: Course | null;
  isSaving: boolean;
  studyPrograms: StudyProgram[];
}

const CourseFormModal: React.FC<CourseFormModalProps> = ({ isOpen, onClose, onSave, courseToEdit, isSaving, studyPrograms }) => {
  const [formData, setFormData] = useState<Partial<Course>>({ sks: 3, semester: 1 });

  useEffect(() => {
    if (courseToEdit) {
      setFormData(courseToEdit);
    } else {
      setFormData({
        code: '',
        name: '',
        sks: 3,
        semester: 1,
        studyProgramId: studyPrograms[0]?.id || '',
      });
    }
  }, [courseToEdit, isOpen, studyPrograms]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const target = e.target as HTMLInputElement;
    setFormData((prev) => ({ 
        ...prev, 
        [name]: target.type === 'number' && value !== '' ? parseInt(value, 10) : value 
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isEditMode = !!courseToEdit;
  const title = `${isEditMode ? 'Edit' : 'Tambah'} Data Mata Kuliah`;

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
              <label htmlFor="code" className={labelClass}>Kode Mata Kuliah</label>
              <input type="text" id="code" name="code" value={formData.code || ''} onChange={handleInputChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="name" className={labelClass}>Nama Mata Kuliah</label>
              <input type="text" id="name" name="name" value={formData.name || ''} onChange={handleInputChange} className={inputClass} required />
            </div>
             <div>
                <label htmlFor="studyProgramId" className={labelClass}>Program Studi</label>
                <select id="studyProgramId" name="studyProgramId" value={formData.studyProgramId || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required>
                    <option value="" disabled>Pilih Program Studi</option>
                    {studyPrograms.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="sks" className={labelClass}>SKS</label>
                    <input type="number" id="sks" name="sks" min="1" max="6" value={formData.sks || ''} onChange={handleInputChange} className={inputClass} required />
                </div>
                 <div>
                    <label htmlFor="semester" className={labelClass}>Semester</label>
                    <input type="number" id="semester" name="semester" min="1" max="8" value={formData.semester || ''} onChange={handleInputChange} className={inputClass} required />
                </div>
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

export default CourseFormModal;