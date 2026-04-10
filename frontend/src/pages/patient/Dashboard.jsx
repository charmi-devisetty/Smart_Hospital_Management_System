import { useState, useEffect } from 'react';
import { Calendar, FileText, Pill, CreditCard, User, Home, Plus, X, Loader, ChevronRight, ShoppingBag } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const NAV = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
  { id: 'bills', label: 'Bills & Payment', icon: CreditCard },
  { id: 'profile', label: 'My Profile', icon: User },
];

// ── Book Appointment Modal ────────────────────────────────────────────────────
function BookModal({ onClose, onSuccess }) {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctor: '', date: '', time: '', reason: '', type: 'in-person', fee: 500 });
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Info, 2: Payment

  useEffect(() => {
    api.get('/users?role=doctor').then(r => setDoctors(r.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    if (step === 1) { setStep(2); return; }
    setLoading(true);
    try {
      await api.post('/appointments', { ...form, paymentStatus: 'Paid' });
      toast.success('Payment Successful & Appointment booked!');
      onSuccess();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-3xl p-8 w-full max-w-md border border-white/10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Book Appointment</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 ? (
            <>
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Select Doctor</label>
                <select value={form.doctor} onChange={e => setForm(p => ({ ...p, doctor: e.target.value }))} required className="input-field">
                  <option value="">Choose a doctor</option>
                  {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Date</label>
                  <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} required min={new Date().toISOString().split('T')[0]} className="input-field" />
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Time</label>
                  <input type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} required className="input-field" />
                </div>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Type</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input-field">
                  <option value="in-person">In-Person</option>
                  <option value="online">Online Consultation</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Reason</label>
                <textarea value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} required rows={3} placeholder="Describe your symptoms..." className="input-field resize-none" />
              </div>
            </>
          ) : (
            <div className="space-y-4 animate-fade-in-up">
              <div className="glass rounded-2xl p-6 border border-blue-500/30 text-center">
                <CreditCard className="w-12 h-12 mx-auto mb-3 text-blue-400" />
                <p className="text-slate-400 text-sm mb-1">Consultation Fee</p>
                <p className="text-4xl font-bold text-white mb-4">₹{form.fee}</p>
                <div className="text-left space-y-2 text-sm text-slate-400 border-t border-white/10 pt-4">
                  <div className="flex justify-between"><span>Doctor</span><span className="text-white font-medium">{doctors.find(d => d._id === form.doctor)?.name}</span></div>
                  <div className="flex justify-between"><span>Date</span><span className="text-white font-medium">{form.date} at {form.time}</span></div>
                </div>
              </div>
              <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-4 text-xs text-blue-300">
                🔒 Secure Payment Simulation. Clicking "Pay & Book" will confirm your appointment.
              </div>
            </div>
          )}
          
          <div className="flex gap-3">
            {step === 2 && (
              <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
            )}
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Loader className="w-4 h-4 animate-spin" /> : step === 1 ? <ChevronRight className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
              {loading ? 'Processing...' : step === 1 ? 'Next Step' : `Pay ₹${form.fee} & Book`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Status Badge ──────────────────────────────────────────────────────────────
const STATUS = { pending: 'bg-yellow-500/20 text-yellow-400', confirmed: 'bg-blue-500/20 text-blue-400', completed: 'bg-green-500/20 text-green-400', cancelled: 'bg-red-500/20 text-red-400', paid: 'bg-green-500/20 text-green-400' };
const Badge = ({ status }) => {
  const map = { ...STATUS, 'accepted-order': 'bg-blue-500/20 text-blue-400', 'delivered': 'bg-green-500/20 text-green-400' };
  const label = status === 'accepted-order' ? 'Accepted' : status;
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[status] || 'bg-slate-500/20 text-slate-400'}`}>{label}</span>;
};

// ── Dashboard Home ────────────────────────────────────────────────────────────
function DashboardHome({ appointments, bills, setTab }) {
  const { user } = useAuth();
  const upcoming = appointments.filter(a => a.status !== 'cancelled' && a.status !== 'completed').slice(0, 3);
  const pending = bills.filter(b => b.status === 'pending');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Good morning, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋</h1>
        <p className="text-slate-400 mt-1">Here's your health overview</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Appointments', val: appointments.length, color: 'from-blue-600/30 to-blue-600/5', icon: '📅' },
          { label: 'Upcoming', val: upcoming.length, color: 'from-green-600/30 to-green-600/5', icon: '⏰' },
          { label: 'Pending Bills', val: pending.length, color: 'from-orange-600/30 to-orange-600/5', icon: '💳' },
          { label: 'Prescriptions', val: 0, color: 'from-purple-600/30 to-purple-600/5', icon: '💊' },
        ].map(({ label, val, color, icon }) => (
          <div key={label} className={`stat-card bg-gradient-to-br ${color}`}>
            <div className="text-3xl mb-2">{icon}</div>
            <div className="text-3xl font-bold">{val}</div>
            <div className="text-slate-400 text-sm">{label}</div>
          </div>
        ))}
      </div>

      {/* Upcoming Appointments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Upcoming Appointments</h2>
          <button onClick={() => setTab('appointments')} className="text-blue-400 text-sm hover:text-blue-300">View all →</button>
        </div>
        {upcoming.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No upcoming appointments</p>
          </div>
        ) : upcoming.map(a => (
          <div key={a._id} className="flex items-center justify-between p-3 glass rounded-xl mb-2">
            <div>
              <p className="font-semibold text-sm">{a.doctor?.name}</p>
              <p className="text-slate-400 text-xs">{a.doctor?.specialization} • {new Date(a.date).toLocaleDateString()} {a.time}</p>
            </div>
            <Badge status={a.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Medicine Payment Modal ───────────────────────────────────────────────────
function MedicinePaymentModal({ rx, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const medPrice = 100;
  const total = (rx?.medicines?.length || 0) * medPrice;

  const handlePayment = async () => {
    setLoading(true);
    try {
      await api.put(`/prescriptions/${rx._id}/pay-order`);
      toast.success('Payment successful! Order sent to pharmacy.');
      onSuccess();
    } catch { toast.error('Payment failed'); }
    finally { setLoading(false); }
  };

  if (!rx) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-3xl p-8 w-full max-w-md border border-white/10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2"><CreditCard className="w-5 h-5 text-blue-400" /> Medicine Payment</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <div className="space-y-4 mb-6">
          <div className="glass rounded-xl p-4 border border-white/5 max-h-48 overflow-y-auto">
            {(rx.medicines || []).map((m, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                <span className="text-sm font-medium text-slate-200">{m.name}</span>
                <span className="text-blue-400 font-bold">₹{medPrice}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-center text-lg font-bold px-2">
            <span>Total Amount</span>
            <span className="text-green-400">₹{total}</span>
          </div>
        </div>
        <button onClick={handlePayment} disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
          {loading ? <Loader className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />}
          {loading ? 'Processing...' : `Pay ₹${total} & Order`}
        </button>
      </div>
    </div>
  );
}

// ── Symptom Checker ───────────────────────────────────────────────────────────
const symptomMap = {
  'fever chest pain shortness breath': 'Possible: Pneumonia / Heart Attack → Seek emergency care immediately',
  'headache fever stiff neck sensitivity light': 'Possible: Meningitis → Seek emergency care',
  'fever cough cold sore throat': 'Possible: Influenza / Common Cold → Rest, hydrate, consult doctor',
  'chest pain': 'Possible: Cardiac issue → Consult a Cardiologist immediately',
  'headache dizziness nausea': 'Possible: Migraine or Hypertension → Rest and consult Neurologist',
  'stomach pain vomiting diarrhea': 'Possible: Gastroenteritis → Stay hydrated, consult doctor',
  'joint pain swelling': 'Possible: Arthritis / Gout → Consult Orthopaedic specialist',
  'fatigue weight loss': 'Possible: Diabetes / Hypothyroidism → Blood tests recommended',
  'skin rash itching': 'Possible: Allergic reaction / Dermatitis → Consult Dermatologist',
};

// ── Main Patient Dashboard ────────────────────────────────────────────────────
export default function PatientDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [bills, setBills] = useState([]);
  const [showBook, setShowBook] = useState(false);
  const [selectedRx, setSelectedRx] = useState(null);
  const [symptoms, setSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const { user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', bloodGroup: '', gender: '' });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        bloodGroup: user.bloodGroup || '',
        gender: user.gender || ''
      });
    }
  }, [user]);

  const fetchAll = () => {
    api.get('/appointments').then(r => setAppointments(r.data)).catch(() => {});
    api.get('/prescriptions').then(r => setPrescriptions(r.data)).catch(() => {});
    api.get('/bills').then(r => setBills(r.data)).catch(() => {});
  };
  useEffect(() => { fetchAll(); }, []);

  const handleOrder = async (id) => {
    try {
      await api.put(`/prescriptions/${id}/order`);
      toast.success('Medicines ordered successfully!');
      fetchAll();
    } catch { toast.error('Failed to order medicines'); }
  };

  const checkSymptoms = () => {
    const lower = symptoms.toLowerCase();
    let result = 'No specific match found. Please consult a doctor for proper diagnosis.';
    for (const [keys, val] of Object.entries(symptomMap)) {
      if (keys.split(' ').some(k => lower.includes(k))) { result = val; break; }
    }
    setDiagnosis(result);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put(`/users/${user._id}`, profileForm);
      updateProfile(data);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex">
      <Sidebar navItems={NAV} activeTab={activeTab} setActiveTab={setActiveTab} />
      {showBook && <BookModal onClose={() => setShowBook(false)} onSuccess={() => { fetchAll(); setShowBook(false); }} />}
      {selectedRx && <MedicinePaymentModal rx={selectedRx} onClose={() => setSelectedRx(null)} onSuccess={() => { fetchAll(); setSelectedRx(null); }} />}

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        {/* Book Button */}
        <button onClick={() => setShowBook(true)} className="fixed bottom-6 right-6 z-40 btn-primary flex items-center gap-2 shadow-2xl shadow-blue-500/30 rounded-full px-5 py-3">
          <Plus className="w-5 h-5" /> Book Appointment
        </button>

        {/* HOME */}
        {activeTab === 'home' && <DashboardHome appointments={appointments} bills={bills} setTab={setActiveTab} />}

        {/* APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Appointments</h1>
            <div className="space-y-3">
              {appointments.length === 0 ? (
                <div className="card text-center py-12 text-slate-500">
                  <Calendar className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No appointments yet</p>
                </div>
              ) : appointments.map(a => (
                <div key={a._id} className="card flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                      {a.doctor?.name?.[0]}
                    </div>
                    <div>
                      <p className="font-bold">{a.doctor?.name}</p>
                      <p className="text-slate-400 text-sm">{a.doctor?.specialization}</p>
                      <p className="text-blue-400 text-xs mt-1">{new Date(a.date).toLocaleDateString()} at {a.time} • {a.type}</p>
                      <p className="text-slate-500 text-xs mt-0.5">Reason: {a.reason}</p>
                    </div>
                  </div>
                  <Badge status={a.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRESCRIPTIONS */}
        {activeTab === 'prescriptions' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Prescriptions</h1>
            <div className="space-y-4">
              {prescriptions.length === 0 ? (
                <div className="card text-center py-12 text-slate-500">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No prescriptions yet</p>
                </div>
              ) : prescriptions.map(rx => (
                <div key={rx._id} className="card">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-bold text-lg">Dr. {rx.doctor?.name}</p>
                      <p className="text-slate-400 text-sm">{new Date(rx.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       {rx.orderStatus === 'not-ordered' ? (
                        <button onClick={() => setSelectedRx(rx)} 
                          className="btn-primary py-1.5 px-4 text-xs flex items-center gap-2">
                          <ShoppingBag className="w-3.5 h-3.5" /> Buy Medicines
                        </button>
                      ) : (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${rx.orderStatus === 'delivered' ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {rx.orderStatus === 'delivered' ? '✓ Delivered' : '🕒 Paid Order'}
                        </span>
                      )}
                      <Badge status={rx.isDispensed ? 'completed' : 'pending'} />
                    </div>
                  </div>
                  <p className="text-slate-300 text-sm mb-3"><span className="text-slate-400">Diagnosis:</span> {rx.diagnosis}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {rx.medicines?.map((m, i) => (
                      <div key={i} className="glass rounded-xl p-3 text-sm border border-white/5">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-blue-300">{m.name}</span>
                          <span className="text-[10px] bg-white/10 px-1.5 py-0.5 rounded uppercase">{m.duration}</span>
                        </div>
                        <div className="text-slate-400 text-[11px] leading-tight">
                          {m.dosage} • {m.frequency}
                          {m.instructions && <p className="mt-1 text-slate-500 italic">"{m.instructions}"</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BILLS */}
        {activeTab === 'bills' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Bills & Payments</h1>
            <div className="space-y-3">
              {bills.length === 0 ? (
                <div className="card text-center py-12 text-slate-500">
                  <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No bills yet</p>
                </div>
              ) : bills.map(b => (
                <div key={b._id} className="card flex items-center justify-between">
                  <div>
                    <p className="font-bold">{b.appointment ? '🏥 Appointment Fee' : '💊 Medicine Bill'}</p>
                    <p className="text-slate-400 text-sm">{new Date(b.createdAt).toLocaleDateString()} • Ref: {b._id.slice(-6).toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-400">₹{b.total}</p>
                    <Badge status={b.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">My Profile</h1>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className="btn-secondary py-1.5 px-4 text-xs"
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="card">
                {isEditing ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div>
                      <label className="text-sm text-slate-400 mb-1 block">Full Name</label>
                      <input 
                        type="text" 
                        value={profileForm.name} 
                        onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 mb-1 block">Phone</label>
                      <input 
                        type="text" 
                        value={profileForm.phone} 
                        onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                        className="input-field"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Blood Group</label>
                        <select 
                          value={profileForm.bloodGroup} 
                          onChange={e => setProfileForm(p => ({ ...p, bloodGroup: e.target.value }))}
                          className="input-field"
                        >
                          <option value="">Select</option>
                          {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                            <option key={bg} value={bg}>{bg}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-sm text-slate-400 mb-1 block">Gender</label>
                        <select 
                          value={profileForm.gender} 
                          onChange={e => setProfileForm(p => ({ ...p, gender: e.target.value }))}
                          className="input-field"
                        >
                          <option value="">Select</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn-primary w-full py-2.5 mt-4">
                      Save Changes
                    </button>
                  </form>
                ) : (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-2xl font-bold">
                        {user?.name?.[0]}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{user?.name}</h2>
                        <p className="text-blue-400 capitalize">{user?.role}</p>
                      </div>
                    </div>
                    {[
                      ['Email', user?.email],
                      ['Phone', user?.phone || '—'],
                      ['Blood Group', user?.bloodGroup || '—'],
                      ['Gender', user?.gender || '—'],
                    ].map(([label, val]) => (
                      <div key={label} className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-slate-400 text-sm">{label}</span>
                        <span className="text-sm font-medium">{val}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Symptom Checker */}
              <div className="card">
                <h2 className="text-lg font-bold mb-2 flex items-center gap-2">🧠 AI Symptom Checker</h2>
                <p className="text-slate-400 text-sm mb-4">Enter your symptoms to get a preliminary assessment</p>
                <textarea value={symptoms} onChange={e => setSymptoms(e.target.value)}
                  placeholder="e.g. fever, headache, chest pain..." rows={4}
                  className="input-field resize-none mb-3" />
                <button onClick={checkSymptoms} className="btn-primary w-full mb-4">Analyse Symptoms</button>
                {diagnosis && (
                  <div className="glass rounded-xl p-4 border border-blue-500/30">
                    <p className="text-sm font-semibold text-blue-400 mb-1">Assessment:</p>
                    <p className="text-slate-300 text-sm">{diagnosis}</p>
                    <p className="text-slate-500 text-xs mt-2">⚠️ This is a preliminary check only. Always consult a doctor.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
