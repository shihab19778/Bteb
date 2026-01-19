
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ResultCard } from './components/ResultCard';
import { AdminPanel } from './components/AdminPanel';
import { StudentData, UserRole, SemesterResult } from './types';

const STORAGE_KEY = 'bteb_portal_db_v2';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [students, setStudents] = useState<StudentData[]>([]);
  const [searchRoll, setSearchRoll] = useState("");
  const [foundStudent, setFoundStudent] = useState<StudentData | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Load "Database" on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setStudents(parsed);
      } catch (e) {
        console.error("Corrupt database found.");
      }
    }
  }, []);

  // Persistent storage sync
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRoll = searchRoll.trim();
    if (!cleanRoll) return;
    
    setIsSearching(true);
    setFoundStudent(null);

    setTimeout(() => {
      const result = students.find(s => s.roll === cleanRoll);
      setFoundStudent(result || null);
      setIsSearching(false);
      
      if (!result) {
        alert(`No records found for Roll: ${cleanRoll}.`);
      }
    }, 500);
  };

  const handleAdminData = (newData: any[]) => {
    setStudents(prev => {
      const updated = [...prev];
      
      newData.forEach(item => {
        const existingIdx = updated.findIndex(s => s.roll === item.roll);
        
        const newSemesterResult: SemesterResult = {
          id: `res-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          semester: item.semester,
          examYear: item.examYear,
          gpa: item.gpa,
          subjects: item.subjects || [],
          status: item.status || (item.gpa > 0 ? 'Passed' : 'Referred')
        };

        if (existingIdx > -1) {
          const student = updated[existingIdx];
          const semIdx = student.results.findIndex(r => r.semester === item.semester);
          if (semIdx > -1) {
            student.results[semIdx] = newSemesterResult;
          } else {
            student.results.push(newSemesterResult);
          }
          
          const totalGpa = student.results.reduce((sum, r) => sum + r.gpa, 0);
          student.cgpa = totalGpa / student.results.length;
        } else {
          updated.push({
            roll: item.roll,
            registration: item.registration || "N/A",
            name: item.name,
            department: item.department || "General",
            results: [newSemesterResult],
            cgpa: item.gpa
          });
        }
      });

      return updated;
    });
  };

  const clearDatabase = () => {
    if (confirm("Delete ALL records and upload history?")) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('bteb_upload_history');
      setStudents([]);
      setFoundStudent(null);
      window.location.reload();
    }
  };

  const toggleRole = () => setRole(role === UserRole.ADMIN ? UserRole.STUDENT : UserRole.ADMIN);

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      <Navbar 
        isAdmin={role === UserRole.ADMIN} 
        onToggleRole={toggleRole} 
        onLogout={() => setRole(UserRole.STUDENT)}
      />

      <main className="max-w-7xl mx-auto px-4 pt-10">
        {role === UserRole.STUDENT ? (
          <div className="max-w-3xl mx-auto space-y-12">
            <div className="text-center space-y-6">
              <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
                BTEB <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">Result Portal</span>
              </h1>
              <p className="text-slate-600 max-w-lg mx-auto text-lg font-medium">
                Check your diploma results instantly.
              </p>
              
              <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="fas fa-id-card text-slate-400 group-focus-within:text-indigo-500"></i>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Enter Roll (e.g. 123456)"
                    value={searchRoll}
                    onChange={(e) => setSearchRoll(e.target.value)}
                    className="block w-full pl-11 pr-4 py-4 bg-white border-2 border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-bold placeholder:font-normal placeholder:text-slate-400 shadow-sm"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSearching}
                  className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg active:scale-95 disabled:opacity-70"
                >
                  {isSearching ? <i className="fas fa-spinner fa-spin"></i> : "Find"}
                </button>
              </form>
            </div>

            {foundStudent && <ResultCard student={foundStudent} />}
            
            {!foundStudent && !isSearching && (
              <div className="flex flex-col items-center justify-center pt-10 opacity-40 text-center">
                <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                  <i className="fas fa-user-graduate text-4xl text-slate-400"></i>
                </div>
                <p className="font-bold text-slate-500 uppercase tracking-widest text-xs">Awaiting Roll Number</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
             <div className="max-w-5xl mx-auto flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200">
                <div className="flex items-center gap-4">
                  <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold">
                    Database: {students.length} Students
                  </span>
                </div>
                <button 
                  onClick={clearDatabase}
                  className="text-red-600 text-sm font-bold hover:bg-red-50 px-4 py-2 rounded-lg transition-colors border border-red-100"
                >
                  <i className="fas fa-trash-alt mr-2"></i> Wipe Database
                </button>
             </div>
             <AdminPanel onDataExtracted={handleAdminData} />
          </div>
        )}
      </main>

      <footer className="mt-20 border-t border-slate-200 pt-10 pb-10 text-center">
        <p className="text-slate-400 text-sm font-medium">
          &copy; {new Date().getFullYear()} BTEB Student Result Information System.
        </p>
      </footer>
    </div>
  );
};

export default App;
