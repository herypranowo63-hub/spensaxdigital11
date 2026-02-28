
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Shield, 
  AlertTriangle,
  RefreshCcw,
  Settings,
  Terminal,
  CheckCircle2,
  FileCode,
  Globe,
  Rocket,
  PieChart,
  BarChart2,
  List,
  ClipboardCheck,
  Search,
  UserCheck,
  Download,
  Upload,
  Database,
  FileText,
  XCircle
} from 'lucide-react';
import { DailyPlan, ExecutionStatus, TeacherJournal, Prota, Promes, TP, ATP, KKTP, TeachingModule } from '../types';
import { exportMultipleSheets, exportToExcel } from '../utils/excelUtils';
import { SCHOOL_LOGO } from '../constants';
import * as XLSX from 'xlsx';

const AdminPanel: React.FC = () => {
  const [plans, setPlans] = useState<DailyPlan[]>([]);
  const [journals, setJournals] = useState<TeacherJournal[]>([]);
  const [protas, setProtas] = useState<Prota[]>([]);
  const [promes, setPromes] = useState<Promes[]>([]);
  const [tps, setTps] = useState<TP[]>([]);
  const [atps, setAtps] = useState<ATP[]>([]);
  const [kktps, setKktps] = useState<KKTP[]>([]);
  const [modules, setModules] = useState<TeachingModule[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    const loadData = (key: string, setter: React.Dispatch<React.SetStateAction<any[]>>) => {
      const saved = localStorage.getItem(key);
      if (saved) setter(JSON.parse(saved));
    };

    loadData('spensa_plans', setPlans);
    loadData('spensa_journals', setJournals);
    loadData('spensa_prota', setProtas);
    loadData('spensa_promes', setPromes);
    loadData('spensa_tp', setTps);
    loadData('spensa_atp', setAtps);
    loadData('spensa_kktp', setKktps);
    loadData('spensa_modules', setModules);
  }, []);

  const handleBackup = () => {
    const backupData: Record<string, any[]> = {};
    
    // Students
    const students = JSON.parse(localStorage.getItem('spensa_students') || '[]');
    if (students.length) backupData['Students'] = students;

    // Attendance
    const attendance = JSON.parse(localStorage.getItem('spensa_attendance') || '[]');
    if (attendance.length) backupData['Attendance'] = attendance;

    // Journals
    const journals = JSON.parse(localStorage.getItem('spensa_journals') || '[]');
    if (journals.length) backupData['Journals'] = journals;

    // Plans
    const plans = JSON.parse(localStorage.getItem('spensa_plans') || '[]');
    if (plans.length) backupData['Plans'] = plans;

    // Prota, Promes, etc
    if (protas.length) backupData['Prota'] = protas;
    if (promes.length) backupData['Promes'] = promes;
    if (tps.length) backupData['TP'] = tps;
    if (atps.length) backupData['ATP'] = atps;
    if (kktps.length) backupData['KKTP'] = kktps;
    if (modules.length) backupData['Modules'] = modules;

    // Schedules
    const allKeys = Object.keys(localStorage);
    const scheduleKeys = allKeys.filter(k => k.startsWith('spensa_schedule_'));
    const allSchedules: any[] = [];
    scheduleKeys.forEach(key => {
        const username = key.replace('spensa_schedule_', '');
        const schedule = JSON.parse(localStorage.getItem(key) || '{}');
        Object.entries(schedule).forEach(([day, periods]: [string, any]) => {
            Object.entries(periods).forEach(([period, subject]) => {
                allSchedules.push({
                    Username: username,
                    Hari: day,
                    Jam: period,
                    Mapel: subject
                });
            });
        });
    });
    if (allSchedules.length) backupData['Schedules'] = allSchedules;

    exportMultipleSheets(backupData, "SPENSAX_Full_Backup");
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
          const reader = new FileReader();
          reader.onload = (e) => {
              const data = e.target?.result;
              const workbook = XLSX.read(data, { type: 'array' });
              
              const restoreSheet = (sheetName: string, key: string) => {
                if (workbook.Sheets[sheetName]) {
                  const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
                  localStorage.setItem(key, JSON.stringify(jsonData));
                }
              };

              restoreSheet('Students', 'spensa_students');
              restoreSheet('Attendance', 'spensa_attendance');
              restoreSheet('Journals', 'spensa_journals');
              restoreSheet('Plans', 'spensa_plans');
              restoreSheet('Prota', 'spensa_prota');
              restoreSheet('Promes', 'spensa_promes');
              restoreSheet('TP', 'spensa_tp');
              restoreSheet('ATP', 'spensa_atp');
              restoreSheet('KKTP', 'spensa_kktp');
              restoreSheet('Modules', 'spensa_modules');
              
              if (workbook.Sheets['Schedules']) {
                  const schedules = XLSX.utils.sheet_to_json(workbook.Sheets['Schedules']);
                  const scheduleMap: Record<string, any> = {};
                  schedules.forEach((row: any) => {
                      const user = row['Username'];
                      if (!scheduleMap[user]) scheduleMap[user] = {};
                      if (!scheduleMap[user][row['Hari']]) scheduleMap[user][row['Hari']] = {};
                      scheduleMap[user][row['Hari']][row['Jam']] = row['Mapel'];
                  });
                  
                  Object.entries(scheduleMap).forEach(([user, data]) => {
                      localStorage.setItem(`spensa_schedule_${user}`, JSON.stringify(data));
                  });
              }

              alert('Data berhasil direstore!');
              window.location.reload();
          };
          reader.readAsArrayBuffer(file);
      } catch (err) {
          console.error(err);
          alert('Gagal restore data.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const stats = {
    total: plans.length,
    sesuai: plans.filter(p => p.execution === ExecutionStatus.SESUAI).length,
    lebih: plans.filter(p => p.execution === ExecutionStatus.LEBIH).length,
    kurang: plans.filter(p => p.execution === ExecutionStatus.KURANG).length,
  };

  const getPercentage = (val: number) => {
    if (stats.total === 0) return 0;
    return Math.round((val / stats.total) * 100);
  };

  // --- REKAPITULASI GURU ---
  // 1. Get unique teachers from all sources
  const getAllTeachers = () => {
    const teachers = new Set<string>();
    journals.forEach(j => j.teacherName && teachers.add(j.teacherName));
    plans.forEach(p => p.teacherId && teachers.add(p.teacherId));
    protas.forEach(p => p.teacherId && teachers.add(p.teacherId));
    promes.forEach(p => p.teacherId && teachers.add(p.teacherId));
    tps.forEach(p => p.teacherId && teachers.add(p.teacherId));
    atps.forEach(p => p.teacherId && teachers.add(p.teacherId));
    kktps.forEach(p => p.teacherId && teachers.add(p.teacherId));
    modules.forEach(p => p.teacherId && teachers.add(p.teacherId));
    return Array.from(teachers).sort();
  };

  const uniqueTeachers = getAllTeachers();

  // 2. Build Checklist Data
  const teacherChecklist = uniqueTeachers.map(teacher => {
    return {
      name: teacher,
      prota: protas.filter(p => p.teacherId === teacher).length,
      promes: promes.filter(p => p.teacherId === teacher).length,
      tp: tps.filter(p => p.teacherId === teacher).length,
      atp: atps.filter(p => p.teacherId === teacher).length,
      kktp: kktps.filter(p => p.teacherId === teacher).length,
      modul: modules.filter(p => p.teacherId === teacher).length,
      plan: plans.filter(p => p.teacherId === teacher).length,
      journal: journals.filter(j => j.teacherName === teacher).length,
    };
  }).filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleExportRecap = () => {
    const exportData = teacherChecklist.map(t => ({
      "Nama Guru": t.name,
      "Prota": t.prota > 0 ? "✓" : "-",
      "Promes": t.promes > 0 ? "✓" : "-",
      "TP": t.tp > 0 ? "✓" : "-",
      "ATP": t.atp > 0 ? "✓" : "-",
      "KKTP": t.kktp > 0 ? "✓" : "-",
      "Modul Ajar": t.modul > 0 ? "✓" : "-",
      "Rencana Harian": t.plan,
      "Jurnal Mengajar": t.journal
    }));
    exportToExcel(exportData, "Rekap_Kelengkapan_Administrasi_Guru");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase flex items-center gap-3">
              <Shield className="text-teal-600" /> Admin Control
            </h1>
            <p className="text-slate-500 font-medium italic">"Pusat kendali dan rekapitulasi sistem."</p>
          </div>
        </div>
        <div className="flex gap-3">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleRestore} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2"
          >
            <Upload size={20} className="text-cyan-700" />
            Restore Data
          </button>
          <button 
            onClick={handleBackup}
            className="px-6 py-3 bg-teal-600 text-white rounded-2xl font-bold shadow-lg shadow-teal-100 hover:bg-teal-700 transition-all flex items-center gap-2"
          >
            <Database size={20} />
            Backup Full Data
          </button>
        </div>
      </div>

      {/* REKAP KELENGKAPAN ADMINISTRASI (CHECKLIST) */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm p-8">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                  <FileText size={24} />
              </div>
              <div>
                  <h2 className="text-xl font-bold text-slate-900">Rekap Kelengkapan Administrasi</h2>
                  <p className="text-sm text-slate-500">Monitoring kelengkapan dokumen pembelajaran guru.</p>
              </div>
            </div>
            <div className="flex gap-3">
               <div className="relative">
                  <input 
                     type="text" 
                     placeholder="Cari nama guru..." 
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     className="pl-10 pr-4 py-2.5 bg-slate-50 border-none rounded-2xl text-sm font-bold w-full md:w-64 focus:ring-2 focus:ring-indigo-500"
                  />
                  <Search className="absolute left-3 top-3 text-slate-400" size={16} />
               </div>
               <button 
                  onClick={handleExportRecap}
                  className="px-4 py-2.5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-200"
               >
                  <Download size={18} />
                  Export Excel
               </button>
            </div>
         </div>

         <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left">
               <thead>
                  <tr className="bg-slate-50 text-slate-500">
                     <th className="px-6 py-4 text-xs font-black uppercase tracking-widest sticky left-0 bg-slate-50 z-10">Nama Guru</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Prota</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Promes</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">TP</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">ATP</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">KKTP</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Modul</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Rencana</th>
                     <th className="px-4 py-4 text-xs font-black uppercase tracking-widest text-center">Jurnal</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  {teacherChecklist.length > 0 ? (
                    teacherChecklist.map((t, idx) => (
                      <tr key={idx} className="hover:bg-indigo-50/30 transition-colors">
                         <td className="px-6 py-4 sticky left-0 bg-white z-10 font-bold text-slate-800 border-r border-slate-100">
                            {t.name}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.prota > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.promes > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.tp > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.atp > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.kktp > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            {t.modul > 0 ? <CheckCircle2 size={18} className="mx-auto text-emerald-500" /> : <XCircle size={18} className="mx-auto text-slate-200" />}
                         </td>
                         <td className="px-4 py-4 text-center">
                            <span className={`px-2 py-1 rounded-lg text-xs font-bold ${t.plan > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{t.plan}</span>
                         </td>
                         <td className="px-4 py-4 text-center">
                            <span className={`px-2 py-1 rounded-lg text-xs font-bold ${t.journal > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>{t.journal}</span>
                         </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                       <td colSpan={9} className="px-6 py-12 text-center text-slate-400">
                          <UserCheck size={32} className="mx-auto mb-2 opacity-50" />
                          <p className="text-sm font-bold">Belum ada data guru yang ditemukan.</p>
                       </td>
                    </tr>
                  )}
               </tbody>
            </table>
         </div>
      </div>

      {/* REKAPITULASI RENCANA HARIAN */}
      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm p-8">
         <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-2xl flex items-center justify-center">
               <PieChart size={24} />
            </div>
            <div>
               <h2 className="text-xl font-bold text-slate-900">Analisis Rencana Pembelajaran</h2>
               <p className="text-sm text-slate-500">Rekapitulasi ketepatan waktu pelaksanaan rencana harian guru.</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-teal-50 rounded-[2rem] border border-teal-100 relative overflow-hidden group">
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-xs font-black text-teal-400 uppercase tracking-widest">Tepat Waktu (0)</span>
                     <span className="px-3 py-1 bg-white rounded-full text-[10px] font-bold text-teal-600 shadow-sm">{getPercentage(stats.sesuai)}%</span>
                  </div>
                  <h3 className="text-4xl font-black text-teal-900 mb-1">{stats.sesuai}</h3>
                  <p className="text-xs font-bold text-teal-400">Rencana Terlaksana</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-teal-500/10 rounded-full group-hover:scale-110 transition-transform"></div>
            </div>

            <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100 relative overflow-hidden group">
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-xs font-black text-emerald-400 uppercase tracking-widest">Waktu Lebih (+)</span>
                     <span className="px-3 py-1 bg-white rounded-full text-[10px] font-bold text-emerald-600 shadow-sm">{getPercentage(stats.lebih)}%</span>
                  </div>
                  <h3 className="text-4xl font-black text-emerald-900 mb-1">{stats.lebih}</h3>
                  <p className="text-xs font-bold text-emerald-400">Rencana Terlaksana</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-emerald-500/10 rounded-full group-hover:scale-110 transition-transform"></div>
            </div>

            <div className="p-6 bg-rose-50 rounded-[2rem] border border-rose-100 relative overflow-hidden group">
               <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                     <span className="text-xs font-black text-rose-400 uppercase tracking-widest">Waktu Kurang (-)</span>
                     <span className="px-3 py-1 bg-white rounded-full text-[10px] font-bold text-rose-600 shadow-sm">{getPercentage(stats.kurang)}%</span>
                  </div>
                  <h3 className="text-4xl font-black text-rose-900 mb-1">{stats.kurang}</h3>
                  <p className="text-xs font-bold text-rose-400">Rencana Terlaksana</p>
               </div>
               <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-rose-500/10 rounded-full group-hover:scale-110 transition-transform"></div>
            </div>
         </div>
      </div>

      <div className="text-center py-12">
        <Rocket size={40} className="mx-auto text-slate-300 mb-4" />
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em]">Sistem Digitalisasi Sekolah • v1.0</p>
      </div>
    </motion.div>
  );
};

export default AdminPanel;
