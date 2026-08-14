import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; 
import ReactMarkdown from 'react-markdown'; 
import { 
  ArrowLeft, UploadCloud, FileText, AlertTriangle, CheckCircle2, 
  Download, User, Sparkles, Zap, MoreVertical, Link2, Bold, Italic
} from 'lucide-react';

const DraftForgeWorkspace = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  
  const [activeInputTab, setActiveInputTab] = useState('raw');
  const [activeOutputTab, setActiveOutputTab] = useState('brd');

  const [projectMeta, setProjectMeta] = useState({ plan: "Pro Plan", title: "DraftForge AI Project" });
  const [userInputText, setUserInputText] = useState("");
  const [generatedBrd, setGeneratedBrd] = useState(""); 
  const [conflictsList, setConflictsList] = useState([]);
  const [generating, setGenerating] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [activeProjectId, setActiveProjectId] = useState(location.state?.projectId || null);

  const getWordCount = (text) => text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  // 📄 EXPORT PDF CONTROLLER ENGINE (100% Crash-Proof High Fidelity Native Printing)
  const handleExportPDF = () => {
    if (!generatedBrd) {
      return alert("Please generate or load the AI Document before exporting!");
    }
    // Instantly triggers the system high-fidelity print manager layout wizard
    window.print();
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files) {
      setSelectedFile(e.target.files);
      alert(`Asset file "${e.target.files.name}" safely attached!`);
    }
  };
  const handleSidebarCreateProject = async () => {
    // 🚀 FIXED: Dynamic verification sync handles token through sessionStorage now
    const token = sessionStorage.getItem('df_token');
    if (!token) {
      alert("Please login first to create a new project!");
      return navigate('/login');
    }

    const pName = prompt("Apne naye project ka naam likhein:");
    if (!pName) return;

    try {
      const response = await fetch('http://localhost:4000/api/projects', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: pName,
          status: 'Draft',
          statusColor: 'slate',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
        })
      });

      if (response.ok) {
        const createdProject = await response.json();
        setActiveProjectId(createdProject._id || createdProject.id);
        setProjectMeta({ plan: "Pro Plan", title: createdProject.name || pName });
        setUserInputText(""); setSelectedFile(null); setGeneratedBrd(""); setConflictsList([]);
        alert(`Project "${pName}" successfully created and active!`);
      } else { alert("Server project save configuration error!"); }
    } catch (err) { console.error("Sidebar project runtime allocation failed:", err); }
  };

  useEffect(() => {
    const fetchExistingProjectData = async () => {
      if (activeProjectId) {
        try {
          const response = await fetch(`http://localhost:4000/api/documents/${activeProjectId}`);
          if (response.ok) {
            const data = await response.json();
            if (data.rawText) setUserInputText(data.rawText);
            const storedBrd = data.introduction || data.brdOutput || data.text || data.brd || "";
            setGeneratedBrd(storedBrd);
            if (data.conflicts) setConflictsList(data.conflicts);
            setProjectMeta(prev => ({ ...prev, title: data.projectName || "Saved Draft Project" }));
          }
        } catch (err) { console.error("Saved data recovery failed:", err); }
      }
    };
    fetchExistingProjectData();
  }, [activeProjectId]);

  const handleGenerateBRD = async () => {
    if (activeInputTab === 'raw' && !userInputText.trim()) return alert("Raw Text box khali hai!");
    if (activeInputTab === 'upload' && !selectedFile) return alert("Pehle koi document upload karein!");
    
    setGenerating(true); setActiveOutputTab('brd');
    try {
      const formData = new FormData();
      formData.append('projectId', activeProjectId || '653a1f8c2b4d5e6f7a8b9c0d'); 
      if (activeInputTab === 'upload' && selectedFile) {
        formData.append('file', selectedFile);
        formData.append('rawText', `Uploaded Document: ${selectedFile.name}`);
      } else { formData.append('rawText', userInputText); }

      const response = await fetch('http://localhost:4000/api/documents/generate', { method: 'POST', body: formData });
      if (response.ok) {
        const data = await response.json();
        setGeneratedBrd(data.brdOutput || data.text || data.output || data.brd || ""); 
        setConflictsList(data.gapsAndConflicts || data.conflicts || []);
      } else { alert("Backend server error code: " + response.status); }
    } catch (err) { alert("Network response fail!"); } finally { setGenerating(false); }
  };
  return (
    <div className="min-h-screen bg-[#0b1326] text-slate-200 font-sans flex flex-col">
      <header className="h-16 border-b border-slate-800 bg-[#131b2e] flex items-center justify-between px-6 sticky top-0 z-50 print:hidden">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft size={18} /> Back to Dashboard
          </button>
          <div className="h-6 w-[1px] bg-slate-800 mx-2" />
          <h1 className="text-xl font-bold bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">{projectMeta.title}</h1>
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-all"><User size={20} /></button>
          <button onClick={handleExportPDF} className="bg-sky-500 hover:bg-sky-400 text-[#0b1326] px-5 py-2 rounded-md font-bold text-sm shadow-lg shadow-sky-500/20 transition-all active:scale-95">Export PDF</button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden print:overflow-visible">
        <aside className="w-64 border-r border-slate-800 bg-[#0b1326] flex flex-col pt-6 print:hidden">
          <div className="px-4 mb-8">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <div className="w-10 h-10 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0b1326]"><Zap size={20} fill="currentColor" /></div>
              <div>
                <p className="text-sm font-bold text-white">Workspace</p>
                <p className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold">{projectMeta.plan}</p>
              </div>
            </div>
            <button onClick={handleSidebarCreateProject} className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all"><span>+</span> New Project</button>
          </div>
          <nav className="flex-1 px-2 space-y-1">
            {[{ icon: <Sparkles size={18} />, label: 'Forge', active: true }, { icon: <FileText size={18} />, label: 'Library', active: false }, { icon: <Zap size={18} />, label: 'Models', active: false }, { icon: <MoreVertical size={18} />, label: 'Settings', active: false }].map((item) => (
              <button key={item.label} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${item.active ? 'bg-emerald-500/10 text-emerald-400 border-r-4 border-emerald-500' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`}>{item.icon}{item.label}</button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 flex overflow-hidden bg-[#060e20] print:block print:bg-white print:text-black print:overflow-visible">
          <section className="w-1/2 flex flex-col border-r border-slate-800 p-6 overflow-y-auto print:hidden">
            <div className="bg-[#131b2e] rounded-xl border border-slate-800 flex flex-col flex-1 shadow-2xl">
              <div className="flex border-b border-slate-800">
                <button onClick={() => setActiveInputTab('raw')} className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeInputTab === 'raw' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>Raw Text</button>
                <button onClick={() => setActiveInputTab('upload')} className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeInputTab === 'upload' ? 'border-sky-500 text-sky-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>File Upload</button>
              </div>
              <div className="flex-1 p-6 flex flex-col">
                {activeInputTab === 'raw' ? (
                  <div className="flex flex-col flex-1">
                    <textarea className="flex-1 bg-transparent border-none focus:ring-0 text-slate-300 resize-none font-mono text-sm leading-relaxed focus:outline-none" placeholder="Paste requirements here..." value={userInputText} onChange={(e) => setUserInputText(e.target.value)} />
                    <div className="flex items-center justify-between pt-4 border-t border-slate-800/50 mt-4">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{getWordCount(userInputText)} Words | {userInputText.length} Chars</span>
                      <div className="flex gap-4 text-slate-400"><Bold size={16} /><Italic size={16} /><Link2 size={16} /></div>
                    </div>
                  </div>
                ) : (
                  <label className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-700 rounded-xl hover:border-sky-500/50 hover:bg-sky-500/5 transition-all group cursor-pointer relative">
                    <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFileChange} className="hidden absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                    <UploadCloud size={48} className="text-slate-600 group-hover:text-sky-400 mb-4 transition-colors" />
                    <p className="text-slate-300 font-bold mb-1">{selectedFile ? `Selected: ${selectedFile.name}` : "Click to select file"}</p>
                  </label>
                )}
              </div>
            </div>
            <button onClick={handleGenerateBRD} disabled={generating} className="mt-6 w-full py-4 bg-emerald-400 hover:bg-emerald-300 text-[#0b1326] rounded-xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/10 transition-all disabled:opacity-50">
              <Sparkles size={24} className={generating ? "animate-spin" : ""} /> {generating ? "AI Generation Engine Working..." : "Generate BRD with DraftForge AI"}
            </button>
          </section>
          <section className="w-1/2 flex flex-col p-6 overflow-y-auto space-y-6 print:w-full print:block print:p-0 print:overflow-visible">
            <div className="flex items-center justify-between print:hidden">
              <div className="flex bg-[#131b2e] rounded-lg p-1 border border-slate-800">
                <button onClick={() => setActiveOutputTab('brd')} className={`px-6 py-2 text-xs font-black uppercase tracking-widest rounded-md transition-all ${activeOutputTab === 'brd' ? 'bg-sky-500 text-[#0b1326]' : 'text-slate-400 hover:text-slate-200'}`}>Generated BRD</button>
                <button onClick={() => setActiveOutputTab('alerts')} className={`px-6 py-2 text-xs font-black uppercase tracking-widest rounded-md transition-all ${activeOutputTab === 'alerts' ? 'bg-sky-500 text-[#0b1326]' : 'text-slate-400 hover:text-slate-200'}`}>Conflict & Gaps Alert</button>
              </div>
            </div>

            {/* Segment 1: Main BRD Document Block View */}
            <div className={`space-y-6 ${activeOutputTab === 'brd' ? 'block' : 'print:block hidden'}`}>
              <h2 className="text-2xl font-black text-white print:text-black print:text-3xl border-b pb-2 border-slate-800 print:border-black hidden print:block">System Specification</h2>
              
              {/* 📦 Real DOM Container Box */}
              <div id="brd-pdf-content" className="bg-[#111c2d] border border-slate-800/80 p-8 rounded-2xl shadow-xl print:bg-white print:text-black print:p-0 print:border-none print:shadow-none">
                <div className="text-base text-slate-300 leading-relaxed font-mono whitespace-pre-wrap markdown-container prose prose-invert print:prose-none print:text-black max-w-none 
                  /* 🚀 FIXED STYLE: Main Headings (H1, H2) bold white text layouts based on image feature */
                  [&_h1]:text-3xl [&_h1]:font-black [&_h1]:text-white [&_h1]:mb-6 [&_h1]:mt-4 [&_h1]:border-b [&_h1]:border-slate-800/60 [&_h1]:pb-2
                  [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-white [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:border-b [&_h2]:border-slate-800/40 [&_h2]:pb-2
                  
                  /* 🚀 FIXED STYLE: Headings inside headings (H3) colored sky accents */
                  [&_h3]:text-xl [&_h3]:font-black [&_h3]:text-sky-400 [&_h3]:mt-6 [&_h3]:mb-3
                  [&_h4]:text-lg [&_h4]:font-black [&_h4]:text-emerald-400 [&_h4]:mt-4 [&_h4]:mb-2
                  
                  /* 🚀 FIXED STYLE: Bold elements (**text**) formatted crisp bright white text highlighted tags */
                  [&_strong]:text-white [&_strong]:font-black [&_strong]:text-[15px] [&_strong]:tracking-wide [&_strong]:bg-slate-800/40 [&_strong]:px-1.5 [&_strong]:py-0.5 [&_strong]:rounded print:[&_strong]:text-black print:[&_strong]:bg-transparent
                  
                  prose-p:mb-4 prose-p:text-slate-300 prose-ul:list-disc prose-ul:pl-5 prose-li:mb-2">
                  {generatedBrd ? <ReactMarkdown>{generatedBrd}</ReactMarkdown> : <p className="text-slate-500 text-sm print:hidden">Left side wale editor me core criteria type karke document render trigger karein.</p>}
                </div>
              </div>
            </div>

            <div className="hidden print:block" style={{ pageBreakAfter: 'always' }}></div>

            {/* Segment 2: Conflicts Display Block */}
            <div className={`space-y-6 ${activeOutputTab === 'alerts' ? 'block' : 'print:block hidden'}`}>
              <h2 className="text-2xl font-black text-rose-400 print:text-black print:text-3xl border-b pb-2 border-slate-800 print:border-black">Logical Contradictions & Gaps</h2>
              <div className="bg-[#111c2d] border border-slate-800/80 p-8 rounded-2xl print:bg-white print:text-black print:p-0 print:border-none">
                <div className="w-full text-left space-y-4 max-h-[350px] overflow-y-auto pr-2 print:max-h-none print:overflow-visible">
                  {conflictsList.length === 0 ? <p className="text-slate-500 text-xs text-center print:text-left print:text-sm">No structural conflicts parsed yet.</p> : conflictsList.map((c, idx) => (
                    <div key={idx} className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl print:border-slate-300 print:bg-slate-50 print:my-4">
                      <p className="text-rose-200 font-bold text-sm mb-1 print:text-black print:text-base">{c.title}</p>
                      <div className="text-slate-400 text-xs font-mono print:text-slate-700 print:text-sm"><ReactMarkdown>{c.description}</ReactMarkdown></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body, html, #root {
            background-color: #ffffff !important;
            color: #000000 !important;
            background: #ffffff !important;
          }
          header, aside, button, .print\\:hidden {
            display: none !important;
          }
          * {
            color: #000000 !important;
            text-shadow: none !important;
            box-shadow: none !important;
          }
          #brd-pdf-content * {
            color: #000000 !important;
          }
          #brd-pdf-content h3 {
            color: #0284c7 !important; /* Sky Blue dark alternative for print readability */
          }
          #brd-pdf-content h4 {
            color: #16a34a !important; /* Emerald dark alternative for print readability */
          }
        }
      `}} />
    </div>
  );
};

export default DraftForgeWorkspace;
