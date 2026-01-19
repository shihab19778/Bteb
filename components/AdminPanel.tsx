
import React, { useState } from 'react';
import { extractResultData } from '../services/geminiService';

interface AdminPanelProps {
  onDataExtracted: (data: any[]) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onDataExtracted }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [formData, setFormData] = useState({
    board: 'BTEB',
    year: '2024',
    semester: '1st',
    department: 'Computer'
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const toBase64 = (file: File): Promise<string> => 
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = error => reject(error);
    });

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setProgress("Converting PDF to readable format...");
    
    try {
      const b64 = await toBase64(file);
      setProgress("Analyzing document structure with AI...");
      const results = await extractResultData(b64);
      
      // Merge meta info
      const finalData = results.map((r: any) => ({
        ...r,
        board: formData.board,
        examYear: formData.year,
        semester: formData.semester,
        department: r.department || formData.department,
        status: r.subjects.some((s: any) => s.isReferred) ? 'Referred' : 'Passed'
      }));

      onDataExtracted(finalData);
      setFile(null);
      alert("Success! Results extracted and synchronized.");
    } catch (err) {
      console.error(err);
      alert("Processing failed. Please ensure the PDF is a valid BTEB result sheet.");
    } finally {
      setLoading(false);
      setProgress("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-indigo-100">
        <div className="flex items-center gap-3 mb-6">
          <i className="fas fa-cloud-upload-alt text-3xl text-indigo-600"></i>
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Result PDF Upload</h2>
            <p className="text-slate-500 text-sm">Upload BTEB tabulations to auto-process student data</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Exam Board</label>
            <select 
              value={formData.board}
              onChange={(e) => setFormData({...formData, board: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option>BTEB</option>
              <option>Dhaka Polytechnic</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Exam Year</label>
            <input 
              type="text"
              value={formData.year}
              onChange={(e) => setFormData({...formData, year: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Semester</label>
            <select 
              value={formData.semester}
              onChange={(e) => setFormData({...formData, semester: e.target.value})}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option>1st</option><option>2nd</option><option>3rd</option><option>4th</option>
              <option>5th</option><option>6th</option><option>7th</option><option>8th</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Default Department</label>
            <input 
              type="text"
              value={formData.department}
              onChange={(e) => setFormData({...formData, department: e.target.value})}
              placeholder="e.g. Computer Science"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="relative border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center hover:border-indigo-400 transition-colors group cursor-pointer bg-slate-50">
          <input 
            type="file" 
            accept=".pdf"
            onChange={handleFileChange}
            className="absolute inset-0 opacity-0 cursor-pointer" 
          />
          <div className="flex flex-col items-center">
            <i className={`fas ${file ? 'fa-file-pdf text-red-500' : 'fa-folder-open text-slate-300'} text-6xl mb-4 group-hover:scale-110 transition-transform`}></i>
            <p className="text-slate-700 font-bold">{file ? file.name : "Click or drag to upload PDF"}</p>
            <p className="text-slate-400 text-sm mt-1">Maximum file size: 10MB</p>
          </div>
        </div>

        <button 
          onClick={handleUpload}
          disabled={!file || loading}
          className={`w-full mt-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
            loading || !file 
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
          }`}
        >
          {loading ? (
            <>
              <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
              <span>Processing...</span>
            </>
          ) : (
            <>
              <i className="fas fa-magic"></i>
              <span>Process Result Sheet</span>
            </>
          )}
        </button>
        
        {loading && (
          <div className="mt-4 text-center">
             <p className="text-indigo-600 font-medium animate-pulse">{progress}</p>
          </div>
        )}
      </div>
      
      {/* Sample Instructions */}
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl">
        <h4 className="text-indigo-900 font-bold mb-2 flex items-center gap-2">
          <i className="fas fa-info-circle"></i>
          Admin Notice
        </h4>
        <ul className="text-indigo-700 text-sm space-y-1 list-disc list-inside opacity-80">
          <li>Ensure PDFs are not password protected.</li>
          <li>System auto-handles multi-column student tables.</li>
          <li>Data is automatically merged with existing student records if Roll Number matches.</li>
        </ul>
      </div>
    </div>
  );
};
