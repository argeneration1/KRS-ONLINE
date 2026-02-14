
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { GraduationCap, ArrowRight, CheckCircle, Users, BookOpen, Star } from 'lucide-react';

const LandingPage: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="bg-white min-h-screen text-gray-800 font-sans">
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${isScrolled ? 'bg-white shadow-md' : 'bg-transparent'}`}>
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <GraduationCap className="h-8 w-8 text-primary-600 mr-2" />
            <span className={`text-xl font-bold ${isScrolled ? 'text-primary-800' : 'text-white'}`}>STMIK KREATINDO MANOKWARI</span>
          </div>
          <div className="space-x-2">
            <ReactRouterDOM.Link to="/login" className="px-4 py-2 text-sm font-semibold text-primary-700 bg-white/90 rounded-lg hover:bg-white transition shadow-sm">
              Login
            </ReactRouterDOM.Link>
            <ReactRouterDOM.Link to="/register" className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition shadow-sm">
              Registrasi
            </ReactRouterDOM.Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative bg-primary-700 text-white pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
          <div className="absolute inset-0 bg-black opacity-40"></div>
          <div className="container mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight">
                Rencanakan Masa Depan Akademik Anda di STMIK Kreatindo Manokwari
              </h1>
              <p className="mt-4 text-lg lg:text-xl text-primary-200">
                Kartu Rencana Studi bukan sekadar daftar mata kuliah, melainkan peta jalan menuju kesuksesan Anda. Rancang semester Anda dengan bijak, buka potensi diri, dan wujudkan cita-cita bersama kami.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <ReactRouterDOM.Link to="/register" className="inline-flex items-center justify-center px-8 py-3 font-bold bg-white text-primary-700 rounded-full hover:bg-primary-100 transition shadow-lg transform hover:scale-105">
                  Daftar Sekarang <ArrowRight className="ml-2 h-5 w-5" />
                </ReactRouterDOM.Link>
                 <ReactRouterDOM.Link to="/login" className="inline-flex items-center justify-center px-8 py-3 font-bold text-white border-2 border-white rounded-full hover:bg-white hover:text-primary-700 transition">
                  Login
                </ReactRouterDOM.Link>
              </div>
            </div>
            <div className="hidden lg:block">
              <img src="https://infopmb.itpln.ac.id/wp-content/uploads/2025/03/Flux_Dev_concept_design_sheet14_concept_art_A_futuristic_and_m_1-1200x600.jpeg" alt="Mahasiswa Berkolaborasi" className="rounded-xl shadow-2xl transform rotate-3" />
            </div>
          </div>
        </section>

        {/* About Us Section */}
        <section className="py-20 bg-white">
            <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <img src="https://teknikinformatika.ums.ac.id/wp-content/uploads/sites/57/2022/10/02_banner.jpg" alt="Kampus STMIK Kreatindo" className="rounded-xl shadow-lg"/>
                </div>
                <div>
                    <h2 className="text-3xl lg:text-4xl font-bold text-primary-900">Selamat Datang di STMIK Kreatindo Manokwari</h2>
                    <p className="mt-4 text-gray-600">
                        Sebagai institusi pendidikan tinggi terdepan di bidang teknologi, kami berkomitmen untuk mencetak lulusan yang kreatif, inovatif, dan siap bersaing di era digital. Sistem akademik terpadu kami dirancang untuk mendukung setiap langkah perjalanan studi Anda.
                    </p>
                </div>
            </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-primary-50">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-primary-900">Sistem Akademik Modern & Terpadu</h2>
              <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
                Kami menyediakan platform yang memudahkan seluruh proses akademik Anda, dari perencanaan hingga kelulusan.
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard
                icon={<CheckCircle className="h-10 w-10 text-primary-600" />}
                title="Sistem KRS Online"
                description="Isi, ajukan, dan pantau status KRS Anda kapan saja, di mana saja. Proses yang mudah dan transparan."
              />
              <FeatureCard
                icon={<Users className="h-10 w-10 text-primary-600" />}
                title="Bimbingan Akademik Personal"
                description="Dosen Wali siap membantu Anda merencanakan studi terbaik sesuai minat dan tujuan karir Anda."
              />
              <FeatureCard
                icon={<BookOpen className="h-10 w-10 text-primary-600" />}
                title="Kurikulum Inovatif"
                description="Pilih mata kuliah dari program studi unggulan yang relevan dengan kebutuhan industri teknologi masa kini."
              />
            </div>
          </div>
        </section>

         {/* Testimonial Section */}
        <section className="py-20 bg-white">
            <div className="container mx-auto px-6 text-center">
                <img src="https://i.pinimg.com/736x/83/66/ae/8366ae3727eb7c0da287d197adb4f6f1.jpg" alt="Foto Mahasiswa" className="w-24 h-24 rounded-full mx-auto mb-4 object-cover ring-4 ring-primary-100" />
                <blockquote className="max-w-3xl mx-auto">
                    <div className="flex justify-center text-yellow-400 mb-2">
                        {[...Array(5)].map((_, i) => <Star key={i} fill="currentColor" />)}
                    </div>
                    <p className="text-xl italic text-gray-700">
                        "Sistem KRS online di STMIK Kreatindo sangat membantu saya dalam merencanakan studi. Tampilannya mudah dipahami dan proses persetujuannya cepat. Saya jadi lebih fokus belajar!"
                    </p>
                    <cite className="mt-4 block font-semibold text-gray-800 not-italic">
                        Tri Nur Syafial Billah
                        <span className="block text-sm text-gray-500 font-normal">Mahasiswa Ilmu Komputer</span>
                    </cite>
                </blockquote>
            </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary-600 text-white">
            <div className="container mx-auto px-6 text-center">
                <h2 className="text-3xl lg:text-4xl font-bold">Siap Memulai Perjalanan Akademik Anda?</h2>
                <p className="mt-2 max-w-xl mx-auto">
                    Bergabunglah dengan ratusan mahasiswa lainnya dan raih masa depan gemilang di bidang teknologi.
                </p>
                <div className="mt-8">
                     <ReactRouterDOM.Link to="/register" className="inline-flex items-center justify-center px-8 py-3 font-bold bg-white text-primary-700 rounded-full hover:bg-primary-100 transition shadow-lg transform hover:scale-105">
                        Registrasi Sekarang
                    </ReactRouterDOM.Link>
                </div>
            </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-6 text-center">
             <div className="flex items-center justify-center mb-4">
                <GraduationCap className="h-8 w-8 text-white mr-2" />
                <span className="text-xl font-bold">STMIK KREATINDO</span>
            </div>
          <p className="text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} STMIK Kreatindo Manokwari. All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-white p-8 rounded-lg shadow-md text-center transform hover:-translate-y-2 transition-transform duration-300">
    <div className="inline-block p-4 bg-primary-100 rounded-full mb-4">
      {icon}
    </div>
    <h3 className="text-xl font-semibold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default LandingPage;
