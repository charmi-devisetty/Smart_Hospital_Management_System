import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Eye, EyeOff, ChevronRight, ChevronLeft, Loader } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'patient', label: '🧑‍🦯 Patient', desc: 'Book appointments, view prescriptions' },
  { value: 'doctor', label: '👨‍⚕️ Doctor', desc: 'Manage patients and prescriptions' },
  { value: 'pharmacist', label: '💊 Pharmacist', desc: 'Manage medicines and billing' },
  { value: 'admin', label: '🔧 Admin', desc: 'Full system access' },
];

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    role: 'patient', name: '', email: '', password: '', confirmPassword: '',
    phone: '', gender: '', dateOfBirth: '', bloodGroup: '', address: '',
    specialization: '', qualification: '', experience: '', department: '',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const handleChange = (e) => set(e.target.name, e.target.value);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data, data.token);
      toast.success(`Welcome to Riya Hospital, ${data.name}!`);
      if (data.userID) {
        const idLabel = data.role === 'doctor' ? 'Doctor ID' : 'Staff ID';
        toast.success(`Your ${idLabel}: ${data.userID} — save it for login!`, { duration: 8000 });
      }
      navigate(`/${data.role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center px-4 py-10">
      <div className="absolute top-20 left-20 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-20 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl" />

      <div className="relative w-full max-w-lg animate-fade-in-up">
        {/* Logo */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl">Riya Hospital</span>
          </Link>
          <h1 className="text-3xl font-bold">Create Account</h1>

          {/* Steps */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {[1, 2, 3].map(s => (
              <div key={s} className={`flex items-center gap-2 ${s < 3 ? 'flex-1' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-blue-600 text-white' : 'glass text-slate-400'}`}>{s}</div>
                {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-blue-600' : 'bg-white/10'}`} />}
              </div>
            ))}
          </div>
          <p className="text-slate-400 text-sm mt-2">{['Choose Role', 'Personal Info', 'Set Password'][step - 1]}</p>
        </div>

        <div className="glass rounded-3xl p-8 border border-white/10">
          <form onSubmit={step === 3 ? handleSubmit : (e) => { e.preventDefault(); setStep(s => s + 1); }}>

            {/* STEP 1: Role */}
            {step === 1 && (
              <div className="space-y-3">
                <p className="text-slate-400 text-sm mb-4">Select your role to get started</p>
                {ROLES.map(({ value, label, desc }) => (
                  <label key={value} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${form.role === value ? 'border-blue-500 bg-blue-600/10' : 'border-white/10 hover:border-white/30'}`}>
                    <input type="radio" name="role" value={value} checked={form.role === value} onChange={handleChange} className="hidden" />
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${form.role === value ? 'border-blue-500' : 'border-slate-500'}`}>
                      {form.role === value && <div className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <div>
                      <div className="font-semibold">{label}</div>
                      <div className="text-slate-400 text-xs">{desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {/* STEP 2: Info */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Full Name *</label>
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Dr. Arjun Sharma" required className="input-field" />
                </div>
                {form.role === 'patient' && (
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Email *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@email.com" required className="input-field" />
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Phone</label>
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" className="input-field" />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Gender</label>
                    <select name="gender" value={form.gender} onChange={handleChange} className="input-field">
                      <option value="">Select</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                {form.role === 'patient' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-slate-400 mb-1 block">Date of Birth</label>
                      <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} className="input-field" />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 mb-1 block">Blood Group</label>
                      <select name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field">
                        <option value="">Select</option>
                        {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                {form.role === 'doctor' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Specialization</label>
                        <input name="specialization" value={form.specialization} onChange={handleChange} placeholder="Cardiology" className="input-field" />
                      </div>
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Department</label>
                        <input name="department" value={form.department} onChange={handleChange} placeholder="Cardiac Sciences" className="input-field" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Qualification</label>
                        <input name="qualification" value={form.qualification} onChange={handleChange} placeholder="MBBS, MD" className="input-field" />
                      </div>
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Experience (yrs)</label>
                        <input name="experience" type="number" value={form.experience} onChange={handleChange} placeholder="10" className="input-field" />
                      </div>
                    </div>
                  </>
                )}
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Address</label>
                  <input name="address" value={form.address} onChange={handleChange} placeholder="Your address" className="input-field" />
                </div>
              </div>
            )}

            {/* STEP 3: Password */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="glass rounded-xl p-4 border border-blue-500/30 text-sm text-blue-300 mb-2">
                  {form.role === 'doctor'
                    ? '🔑 A unique 4-digit Doctor ID will be auto-generated for you upon registration.'
                    : form.role !== 'patient'
                    ? '🔑 A unique 4-digit Staff ID will be auto-generated for you upon registration.'
                    : `📧 You'll login with: ${form.email}`}
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Password *</label>
                  <div className="relative">
                    <input name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={handleChange}
                      placeholder="Min 6 characters" required minLength={6} className="input-field pl-12 pr-10" />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Confirm Password *</label>
                  <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange}
                    placeholder="Repeat password" required className="input-field" />
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 mt-6">
              {step > 1 && (
                <button type="button" onClick={() => setStep(s => s - 1)}
                  className="btn-secondary flex items-center gap-2 flex-1">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              <button type="submit" disabled={loading}
                className="btn-primary flex items-center justify-center gap-2 flex-1">
                {loading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                {step < 3 ? (<>Next <ChevronRight className="w-4 h-4" /></>) : (loading ? 'Registering...' : 'Create Account')}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center text-slate-400 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-400 hover:text-blue-300 font-semibold">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
