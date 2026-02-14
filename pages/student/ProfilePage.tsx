import React, { useState, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { updateUserProfile } from '../../services/authService';
import { Edit, Save, X, Camera, Loader2 } from 'lucide-react';

const ProfilePage: React.FC = () => {
    const { user, refetchUser } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '' });
    const [photoPreview, setPhotoPreview] = useState<string | null>(user?.photoUrl || null);
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!user) {
        return <div>Loading profile...</div>;
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await updateUserProfile(user.id, formData, photoPreview || undefined);
            await refetchUser();
            setIsEditing(false);
        } catch (error) {
            console.error("Failed to save profile:", error);
            // Here you could add an error message for the user
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({ name: user.name, email: user.email });
        setPhotoPreview(user.photoUrl || null);
        setIsEditing(false);
    };
    
    const inputClasses = "mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm";

    return (
        <div className="space-y-6">
            <div className="bg-white p-8 rounded-xl shadow-md">
                <div className="flex flex-col items-center text-center">
                    <div className="relative">
                        <img 
                          className="h-24 w-24 rounded-full object-cover ring-4 ring-primary-100" 
                          src={photoPreview || `https://ui-avatars.com/api/?name=${formData.name}&background=dbeafe&color=1e40af&size=128`} 
                          alt="User Avatar" 
                        />
                        {isEditing && (
                            <>
                                <input type="file" ref={fileInputRef} onChange={handlePhotoChange} accept="image/*" className="hidden" />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute -bottom-2 -right-2 bg-primary-600 text-white p-2 rounded-full hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    aria-label="Ganti foto"
                                >
                                    <Camera size={16} />
                                </button>
                            </>
                        )}
                    </div>
                    
                    {isEditing ? (
                        <div className="mt-4 w-full max-w-sm">
                           <input type="text" name="name" value={formData.name} onChange={handleInputChange} className={`${inputClasses} text-gray-900 text-center text-2xl font-bold`} />
                           <input type="email" name="email" value={formData.email} onChange={handleInputChange} className={`${inputClasses} text-center text-gray-500`} />
                        </div>
                    ) : (
                         <div className="mt-4">
                            <h1 className="text-2xl font-bold text-gray-800">{user.name}</h1>
                            <p className="text-gray-500">{user.email}</p>
                        </div>
                    )}


                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl">
                        <InfoBox label="NIM" value={user.nim_nidn} />
                        <InfoBox label="Program Studi" value={user.studyProgram} />
                        <InfoBox label="Semester" value={user.semester || 'N/A'} />
                        <InfoBox label="IPK" value={user.ipk || 'N/A'} />
                    </div>

                    <div className="mt-8 flex space-x-4">
                        {isEditing ? (
                            <>
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="inline-flex items-center px-6 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm disabled:bg-primary-300"
                                >
                                    {isSaving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
                                    Simpan
                                </button>
                                <button 
                                    onClick={handleCancel}
                                    className="inline-flex items-center px-6 py-2 bg-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-300 shadow-sm"
                                >
                                    <X size={16} className="mr-2" />
                                    Batal
                                </button>
                            </>
                        ) : (
                            <button 
                                onClick={() => setIsEditing(true)}
                                className="inline-flex items-center px-6 py-2 bg-primary-600 text-white text-sm font-semibold rounded-lg hover:bg-primary-700 shadow-sm"
                            >
                                <Edit size={16} className="mr-2" />
                                Edit Profil
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const InfoBox = ({ label, value }: { label: string; value: string | number }) => (
    <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="font-semibold text-gray-800">{value}</p>
    </div>
);

export default ProfilePage;