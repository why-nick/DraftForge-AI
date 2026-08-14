import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password || (isRegister && !formData.name)) {
      return alert("Please fill in all mandatory field requirements!");
    }

    setLoading(true);
    const endpoint = isRegister ? 'register' : 'login';

    try {
      const response = await fetch(`http://localhost:4000/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message || "Success!");
        if (!isRegister) {
          // 🚀 FIXED: Changed localStorage to sessionStorage to clear token automatically when tab closes
          sessionStorage.setItem('df_token', data.token);
          sessionStorage.setItem('df_username', data.name);
          navigate('/'); 
        } else {
          setIsRegister(false);
          setFormData({ name: '', email: '', password: '' });
        }
      } else {
        alert(`Error: ${data.message || "Invalid credentials"}`);
      }
    } catch (err) {
      console.error("Auth crash log: ", err);
      alert("Network fail! Check if server auth route is running.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#0b1326] text-slate-200 font-sans flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md bg-[#131b2e] border border-slate-800 rounded-2xl shadow-2xl p-8 relative z-10">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-sky-500/10">
            <Zap size={24} className="text-[#0b1326]" fill="currentColor" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {isRegister ? 'Create Your Account' : 'Welcome to DraftForge AI'}
          </h2>
        </div>

        <form onSubmit={handleAuthSubmit} className="space-y-5">
          {isRegister && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><User size={18} /></div>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full pl-11 pr-4 py-3 bg-[#0c1017] border border-slate-800 focus:border-sky-500 rounded-xl text-sm font-medium text-slate-200 focus:outline-none" placeholder="John Doe" />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><Mail size={18} /></div>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full pl-11 pr-4 py-3 bg-[#0c1017] border border-slate-800 focus:border-sky-500 rounded-xl text-sm font-medium text-slate-200 focus:outline-none" placeholder="name@company.com" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wide">Password</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500"><Lock size={18} /></div>
              <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleInputChange} className="w-full pl-11 pr-11 py-3 bg-[#0c1017] border border-slate-800 focus:border-sky-500 rounded-xl text-sm font-medium text-slate-200 focus:outline-none" placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full mt-2 py-3.5 bg-gradient-to-r from-sky-500 to-emerald-500 text-[#0b1326] rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all">
            {loading ? <span className="w-5 h-5 border-2 border-[#0b1326] border-t-transparent rounded-full animate-spin" /> : <> {isRegister ? 'Register Account' : 'Secure Sign In'} <ArrowRight size={16} /> </>}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800 text-center text-xs text-slate-400 font-medium">
          {isRegister ? 'Already have an account?' : "Don't have an account yet?"}{' '}
          <button type="button" onClick={() => { setIsRegister(!isRegister); setFormData({ name: '', email: '', password: '' }); }} className="text-sky-400 font-bold">
            {isRegister ? 'Sign In Here' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
