import { useState, useEffect } from 'react';
import { Home, Pill, CreditCard, Package, Plus, X, Loader, AlertTriangle, Truck, CheckCircle } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import api from '../../services/api';
import toast from 'react-hot-toast';

const NAV = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'orders', label: 'Medicine Orders', icon: Truck },
  { id: 'inventory', label: 'Inventory', icon: Pill },
  { id: 'billing', label: 'Billing', icon: CreditCard },
];

const Badge = ({ s }) => {
  const map = { pending: 'bg-yellow-500/20 text-yellow-400', completed: 'bg-green-500/20 text-green-400', paid: 'bg-green-500/20 text-green-400', cancelled: 'bg-red-500/20 text-red-400' };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${map[s] || 'bg-slate-500/20 text-slate-400'}`}>{s}</span>;
};

// ── Add Medicine Modal ────────────────────────────────────────────────────────
function AddMedicineModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', genericName: '', category: 'Tablet', manufacturer: '', quantity: '', unit: 'tablets', price: '', expiryDate: '', batchNumber: '', minStockLevel: 10 });
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await api.post('/medicines', form); toast.success('Medicine added!'); onSuccess(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-y-auto py-8">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative glass rounded-3xl p-8 w-full max-w-lg border border-white/10 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold">Add Medicine</h3>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-slate-400 mb-1 block">Name *</label><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required placeholder="Paracetamol" className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Generic Name</label><input value={form.genericName} onChange={e => setForm(p => ({ ...p, genericName: e.target.value }))} placeholder="Acetaminophen" className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Category *</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input-field text-sm py-2">
                {['Tablet','Capsule','Syrup','Injection','Ointment','Drops','Inhaler'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div><label className="text-xs text-slate-400 mb-1 block">Manufacturer</label><input value={form.manufacturer} onChange={e => setForm(p => ({ ...p, manufacturer: e.target.value }))} placeholder="Sun Pharma" className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Quantity *</label><input type="number" value={form.quantity} onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))} required placeholder="100" className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Price (₹) *</label><input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required placeholder="5.50" className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Expiry Date *</label><input type="date" value={form.expiryDate} onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value }))} required className="input-field text-sm py-2" /></div>
            <div><label className="text-xs text-slate-400 mb-1 block">Batch No.</label><input value={form.batchNumber} onChange={e => setForm(p => ({ ...p, batchNumber: e.target.value }))} placeholder="BT2024001" className="input-field text-sm py-2" /></div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {loading ? 'Adding...' : 'Add Medicine'}
          </button>
        </form>
      </div>
    </div>
  );
}



export default function PharmacistDashboard() {
  const [activeTab, setActiveTab] = useState('home');
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [bills, setBills] = useState([]);
  const [showAddMed, setShowAddMed] = useState(false);
  const [search, setSearch] = useState('');

  const fetchAll = () => {
    api.get('/prescriptions').then(r => setPrescriptions(r.data)).catch(() => {});
    api.get('/medicines').then(r => setMedicines(r.data)).catch(() => {});
    api.get('/bills').then(r => setBills(r.data)).catch(() => {});
  };
  useEffect(() => { fetchAll(); }, []);

  const handleDeliver = async (id) => {
    try {
      await api.put(`/prescriptions/${id}/deliver`);
      toast.success('Medicines marked as delivered!');
      fetchAll();
    } catch { toast.error('Failed to deliver medicines'); }
  };

  const handleAccept = async (id) => {
    try {
      await api.put(`/prescriptions/${id}/accept-order`);
      toast.success('Order accepted! You can now deliver.');
      fetchAll();
    } catch { toast.error('Failed to accept order'); }
  };


  const lowStock = medicines.filter(m => m.quantity <= m.minStockLevel);
  const filteredMeds = medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex">
      <Sidebar navItems={NAV} activeTab={activeTab} setActiveTab={setActiveTab} />
      {showAddMed && <AddMedicineModal onClose={() => setShowAddMed(false)} onSuccess={() => { fetchAll(); setShowAddMed(false); }} />}

      <main className="flex-1 p-6 md:p-8 overflow-y-auto">

        {activeTab === 'home' && (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold">💊 Pharmacy <span className="gradient-text">Dashboard</span></h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Paid Orders', val: prescriptions.filter(r => r.orderStatus === 'paid').length, icon: '💰', color: 'from-green-600/30 to-green-600/5' },
                { label: 'Low Stock Items', val: lowStock.length, icon: '⚠️', color: 'from-red-600/30 to-red-600/5' },
                { label: 'Total Medicines', val: medicines.length, icon: '💊', color: 'from-blue-600/30 to-blue-600/5' },
              ].map(({ label, val, icon, color }) => (
                <div key={label} className={`stat-card bg-gradient-to-br ${color}`}>
                  <div className="text-3xl mb-2">{icon}</div>
                  <div className="text-3xl font-bold">{val}</div>
                  <div className="text-slate-400 text-sm">{label}</div>
                </div>
              ))}
            </div>
            {lowStock.length > 0 && (
              <div className="card border border-red-500/30 bg-red-500/5">
                <div className="flex items-center gap-2 mb-3 text-red-400 font-semibold"><AlertTriangle className="w-4 h-4" /> Low Stock Alerts</div>
                <div className="space-y-2">
                  {lowStock.map(m => (
                    <div key={m._id} className="flex justify-between items-center text-sm">
                      <span>{m.name}</span>
                      <span className="text-red-400 font-bold">{m.quantity} {m.unit} left</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}



        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Paid Medicine Orders</h1>
            <div className="space-y-4">
              {prescriptions.filter(r => ['paid', 'accepted-order'].includes(r.orderStatus)).length === 0 ? (
                <div className="card text-center py-12 text-slate-500">
                  <Truck className="w-16 h-16 mx-auto mb-4 opacity-30" />
                  <p className="text-lg">No incoming paid orders</p>
                </div>
              ) : prescriptions.filter(r => ['paid', 'accepted-order'].includes(r.orderStatus)).map(rx => (
                <div key={rx._id} className={`card border-l-4 ${rx.orderStatus === 'accepted-order' ? 'border-blue-500' : 'border-green-500'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-bold text-lg">{rx.patient?.name}</p>
                      <p className="text-slate-400 text-sm">{new Date(rx.createdAt).toLocaleDateString()} • {rx.patient?.phone}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${rx.orderStatus === 'accepted-order' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                        {rx.orderStatus === 'accepted-order' ? '🛒 Accepted' : '💰 Paid Order'}
                      </span>
                    </div>
                    {rx.orderStatus === 'paid' ? (
                      <button onClick={() => handleAccept(rx._id)} className="btn-primary flex items-center gap-2 bg-blue-600 hover:bg-blue-700 border-blue-500">
                         <CheckCircle className="w-4 h-4" /> Accept Order
                      </button>
                    ) : (
                      <button onClick={() => handleDeliver(rx._id)} className="btn-primary flex items-center gap-2">
                         <Truck className="w-4 h-4" /> Deliver Medicines
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {rx.medicines?.map((m, i) => (
                      <div key={i} className="glass rounded-xl p-2 text-xs border border-white/5">
                        <p className="font-bold text-blue-300">{m.name}</p>
                        <p className="text-slate-400 text-[10px]">{m.dosage} • {m.duration}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            
            <h2 className="text-xl font-bold mt-10 mb-6">Recent Deliveries</h2>
            <div className="space-y-3">
              {prescriptions.filter(r => r.orderStatus === 'delivered').slice(0, 5).map(rx => (
                <div key={rx._id} className="card flex items-center justify-between opacity-70">
                  <div>
                    <p className="font-bold">{rx.patient?.name}</p>
                    <p className="text-slate-400 text-xs">Delivered on {new Date(rx.dispensedAt).toLocaleString()}</p>
                  </div>
                  <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold">DELIVERED</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold">Medicine Inventory</h1>
              <button onClick={() => setShowAddMed(true)} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> Add Medicine</button>
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicines..." className="input-field mb-4" />
            <div className="glass rounded-2xl overflow-hidden border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-slate-400 text-xs uppercase">
                  <tr>{['Name','Category','Qty','Price','Expiry','Status'].map(h => <th key={h} className="px-4 py-3 text-left">{h}</th>)}</tr>
                </thead>
                <tbody>
                  {filteredMeds.map(m => {
                    const expired = new Date(m.expiryDate) < new Date();
                    const low = m.quantity <= m.minStockLevel;
                    return (
                      <tr key={m._id} className="border-t border-white/5 hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 font-medium">{m.name}</td>
                        <td className="px-4 py-3 text-slate-400">{m.category}</td>
                        <td className={`px-4 py-3 font-bold ${low ? 'text-red-400' : 'text-green-400'}`}>{m.quantity}</td>
                        <td className="px-4 py-3 text-slate-300">₹{m.price}</td>
                        <td className={`px-4 py-3 ${expired ? 'text-red-400' : 'text-slate-400'}`}>{new Date(m.expiryDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          {expired ? <Badge s="cancelled" /> : low ? <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full">Low Stock</span> : <Badge s="completed" />}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'billing' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Bills</h1>
            <div className="space-y-3">
              {bills.map(b => (
                <div key={b._id} className="card flex items-center justify-between">
                  <div>
                    <p className="font-bold">{b.patient?.name}</p>
                    <p className="text-slate-400 text-sm">{new Date(b.createdAt).toLocaleDateString()} • {b.paymentMethod?.toUpperCase()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-400">₹{b.total}</p>
                    <Badge s={b.status} />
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
