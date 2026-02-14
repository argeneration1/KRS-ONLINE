import React, { useState, useEffect } from 'react';
import { Course, Schedule, User } from '../types';
import { X } from 'lucide-react';

interface ScheduleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (courseId: string, schedule: Partial<Schedule>) => void;
  scheduleToEdit?: (Schedule & { courseId: string }) | null;
  courses: Course[];
  lecturers: User[];
}

const ScheduleFormModal: React.FC<ScheduleFormModalProps> = ({ isOpen, onClose, onSave, scheduleToEdit, courses, lecturers }) => {
  const [formData, setFormData] = useState<Partial<Schedule> & { courseId?: string }>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (scheduleToEdit) {
      setFormData(scheduleToEdit);
    } else {
      setFormData({
        day: 'Senin',
        startTime: '08:00',
        endTime: '10:00',
      });
    }
  }, [scheduleToEdit, isOpen]);

  if (!isOpen) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.courseId || !formData.day || !formData.startTime || !formData.endTime || !formData.room || !formData.lecturerId) {
        alert("Harap isi semua field.");
        return;
    }
    setIsSaving(true);
    await onSave(formData.courseId, formData);
    setIsSaving(false);
  };

  const isEditMode = !!scheduleToEdit;
  const title = `${isEditMode ? 'Edit' : 'Tambah'} Jadwal Kuliah`;
  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-700 placeholder-gray-500";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg m-4 transform transition-all" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:bg-gray-100"><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label htmlFor="courseId" className={labelClass}>Mata Kuliah</label>
              <select id="courseId" name="courseId" value={formData.courseId || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required disabled={isEditMode}>
                <option value="" disabled>Pilih Mata Kuliah</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="day" className={labelClass}>Hari</label>
              <select id="day" name="day" value={formData.day || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required>
                <option>Senin</option><option>Selasa</option><option>Rabu</option><option>Kamis</option><option>Jumat</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="startTime" className={labelClass}>Jam Mulai</label>
                <input type="time" id="startTime" name="startTime" value={formData.startTime || ''} onChange={handleInputChange} className={inputClass} required />
              </div>
              <div>
                <label htmlFor="endTime" className={labelClass}>Jam Selesai</label>
                <input type="time" id="endTime" name="endTime" value={formData.endTime || ''} onChange={handleInputChange} className={inputClass} required />
              </div>
            </div>
            <div>
              <label htmlFor="room" className={labelClass}>Ruangan</label>
              <input type="text" id="room" name="room" value={formData.room || ''} onChange={handleInputChange} className={inputClass} required placeholder="Contoh: A101" />
            </div>
            <div>
              <label htmlFor="lecturerId" className={labelClass}>Dosen Pengampu</label>
              <select id="lecturerId" name="lecturerId" value={formData.lecturerId || ''} onChange={handleInputChange} className={`${inputClass} bg-white`} required>
                <option value="" disabled>Pilih Dosen</option>
                {lecturers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
          </div>
          <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium">Batal</button>
            <button type="submit" disabled={isSaving} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium disabled:bg-primary-300">
              {isSaving ? 'Menyimpan...' : 'Simpan Jadwal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ScheduleFormModal;
