import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, FilePlus, FolderOpen, Settings, Search, Plus, 
  Bell, User, FileText, AlertCircle, Layers, ChevronRight,
  BookOpen, HelpCircle, FileCode, ShieldCheck, Sparkles
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // All Components & Search Dynamic States
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState(''); 
  const [stats, setStats] = useState({ totalBrds: 0, gapsDetected: 0, activeProjects: 0 });
  const [recentProjects, setRecentProjects] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  // REAL ENDPOINTS CONNECTED: Database query handle stats and metadata lists load
  useEffect(() => {
    const fetchAllDashboardData = async () => {
      try {
        const statsRes = await fetch('http://localhost:4000/api/projects/stats');
        const listRes = await fetch('http://localhost:4000/api/projects');
        
        if (statsRes.ok && listRes.ok) {
          const statsData = await statsRes.json();
          const listData = await listRes.json();
          
          setStats({
            totalBrds: statsData.totalBrds || 0,
            gapsDetected: statsData.gapsDetected || 0,
            activeProjects: statsData.activeProjects || 0
          });
          setRecentProjects(listData || []);
          setSavedProjects(listData || []); 
        }
      } catch (err) {
        console.error("Backend database tracking sync failed:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllDashboardData();
  }, []);

  // ➕ Live Prompt Trigger Handler to Add a New Project into MongoDB Table (Auth Locked)
  const handleAddNewProjectClick = async () => {
    // 🚀 FIXED: Upgraded authentication token tracking directly to sessionStorage for browser tab auto-logout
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
        navigate('/workspace', { state: { projectId: createdProject._id || createdProject.id } });
      } else {
        alert("Server project parameters pipeline save failure!");
      }
    } catch (err) {
      console.error("Project controller mapping link fail:", err);
      navigate('/workspace'); 
    }
  };

  const filteredProjects = recentProjects.filter(project =>
    project.name && project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <div className="flex min-h-screen bg-[#040e1f] text-slate-200 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 flex flex-col fixed h-full bg-[#081425]">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">DraftForge AI</h1>
            <span className="text-xs text-slate-500">v2.4.0-stable</span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <button 
            onClick={() => setActiveMenu('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeMenu === 'dashboard' ? 'bg-[#10b98120] text-[#10b981]' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          
          <button 
            onClick={() => {
              // 🚀 FIXED: Session token verification guard maps access token layout dynamically
              const token = sessionStorage.getItem('df_token');
              if (!token) {
                alert("Please login first to access the workspace editor!");
                return navigate('/login');
              }
              navigate('/workspace', { state: { projectId: null } });
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-slate-800 hover:text-slate-100 rounded-xl transition-colors"
          >
            <FilePlus className="w-5 h-5" />
            New BRD
          </button>
          
          <button 
            onClick={() => setActiveMenu('saved')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeMenu === 'saved' ? 'bg-[#10b98120] text-[#10b981]' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
          >
            <FolderOpen className="w-5 h-5" />
            Saved Projects
          </button>
          <button 
            onClick={() => setActiveMenu('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeMenu === 'settings' ? 'bg-[#10b98120] text-[#10b981]' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </nav>

        <div className="p-4 mt-auto space-y-4">
          <button className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-sm font-medium border border-slate-700 transition-all">
            Upgrade Plan
          </button>
          <div className="space-y-1">
            <button 
              onClick={() => setActiveMenu('docs')}
              className={`w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors ${activeMenu === 'docs' ? 'text-[#10b981]' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <BookOpen className="w-4 h-4" />
              Documentation
            </button>
            <button 
              onClick={() => alert("Connecting to backend live support socket...")}
              className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 hover:text-slate-300 text-sm transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Support
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Top Header Controls Bar */}
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-[#040e1f]/80 backdrop-blur-md sticky top-0 z-50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search projects or models..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full bg-[#111c2d] border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleAddNewProjectClick} 
              className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
            <div className="h-6 w-[1px] bg-slate-800 mx-2"></div>
            <button className="p-2 text-slate-400 hover:text-white transition-colors relative">
              <Bell className="w-5 h-5" />
            </button>
            <button 
              onClick={() => navigate('/login')} 
              className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700 hover:text-white hover:border-slate-500 relative z-50 transition-colors cursor-pointer"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </header>
        <div className="p-8 max-w-7xl mx-auto">
          {loading ? (
            <div className="text-slate-500 animate-pulse text-sm">Synchronizing DraftForge modules...</div>
          ) : (
            <>
              {/* 1. VIEW: MAIN DASHBOARD */}
              {activeMenu === 'dashboard' && (
                <>
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-white mb-2">Welcome back, Developer</h2>
                    <p className="text-slate-400">Here's a summary of your AI-driven drafting activity.</p>
                  </div>

                  {/* Dynamic Stats Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    {[
                      { label: 'TOTAL BRDs GENERATED', value: stats.totalBrds, icon: FileText, color: 'text-blue-400' },
                      { label: 'GAPS DETECTED', value: stats.gapsDetected, icon: AlertCircle, color: 'text-emerald-400' },
                      { label: 'ACTIVE PROJECTS', value: stats.activeProjects, icon: Layers, color: 'text-slate-400' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-[#111c2d] border border-slate-800 p-6 rounded-2xl relative overflow-hidden group hover:border-slate-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">{stat.label}</span>
                        </div>
                        <div className="flex items-baseline gap-3">
                          <span className="text-4xl font-bold text-white">{stat.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Filtered Dynamic Table Output */}
                  <div className="mb-10">
                    <h3 className="text-xl font-bold text-white mb-4 px-2">Recent Projects</h3>
                    <div className="bg-[#111c2d] border border-slate-800 rounded-2xl overflow-hidden">
                      {filteredProjects.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 text-sm">Koi project match nahi hua!</div>
                      ) : (
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-800 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
                              <th className="px-6 py-4">Project Name</th>
                              <th className="px-6 py-4">Date Created</th>
                              <th className="px-6 py-4">Status</th>
                              <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/50">
                            {filteredProjects.map((project, i) => (
                              <tr key={i} className="group hover:bg-slate-800/30 transition-colors">
                                <td className="px-6 py-5 font-medium text-slate-200">{project.name}</td>
                                <td className="px-6 py-5 text-sm text-slate-400">{project.date || new Date().toLocaleDateString()}</td>
                                <td className="px-6 py-5">
                                  <span className={`text-[11px] px-3 py-1 rounded-full border flex items-center w-fit gap-1.5 font-medium
                                    ${project.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                                      project.status === 'Action Required' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 
                                      'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
                                    {project.status || "Draft"}
                                  </span>
                                </td>
                                <td className="px-6 py-5 text-right">
                                  <button 
                                    onClick={() => {
                                      // 🚀 FIXED: Upgraded authentication tracking directly to sessionStorage to handle open history clicks
                                      const token = sessionStorage.getItem('df_token');
                                      if (!token) {
                                        alert("Please login first to view saved workspace documents!");
                                        return navigate('/login');
                                      }
                                      navigate('/workspace', { state: { projectId: project._id || project.id } });
                                    }} 
                                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-1.5 rounded-lg text-xs font-bold transition-all"
                                  >
                                    Open
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* 2. VIEW: SAVED PROJECTS FROM SERVER */}
              {activeMenu === 'saved' && (
                <div className="animate-in fade-in duration-300">
                  <h2 className="text-3xl font-bold text-white mb-6">Saved Projects Database</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedProjects.length === 0 ? (
                      <p className="text-slate-500 text-sm px-2">No saved projects found on server.</p>
                    ) : (
                      savedProjects.map((p, idx) => (
                        <div key={idx} className="bg-[#111c2d] border border-slate-800 p-6 rounded-xl hover:border-slate-700 transition-colors">
                          <h4 className="font-bold text-white text-lg mb-1">{p.name}</h4>
                          <p className="text-xs text-slate-500">Last Modified: {p.date || "Just now"}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 3. VIEW: DOCUMENTATION MODULE */}
              {activeMenu === 'docs' && (
                <div className="animate-in fade-in duration-300">
                  <h2 className="text-3xl font-bold text-white mb-6">Platform Documentation</h2>
                  <div className="space-y-4">
                    <div className="p-6 bg-[#111c2d] border border-slate-800 rounded-xl">
                      <h4 className="font-bold text-white mb-2">1. System Setup Guide</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">Connect backend endpoints to populate dynamic tables synchronously.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. VIEW: SETTINGS MODULE */}
              {activeMenu === 'settings' && (
                <div className="animate-in fade-in duration-300 bg-[#111c2d] border border-slate-800 p-8 rounded-2xl">
                  <h2 className="text-3xl font-bold text-white mb-4">Workspace Settings</h2>
                  <p className="text-slate-400 text-sm mb-6">Backend synchronization schema details:</p>
                  <div className="p-4 bg-slate-800/40 rounded-lg text-xs font-mono text-slate-400 border border-slate-700/60">
                    ROUTING_TARGET = http://localhost:4000/api/projects
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
