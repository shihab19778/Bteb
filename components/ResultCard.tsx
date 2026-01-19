
import React from 'react';
import { StudentData, SemesterResult } from '../types';

interface ResultCardProps {
  student: StudentData;
}

export const ResultCard: React.FC<ResultCardProps> = ({ student }) => {
  const latestResult = student.results[student.results.length - 1];
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Student Profile Summary */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-indigo-600 px-6 py-8 text-white relative">
          <div className="relative z-10">
            <h2 className="text-3xl font-bold mb-1">{student.name}</h2>
            <p className="text-indigo-100 uppercase tracking-wider text-sm font-medium">{student.department}</p>
          </div>
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
             <i className="fas fa-id-card text-8xl"></i>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100">
          <div className="p-4 text-center">
            <p className="text-xs text-slate-500 uppercase font-semibold">Roll Number</p>
            <p className="text-lg font-bold text-slate-800">{student.roll}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-slate-500 uppercase font-semibold">Registration</p>
            <p className="text-lg font-bold text-slate-800">{student.registration}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-slate-500 uppercase font-semibold">Latest GPA</p>
            <p className="text-lg font-bold text-indigo-600">{latestResult?.gpa || 'N/A'}</p>
          </div>
          <div className="p-4 text-center">
            <p className="text-xs text-slate-500 uppercase font-semibold">Overall CGPA</p>
            <p className="text-lg font-bold text-emerald-600">{student.cgpa.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Semester Wise History */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-800 px-2">Semester-wise Results</h3>
        {student.results.map((res, idx) => (
          <div key={idx} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-indigo-600 font-bold">{res.semester} Semester</span>
                <span className="text-slate-400 mx-2">•</span>
                <span className="text-slate-600 text-sm">Exam Year: {res.examYear}</span>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${res.status === 'Passed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                {res.status}
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {res.subjects.map((sub, sIdx) => (
                  <div key={sIdx} className={`p-3 rounded-lg border ${sub.isReferred ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-white'} flex justify-between items-center`}>
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-mono">{sub.code}</span>
                      <span className={`font-semibold ${sub.isReferred ? 'text-red-700' : 'text-slate-700'}`}>Subject {sub.code}</span>
                    </div>
                    <div className={`h-10 w-10 flex items-center justify-center rounded-md font-bold text-lg ${sub.isReferred ? 'bg-red-200 text-red-800' : 'bg-indigo-100 text-indigo-700'}`}>
                      {sub.grade}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 flex justify-between items-center pt-4 border-t border-slate-100">
                <p className="text-slate-500 text-sm">Total Subjects: {res.subjects.length}</p>
                <div className="flex items-center gap-2">
                   <p className="text-slate-500 font-medium">Semester GPA:</p>
                   <p className="text-2xl font-black text-slate-800">{res.gpa.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
