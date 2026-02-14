import React, { useState, useEffect, useCallback } from 'react';
import { Save, Plus, Trash, Calendar } from 'lucide-react';
import { getAcademicSettings, updateAcademicSettings, getSksRules, getStudyPrograms, addStudyProgram, deleteStudyProgram } from '../../services/dataService';
import { AcademicSettings, SksRule, StudyProgram } from '../../types';

const SettingsPage: React.FC = () => {
    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold text-gray-900">Pengaturan Akademik</h1>
                <p className="mt-1 text-sm text-gray-600">
                    Konfigurasi parameter sistem akademik dan periode registrasi KRS.
                </p>
            </div>
            <div className="space-y-8">
                <AcademicPeriodSettings />
                <SksRuleSettings />
                <StudyProgramSettings />
            </div>
        </div>
    );
};

const AcademicPeriodSettings = () => {
    const [settings, setSettings] = useState<AcademicSettings | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [feedback, setFeedback] = useState('');

    useEffect(() => {
        getAcademicSettings().then(setSettings);
    }, []);

    const handleSave = async () => {
        if (!settings) return;
        setIsSaving(true);
        setFeedback('');
        try {
            await updateAcademicSettings(settings);
            setFeedback('Pengaturan berhasil disimpan!');
        } catch (error) {
            setFeedback('Gagal menyimpan pengaturan.');
        } finally {
            setIsSaving(false);
            setTimeout(() => setFeedback(''), 3000);
        }
    };

    if (!settings) return <div className="bg-white p-6 rounded-xl shadow-md">Loading settings...</div>;

    const inputStyle = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 placeholder-gray-500 text-sm";
    const dateInputStyle = "w-full pl-3 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 text-sm relative";
    const labelStyle = "block text-sm font-semibold text-gray-800 mb-1";
    
    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Periode Akademik & KRS</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div>
                    <label className={labelStyle}>Tahun Akademik</label>
                    <input 
                        type="text" 
                        value={settings.academicYear}
                        onChange={(e) => setSettings({...settings, academicYear: e.target.value})}
                        className={inputStyle}
                    />
                </div>
                <div>
                    <label className={labelStyle}>Tanggal Mulai KRS</label>
                    <div className="relative">
                        <input 
                            type="date" 
                            value={settings.krsStartDate}
                            onChange={(e) => setSettings({...settings, krsStartDate: e.target.value})}
                            className={dateInputStyle}
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                    </div>
                </div>
                <div>
                    <label className={labelStyle}>Tanggal Selesai KRS</label>
                    <div className="relative">
                        <input 
                            type="date" 
                            value={settings.krsEndDate}
                            onChange={(e) => setSettings({...settings, krsEndDate: e.target.value})}
                            className={dateInputStyle}
                        />
                         <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-6 flex justify-end items-center">
                {feedback && <p className="text-sm text-green-600 mr-4 transition-opacity duration-300">{feedback}</p>}
                <button 
                    onClick={handleSave} 
                    disabled={isSaving} 
                    className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm disabled:bg-primary-300"
                >
                    <Save size={16} className="mr-2"/> {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
            </div>
        </div>
    );
};

const SksRuleSettings = () => {
    const [rules, setRules] = useState<SksRule[]>([]);
    useEffect(() => { getSksRules().then(setRules); }, []);

    const inputStyle = "px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-800 text-sm";

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Aturan Batas SKS</h3>
            <div className="space-y-4">
                {rules.map((rule, index) => (
                    <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg border">
                         <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-gray-800">Jika IPK &gt;=</span>
                            <input type="number" step="0.01" value={rule.ipkMin} className={`${inputStyle} w-24`} readOnly/>
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-gray-800">maka SKS maks:</span>
                            <input type="number" value={rule.sksMax} className={`${inputStyle} w-20`} readOnly/>
                        </div>
                    </div>
                ))}
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">Fungsionalitas untuk mengubah aturan akan tersedia di update selanjutnya.</p>
        </div>
    );
};

const StudyProgramSettings = () => {
    const [programs, setPrograms] = useState<StudyProgram[]>([]);
    const [newProgramName, setNewProgramName] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const fetchPrograms = useCallback(async () => {
        try {
            const data = await getStudyPrograms();
            setPrograms(data);
        } catch (error) {
            console.error("Failed to fetch programs", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPrograms();
    }, [fetchPrograms]);
    
    const handleAdd = async () => {
        if (!newProgramName.trim()) return;
        setIsLoading(true);
        try {
            await addStudyProgram(newProgramName);
            setNewProgramName('');
            await fetchPrograms();
        } catch (error) {
            console.error("Failed to add program", error);
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (window.confirm(`Apakah Anda yakin ingin menghapus program studi "${name}"?`)) {
            setIsLoading(true);
            try {
                await deleteStudyProgram(id);
                await fetchPrograms();
            } catch (error) {
                console.error("Failed to delete program", error);
                setIsLoading(false);
            }
        }
    };
    
    const inputStyle = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 placeholder-gray-500 text-sm";

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Manajemen Program Studi</h3>
            <div className="space-y-3 mb-6">
                {programs.length > 0 ? programs.map(prodi => (
                    <div key={prodi.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                        <p className="font-medium text-gray-900">{prodi.name}</p>
                        <button 
                            onClick={() => handleDelete(prodi.id, prodi.name)} 
                            disabled={isLoading}
                            className="text-red-500 hover:text-red-700 disabled:text-gray-400"
                            aria-label={`Hapus ${prodi.name}`}
                        >
                            <Trash size={18} />
                        </button>
                    </div>
                )) : <p className="text-sm text-center text-gray-500">Belum ada program studi.</p>}
            </div>
            
            <div className="border-t pt-4">
                 <label className="block text-sm font-semibold text-gray-800 mb-1">Tambah Program Studi Baru</label>
                <div className="flex space-x-2">
                    <input 
                        type="text" 
                        placeholder="Contoh: Sistem Informasi" 
                        className={`${inputStyle} flex-grow`}
                        value={newProgramName}
                        onChange={(e) => setNewProgramName(e.target.value)}
                        disabled={isLoading}
                    />
                    <button 
                        onClick={handleAdd} 
                        disabled={isLoading || !newProgramName.trim()} 
                        className="inline-flex items-center px-4 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm disabled:bg-primary-300"
                    >
                        <Plus size={16} className="mr-2"/> Tambah
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SettingsPage;