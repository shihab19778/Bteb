
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ResultCard } from './components/ResultCard';
import { AdminPanel } from './components/AdminPanel';
import { StudentData, UserRole, SemesterResult } from './types';

// Initial dummy data for demonstration
const MOCK_DATA: StudentData[] = [
  {
    roll: "123456",
    registration: "987654321",
    name: "Mahmudul Hasan",
    department: "Computer Technology",
    cgpa: 3.75,
    results: [
      {
        id: "1",
        semester: "1st",
        examYear: "2023",
        gpa: 3.82,
        status: "Passed",
        subjects: [
          { code: "66611", grade: "A+", isReferred: false },
          { code: "66612", grade: "A", isReferred: false },
          { code: "66711", grade: "A-", isReferred: false }
        ]
      },
      {
        id: "2",
        semester: "2nd",
        examYear: "2024",
        gpa: 3.68,
        status: "Referred",
        subjects: [
          { code: "66621", grade: "A", isReferred: false },
          { code: "66622", grade: "F", isReferred: true },
          { code: "66623", grade: "B", isReferred: false }
        ]
      }
    ]
  }
];

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [students, setStudents] = useState<StudentData[]>([]);
  const [searchRoll, setSearchRoll] = useState("");
  const [foundStudent, setFoundStudent] = useState<StudentData | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    // Load local storage data if exists
    const saved = localStorage.getItem('bteb_data');
    if (saved) {
      setStudents(JSON.parse(saved));
    } else {
      setStudents(MOCK_DATA);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchRoll) return;
    
    setIsSearching(true);
    setTimeout(() => {
      const result = students.find(s => s.roll === searchRoll);
      setFoundStudent(result || null);
      setIsSearching(false);
      if (!result) alert("Student record not found. Please double-check the roll number.");
    }, 800);
  };

  const handleAdminData = (newData: any[]) => {
    setStudents(prev => {
      const updated = [...prev];
      newData.forEach(item => {
        const existingIdx = updated.findIndex(s => s.roll === item.roll);
        const semesterRes: SemesterResult = {
          id: Math.random().toString(36),
          semester: item.semester,
          examYear: item.examYear,
          gpa: item.gpa,
          subjects: item.subjects,
          status: item.status
        };

        if (existingIdx > -1) {
          // Add semester result if not duplicate
          const alreadyHasSemester = updated[existingIdx].results.some(r => r.semester === item.semester);
          if (!alreadyHasSemester) {
            updated[existingIdx].results.push(semesterRes);
          }
          // Recalculate CGPA
          const sumGpa = updated[existingIdx].results.reduce((acc, curr) => acc + curr.gpa, 0);
          updated[existingIdx].cgpa = sumGpa / updated[existingIdx].results.length;
        } else {
          updated.push({
            roll: item.roll,
            registration: item.registration,
            name: item.name,
            department: item.department,
            results: [semesterRes],
            cgpa: item.gpa
          });
        }
      });
      localStorage.setItem('bteb_data', JSON.stringify(updated));
      return updated;
    });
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
            {/* Search Section */}
            <div className="text-center space-y-6">
              <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">
                Check Your <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">BTEB Results</span>
              </h1>
              <p className="text-slate-500 max-w-lg mx-auto text-lg">
                Enter your Diploma Roll number to view semester-wise results and credit history.
              </p>
              
              <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto">
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <i className="fas fa-search text-slate-400 group-focus-within:text-indigo-500 transition-colors"></i>
                  </div>
                  <input 
                    type="text" 
                    placeholder="Enter 6-digit Roll Number"
                    value={searchRoll}
                    onChange={(e) => setSearchRoll(e.target.value)}
                    className="block w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm font-medium"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSearching}
                  className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-70"
                >
                  {isSearching ? <i className="fas fa-spinner fa-spin"></i> : "Search"}
                </button>
              </form>
            </div>

            {/* Result Display */}
            {foundStudent && <ResultCard student={foundStudent} />}
            
            {!foundStudent && !isSearching && (
              <div className="flex flex-col items-center justify-center pt-10 opacity-30">
                <i className="fas fa-search-plus text-8xl text-slate-300"></i>
                <p className="mt-4 font-medium text-slate-500">Enter a roll number to fetch records</p>
              </div>
            )}
          </div>
        ) : (
          <AdminPanel onDataExtracted={handleAdminData} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-200 pt-10 pb-10 text-center">
        <p className="text-slate-400 text-sm">
          &copy; {new Date().getFullYear()} Bangladesh Technical Education Board (BTEB) Result Portal.
        </p>
        <div className="mt-2 flex justify-center gap-4 text-xs text-slate-400 font-medium">
          <a href="#" className="hover:text-indigo-600">Privacy Policy</a>
          <a href="#" className="hover:text-indigo-600">Contact Support</a>
          <a href="#" className="hover:text-indigo-600">Official Website</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
