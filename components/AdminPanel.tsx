
import React, { useState, useEffect } from 'react';
import { extractResultData } from '../services/geminiService';

interface AdminPanelProps {
  onDataExtracted: (data: any[]) => void;
}

interface UploadLog {
  filename: string;
  timestamp: string;
  count: number;
  semester: string;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onDataExtracted }) => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [uploadHistory, setUploadHistory] = useState<UploadLog[]>([]);
  
  const [formData, setFormData] = useState({
    board: 'BTEB',
    year: '2024',
    semester: '1st',
    department: 'Computer'
  });

  // Load history from local storage
  useEffect(() => {
    const savedLogs = localStorage.getItem('bteb_upload_history');
    if (savedLogs) setUploadHistory(JSON.parse(savedLogs));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      // BTEB PDFs can be very large. 40MB is a reasonable limit for complex documents.
      if (selectedFile.size > 40 * 1024 * 1024) {
        alert("File size exceeds 40MB. Please compress or split the PDF.");
        return;
      }
      setFile(selectedFile);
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
    setProgress("Analyzing PDF content...");
    
    try {
      const b64 = await toBase64(file);
      const results = await extractResultData(b64);
      
      if (!results || results.length === 0) {
        throw new Error("No student records found. The PDF might be scanned/image-only or in an unsupported layout.");
      }

      const finalData = results.map((r: any) => ({
        ...r,
        board: formData.board,
        examYear: formData.year,
        semester: formData.semester,
        department: r.department || formData.department,
        status: (r.subjects && r.subjects.some((s: any) => s.isReferred)) || r.gpa === 0 ? 'Referred' : 'Passed'
      }));

      onDataExtracted(finalData);
      
      // Log successful upload
      const newLog: UploadLog = {
        filename: file.name,
        timestamp: new Date().toLocaleString(),
        count: finalData.length,
        semester: formData.semester
      };
      const updatedHistory = [newLog, ...uploadHistory];
      setUploadHistory(updatedHistory);
      localStorage.setItem('bteb_upload_history', JSON.stringify(updatedHistory));

      setFile(null);
      alert(`Successfully processed ${finalData.length} students from ${formData.semester} semester.`);
    } catch (err: any) {
      console.error("Upload Error:", err);
      let errorMsg = "An unexpected error occurred.";
      
      // Handling the 1,000 page technical limit while suggesting a split strategy for 2,000+ pages
      if (err.message?.includes("exceeds the supported page limit") || err.status === "INVALID_ARGUMENT") {
        errorMsg = "DOCUMENT EXCEEDS API LIMIT: Although this portal supports tracking large batches, the AI engine is limited to 1,000 pages per individual request. Please split your 2,000-page document into two files (1,000 pages each) and upload them sequentially.";
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      alert(`Upload Failed: ${errorMsg}`);
    } finally {
      setLoading(false);
      setProgress("");
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Form */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-xl border border-indigo-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-indigo-600 p-3 rounded-xl text-white">
               <i className="fas fa-file-upload text-2xl"></i>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Upload Result PDF</h2>
              <p className="text-slate-500 text-sm">Process BTEB tabulation sheets into the database</p>
            </div>
          </div>

          {/* Updated Page Limit Warning Banner for 2000 page scenarios */}
          <div className="mb-6 bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 items-start">
            <i className="fas fa-info-circle text-blue-500 mt-1"></i>
            <div className="text-sm text-blue-800">
              <p className="font-bold">2,000 Page Processing Instructions:</p>
              <p>For documents up to 2,000 pages, please split them into <strong>two parts of 1,000 pages each</strong>. Upload Part 1 first, then Part 2. The system will automatically merge the data.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Exam Board</label>
              <select 
                value={formData.board}
                onChange={(e) => setFormData({...formData, board: e.target.value})}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium"
              >
                <option>BTEB (Polytechnic)</option>
                <option>BTEB (Vocational)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Exam Year</label>
              <input 
                type="number"
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: e.target.value})}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Semester</label>
              <select 
                value={formData.semester}
                onChange={(e) => setFormData({...formData, semester: e.target.value})}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium"
              >
                {[...Array(8)].map((_, i) => (
                  <option key={i} value={`${i+1}st`}>{i+1}{i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'} Semester</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Technology / Dept</label>
              <input 
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 font-medium"
                placeholder="e.g. Computer Science"
              />
            </div>
          </div>

          <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-12 text-center hover:border-indigo-400 transition-colors group cursor-pointer bg-slate-50">
            <input 
              type="file" 
              accept=".pdf"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer" 
            />
            <div className="flex flex-col items-center">
              <i className={`fas ${file ? 'fa-check-circle text-emerald-500' : 'fa-file-pdf text-slate-400'} text-6xl mb-4`}></i>
              <p className="text-slate-900 font-bold text-lg">{file ? file.name : "Choose BTEB Result PDF"}</p>
              <p className="text-slate-500 text-sm mt-1">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Support for large batches via split upload"}</p>
            </div>
          </div>

          <button 
            onClick={handleUpload}
            disabled={!file || loading}
            className={`w-full mt-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all shadow-lg ${
              loading || !file 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                <span>{progress}</span>
              </>
            ) : (
              <>
                <i className="fas fa-upload"></i>
                <span>Process Document</span>
              </>
            )}
          </button>
        </div>

        {/* History Sidebar */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col h-full">
          <div className="bg-slate-800 p-4 text-white">
            <h3 className="font-bold flex items-center gap-2">
              <i className="fas fa-history"></i>
              Upload History
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[600px]">
            {uploadHistory.length === 0 ? (
              <div className="text-center py-10 opacity-40">
                <i className="fas fa-inbox text-4xl mb-2"></i>
                <p className="text-sm">No uploads yet</p>
              </div>
            ) : (
              uploadHistory.map((log, idx) => (
                <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span className="truncate max-w-[120px] font-bold">{log.filename}</span>
                    <span className="text-indigo-600">{log.semester}</span>
                  </div>
                  <div className="text-slate-500 flex justify-between">
                    <span>{log.timestamp}</span>
                    <span className="bg-indigo-100 text-indigo-700 px-1 rounded font-bold">{log.count} records</span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-200">
             <button 
               onClick={() => { if(confirm("Clear history?")) { localStorage.removeItem('bteb_upload_history'); setUploadHistory([]); } }}
               className="w-full text-xs font-bold text-slate-400 hover:text-red-500"
             >
               Clear History
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
