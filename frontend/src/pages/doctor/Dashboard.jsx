import { useState, useEffect } from 'react';
import { Home, Calendar, FileText, Users, ClipboardList, Loader, X, Plus } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const NAV = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'patients', label: 'My Patients', icon: Users },
  { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
];

const STATUS_COLORS = { pending: 'bg-yellow-500/20 text-yellow-400', confirmed: 'bg-blue-500/20 text-blue-400', completed: 'bg-green-500/20 text-green-400', cancelled: 'bg-red-500/20 text-red-400' };
const Badge = ({ status }) => <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[status] || 'bg-slate-500/20 text-slate-400'}`}>{status}</span>;

// ── Create Prescription Modal ─────────────────────────────────────────────────
function PrescriptionModal({ appointment, onClose, onSuccess }) {
  const [form, setForm] = useState({ diagnosis: '', notes: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }] });
  const [loading, setLoading] = useState(false);

  const addMed = () => setForm(p => ({ ...p, medicines: [...p.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] }));
  const removeMed = (i) => setForm(p => ({ ...p, medicines: p.medicines.filter((_, idx) => idx !== i) }));
  const setMed = (i, k, v) => setForm(p => { const m = [...p.medicines]; m[i] = { ...m[i], [k]: v }; return { ...p, medicines: m }; });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await api.post('/prescriptions', { patient: appointment.patient._id, appointment: appointment._id, ...form });
      // Mark appointment as completed
      await api.put(`/appointments/${appointment._id}`, { status: 'completed' });
      toast.success('Prescription created!');
      onSuccess();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-y-auto py-8">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-3xl p-8 w-full max-w-2xl border border-white/10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold">Create Prescription</h3>
            <p className="text-slate-400 text-sm">Patient: {appointment.patient?.name}</p>
          </div>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Diagnosis *</label>
            <input value={form.diagnosis} onChange={e => setForm(p => ({ ...p, diagnosis: e.target.value }))} required placeholder="Primary diagnosis" className="input-field" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm text-slate-400">Medicines</label>
              <button type="button" onClick={addMed} className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300"><Plus className="w-3 h-3" /> Add</button>
            </div>
            {form.medicines.map((m, i) => (
              <div key={i} className="glass rounded-xl p-4 mb-3 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold text-blue-400">Medicine #{i + 1}</span>
                  {i > 0 && <button type="button" onClick={() => removeMed(i)}><X className="w-4 h-4 text-red-400" /></button>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[['name', 'Name *'], ['dosage', 'Dosage *'], ['frequency', 'Frequency *'], ['duration', 'Duration *']].map(([k, label]) => (
                    <div key={k}>
                      <label className="text-xs text-slate-400 mb-1 block">{label}</label>
                      <input value={m[k]} onChange={e => setMed(i, k, e.target.value)} required={k !== 'instructions'}
                        placeholder={k === 'dosage' ? '500mg' : k === 'frequency' ? 'Twice daily' : k === 'duration' ? '5 days' : ''} className="input-field text-sm py-2" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1 block">Notes</label>
            <textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} rows={2} placeholder="Additional notes..." className="input-field resize-none" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <ClipboardList className="w-4 h-4" />}
            {loading ? 'Creating...' : 'Create Prescription'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function DoctorDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [selectedAppt, setSelectedAppt] = useState(null);
  const { user } = useAuth();

  const fetchAll = () => {
    api.get('/appointments').then(r => setAppointments(r.data)).catch(() => {});
    api.get('/prescriptions').then(r => setPrescriptions(r.data)).catch(() => {});
  };
  useEffect(() => { fetchAll(); }, []);

  const updateStatus = async (id, status) => {
    try { await api.put(`/appointments/${id}`, { status }); toast.success('Updated!'); fetchAll(); }
    catch { toast.error('Failed to update'); }
  };

  const patients = [...new Map(appointments.map(a => [a.patient?._id, a.patient])).values()].filter(Boolean);
  const pendingAppts = appointments.filter(a => a.status === 'pending');
  const todayAppts = appointments.filter(a => new Date(a.date).toDateString() === new Date().toDateString());

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex">
      <Sidebar navItems={NAV} activeTab={activeTab} setActiveTab={setActiveTab} />
      {selectedAppt && <PrescriptionModal appointment={selectedAppt} onClose={() => setSelectedAppt(null)} onSuccess={() => { fetchAll(); setSelectedAppt(null); }} />}

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">

        {/* HOME */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">Dr. <span className="gradient-text">{user?.name?.split(' ').slice(1).join(' ')}</span></h1>
              <p className="text-slate-400">{user?.specialization} • {user?.department}</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Today's Appointments", val: todayAppts.length, icon: '📅', color: 'from-blue-600/30 to-blue-600/5' },
                { label: 'Pending Review', val: pendingAppts.length, icon: '⏳', color: 'from-yellow-600/30 to-yellow-600/5' },
                { label: 'Total Patients', val: patients.length, icon: '👥', color: 'from-green-600/30 to-green-600/5' },
                { label: 'Prescriptions', val: prescriptions.length, icon: '📋', color: 'from-purple-600/30 to-purple-600/5' },
              ].map(({ label, val, icon, color }) => (
                <div key={label} className={`stat-card bg-gradient-to-br ${color}`}>
                  <div className="text-3xl mb-2">{icon}</div>
                  <div className="text-3xl font-bold">{val}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <h2 className="text-lg font-bold mb-4">Today's Schedule</h2>
              {todayAppts.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No appointments today</p>
                </div>
              ) : todayAppts.map(a => (
                <div key={a._id} className="flex items-center justify-between p-4 glass rounded-xl mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-sm">{a.patient?.name?.[0]}</div>
                    <div>
                      <p className="font-semibold">{a.patient?.name}</p>
                      <p className="text-slate-400 text-xs">{a.time} • {a.reason}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={a.status} />
                    {a.status === 'pending' && (
                      <button onClick={() => updateStatus(a._id, 'confirmed')} className="text-xs bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/30 text-blue-400 px-3 py-1 rounded-lg transition-all font-bold">Accept Appointment</button>
                    )}
                    {a.status === 'confirmed' && (
                      <button onClick={() => setSelectedAppt(a)} className="text-xs bg-green-600/30 hover:bg-green-600/50 border border-green-500/30 text-green-400 px-3 py-1 rounded-lg transition-all">Prescribe</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">All Appointments</h1>
            <div className="space-y-3">
              {appointments.map(a => (
                <div key={a._id} className="card flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center font-bold">{a.patient?.name?.[0]}</div>
                    <div>
                      <p className="font-bold">{a.patient?.name}</p>
                      <p className="text-slate-400 text-sm">{new Date(a.date).toLocaleDateString()} at {a.time}</p>
                      <p className="text-slate-500 text-xs">Reason: {a.reason}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge status={a.status} />
                    {a.status === 'pending' && <button onClick={() => updateStatus(a._id, 'confirmed')} className="text-xs bg-blue-600/20 text-blue-400 border border-blue-500/30 px-3 py-1 rounded-lg font-bold">Accept Appointment</button>}
                    {a.status === 'confirmed' && <button onClick={() => setSelectedAppt(a)} className="text-xs bg-green-600/20 text-green-400 border border-green-500/30 px-3 py-1 rounded-lg">Prescribe</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PATIENTS */}
        {activeTab === 'patients' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Patients ({patients.length})</h1>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients.map(p => (
                <div key={p._id} className="card hover:-translate-y-1 transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">{p.name?.[0]}</div>
                    <div>
                      <p className="font-bold">{p.name}</p>
                      <p className="text-slate-400 text-sm">{p.email}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 space-y-1">
                    <p>Appointments: {appointments.filter(a => a.patient?._id === p._id).length}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PRESCRIPTIONS */}
        {activeTab === 'prescriptions' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Prescriptions Issued</h1>
            <div className="space-y-4">
              {prescriptions.map(rx => (
                <div key={rx._id} className="card">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold">{rx.patient?.name}</p>
                      <p className="text-slate-400 text-sm">{new Date(rx.createdAt).toLocaleDateString()}</p>
                    </div>
                    <Badge status={rx.isDispensed ? 'completed' : 'pending'} />
                  </div>
                  <p className="text-slate-300 text-sm mb-2">Diagnosis: {rx.diagnosis}</p>
                  <div className="flex flex-wrap gap-2">
                    {rx.medicines?.map((m, i) => (
                      <span key={i} className="text-xs bg-blue-600/20 text-blue-400 border border-blue-500/30 px-2 py-1 rounded-lg">{m.name} — {m.dosage}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
