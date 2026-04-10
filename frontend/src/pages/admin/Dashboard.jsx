import { useState, useEffect } from 'react';
import { Home, Users, Calendar, BarChart2, Settings, Plus, X, Loader, Trash2, PieChart as PieIcon, TrendingUp, Search } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';

const NAV = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'users', label: 'Manage Users', icon: Users },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
];

const COLORS = ['#3b82f6', '#a78bfa', '#34d399', '#f97316', '#f43f5e'];
const Badge = ({ role }) => {
  const map = { admin: 'bg-red-500/20 text-red-400', doctor: 'bg-blue-500/20 text-blue-400', pharmacist: 'bg-purple-500/20 text-purple-400', patient: 'bg-green-500/20 text-green-400' };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[role] || 'bg-slate-500/20 text-slate-400'}`}>{role}</span>;
};

// ─── Add User Modal ───────────────────────────────────────────────────────────
function AddUserModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient', phone: '', specialization: '', department: '' });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { const { data } = await api.post('/auth/register', form); toast.success(`${data.name} added! ${data.userID ? `Staff ID: ${data.userID}` : ''}`); onSuccess(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-3xl p-8 w-full max-w-md border border-white/10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Add New User</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="input-field">
            {['patient','doctor','pharmacist','admin'].map(r => <option key={r} value={r} className="capitalize">{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
          </select>
          <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="Full Name" className="input-field" />
          {form.role === 'patient' && <input value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required type="email" placeholder="Email" className="input-field" />}
          <input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="Phone" className="input-field" />
          {form.role === 'doctor' && <>
            <input value={form.specialization} onChange={e => setForm(p => ({ ...p, specialization: e.target.value }))} placeholder="Specialization" className="input-field" />
            <input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="Department" className="input-field" />
          </>}
          <input value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required type="password" placeholder="Password" className="input-field" />
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {loading ? 'Adding...' : 'Add User'}
          </button>
        </form>
      </div>
    </div>
  );
}

const CUSTOM_TOOLTIP = ({ active, payload, label }) => active && payload?.length ? (
  <div className="glass rounded-xl p-3 border border-white/10 text-sm">
    <p className="text-slate-300 mb-1">{label}</p>
    {payload.map((p, i) => <p key={i} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
  </div>
) : null;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [bills, setBills] = useState([]);
  const [userStats, setUserStats] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [filterRole, setFilterRole] = useState('');
  const [revenueStats, setRevenueStats] = useState({ totalRevenue: 0, dailyStats: [], specificDateRevenue: 0 });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const fetchAll = () => {
    api.get('/users').then(r => setUsers(r.data)).catch(() => {});
    api.get('/appointments').then(r => setAppointments(r.data)).catch(() => {});
    api.get('/bills').then(r => setBills(r.data)).catch(() => {});
    api.get('/users/stats').then(r => setUserStats(r.data)).catch(() => {});
    api.get(`/admin/revenue?date=${selectedDate}`).then(r => setRevenueStats(r.data)).catch(() => {});
  };
  useEffect(() => { fetchAll(); }, [selectedDate]);

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try { await api.delete(`/users/${id}`); toast.success('User deleted'); fetchAll(); }
    catch { toast.error('Failed to delete'); }
  };

  const totalRevenue = bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.total, 0);

  // Chart data
  const apptByStatus = ['pending','confirmed','completed','cancelled'].map(s => ({
    name: s.charAt(0).toUpperCase()+s.slice(1),
    value: appointments.filter(a => a.status === s).length,
  }));

  const revenueByMonth = bills.filter(b => b.status === 'paid').reduce((acc, b) => {
    const month = new Date(b.paidAt || b.createdAt).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + b.total;
    return acc;
  }, {});
  const revenueData = Object.entries(revenueByMonth).map(([month, revenue]) => ({ month, revenue }));

  const filteredUsers = filterRole ? users.filter(u => u.role === filterRole) : users;

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex">
      <Sidebar navItems={NAV} activeTab={activeTab} setActiveTab={setActiveTab} />
      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onSuccess={() => { fetchAll(); setShowAdd(false); }} />}

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">

        {/* HOME */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold">🔧 Admin <span className="gradient-text">Dashboard</span></h1>
              <p className="text-slate-400">System overview and management</p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', val: users.length, icon: '👥', color: 'from-blue-600/30 to-blue-600/5' },
                { label: 'Appointments', val: appointments.length, icon: '📅', color: 'from-green-600/30 to-green-600/5' },
                { label: 'System Revenue', val: `₹${revenueStats.totalRevenue.toLocaleString()}`, icon: '💰', color: 'from-yellow-600/30 to-yellow-600/5' },
                { label: 'Doctors', val: users.filter(u => u.role === 'doctor').length, icon: '👨‍⚕️', color: 'from-purple-600/30 to-purple-600/5' },
              ].map(({ label, val, icon, color }) => (
                <div key={label} className={`stat-card bg-gradient-to-br ${color}`}>
                  <div className="text-3xl mb-2">{icon}</div>
                  <div className="text-2xl font-bold">{val}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              ))}
            </div>

            {/* Daily Revenue Selection */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1 card flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold mb-1 flex items-center gap-2 leading-none">
                    <TrendingUp className="w-5 h-5 text-green-400" /> Daily Revenue
                  </h2>
                  <p className="text-slate-400 text-xs mb-4">Select date to view income</p>
                  <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} 
                    className="input-field mb-4" />
                </div>
                <div className="bg-blue-600/10 rounded-2xl p-6 border border-blue-500/20">
                  <p className="text-slate-400 text-sm mb-1">{selectedDate === new Date().toISOString().split('T')[0] ? 'Today\'s Income' : `Income on ${selectedDate}`}</p>
                  <p className="text-4xl font-bold text-white leading-none">₹{revenueStats.specificDateRevenue.toLocaleString()}</p>
                </div>
              </div>
              
              <div className="md:col-span-2 card">
                <h2 className="text-lg font-bold mb-4">Revenue Trend (Daily)</h2>
                {revenueStats.dailyStats.length === 0 ? (
                  <div className="h-[180px] flex items-center justify-center text-slate-500 italic">No revenue data yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={revenueStats.dailyStats.slice(0, 10).reverse()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="_id" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CUSTOM_TOOLTIP />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                      <Bar dataKey="dailyRevenue" fill="#3b82f6" radius={[4,4,0,0]} name="Income (₹)" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* User Distribution */}
              <div className="card">
                <h2 className="text-lg font-bold mb-4">User Distribution</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={userStats.map(s => ({ name: s._id, value: s.count }))} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {userStats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Appointment Status */}
              <div className="card">
                <h2 className="text-lg font-bold mb-4">Appointment Status</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={apptByStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[6,6,0,0]} name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Appointments */}
            <div className="card">
              <h2 className="text-lg font-bold mb-4">Recent Appointments</h2>
              <div className="space-y-2">
                {appointments.slice(0, 6).map(a => (
                  <div key={a._id} className="flex items-center justify-between p-3 glass rounded-xl text-sm">
                    <span className="font-medium">{a.patient?.name}</span>
                    <span className="text-slate-400">→ Dr. {a.doctor?.name}</span>
                    <span className="text-slate-400 text-xs">{new Date(a.date).toLocaleDateString()}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${a.status === 'completed' ? 'bg-green-500/20 text-green-400' : a.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-blue-500/20 text-blue-400'}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">Manage Users ({filteredUsers.length})</h1>
              <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> Add User</button>
            </div>
            <div className="flex gap-2 mb-4 flex-wrap">
              {['','patient','doctor','pharmacist','admin'].map(r => (
                <button key={r} onClick={() => setFilterRole(r)}
                  className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${filterRole === r ? 'bg-blue-600 text-white' : 'glass text-slate-400 hover:text-white'}`}>
                  {r === '' ? 'All' : r.charAt(0).toUpperCase()+r.slice(1)}
                </button>
              ))}
            </div>
            <div className="glass rounded-2xl overflow-hidden border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                  <tr>{['Name','Role','Email / ID','Phone','Created','Actions'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u._id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold">{u.name?.[0]}</div>
                          <span className="font-medium">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3"><Badge role={u.role} /></td>
                      <td className="px-4 py-3 text-slate-400">{u.email || `ID: ${u.userID}`}</td>
                      <td className="px-4 py-3 text-slate-400">{u.phone || '—'}</td>
                      <td className="px-4 py-3 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => deleteUser(u._id)} className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-all">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* APPOINTMENTS */}
        {activeTab === 'appointments' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">All Appointments</h1>
            <div className="glass rounded-2xl overflow-hidden border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                  <tr>{['Patient','Doctor','Date','Time','Type','Status'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {appointments.map(a => (
                    <tr key={a._id} className="border-t border-white/5 hover:bg-white/5">
                      <td className="px-4 py-3 font-medium">{a.patient?.name}</td>
                      <td className="px-4 py-3 text-slate-400">Dr. {a.doctor?.name}</td>
                      <td className="px-4 py-3 text-slate-400">{new Date(a.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-slate-400">{a.time}</td>
                      <td className="px-4 py-3 text-slate-400 capitalize">{a.type}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs capitalize ${a.status === 'completed' ? 'bg-green-500/20 text-green-400' : a.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : a.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">📊 Analytics & Reports</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Revenue', val: `₹${totalRevenue.toLocaleString()}`, icon: '💰' },
                { label: 'Paid Bills', val: bills.filter(b => b.status === 'paid').length, icon: '✅' },
                { label: 'Pending Bills', val: bills.filter(b => b.status === 'pending').length, icon: '⏳' },
                { label: 'Completed Appts', val: appointments.filter(a => a.status === 'completed').length, icon: '🏥' },
              ].map(({ label, val, icon }) => (
                <div key={label} className="stat-card">
                  <div className="text-3xl mb-2">{icon}</div>
                  <div className="text-2xl font-bold">{val}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="card">
                <h2 className="text-lg font-bold mb-4">Revenue by Month (₹)</h2>
                {revenueData.length === 0 ? <p className="text-slate-500 text-center py-8">No paid bills yet</p> : (
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={revenueData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                      <Tooltip content={<CUSTOM_TOOLTIP />} />
                      <Line type="monotone" dataKey="revenue" stroke="#34d399" strokeWidth={2} dot={{ fill: '#34d399' }} name="Revenue (₹)" />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>

              <div className="card">
                <h2 className="text-lg font-bold mb-4">User Roles</h2>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={userStats.map(s => ({ role: s._id, count: s.count }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="role" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                    <Tooltip content={<CUSTOM_TOOLTIP />} />
                    <Bar dataKey="count" fill="#a78bfa" radius={[6,6,0,0]} name="Users" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h2 className="text-lg font-bold mb-4">Appointment Status Breakdown</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={apptByStatus} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} width={80} />
                  <Tooltip content={<CUSTOM_TOOLTIP />} />
                  <Bar dataKey="value" radius={[0,6,6,0]} name="Count">
                    {apptByStatus.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
