import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { Heart, Brain, Stethoscope, Activity, Phone, Mail, MapPin, ChevronDown, Star, Shield, Clock, Users } from 'lucide-react';

// ── Three.js Hero Canvas ──────────────────────────────────────────────────────
// ── Three.js Global Background ───────────────────────────────────────────────
const ThreeBackground = () => {
  const mountRef = useRef(null);
  useEffect(() => {
    const w = window.innerWidth, h = window.innerHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, w / h, 0.1, 1000);
    camera.position.z = 8;

    // Particles (Molecular Nebula)
    const geo = new THREE.BufferGeometry();
    const count = 3000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 40;
      colors[i] = Math.random();
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.04, vertexColors: true, transparent: true, opacity: 0.4 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Floating Shapes (Larger spheres and geometric objects)
    const shapes = [];
    const geometries = [
      new THREE.SphereGeometry(0.8, 32, 32),
      new THREE.TorusKnotGeometry(0.5, 0.2, 100, 16),
      new THREE.OctahedronGeometry(1.2)
    ];
    const shapeMat = new THREE.MeshPhongMaterial({
      color: 0x1a6bc4,
      wireframe: true,
      opacity: 0.15,
      transparent: true,
      shininess: 100
    });

    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(geometries[i % 3], shapeMat);
      mesh.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 10);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      scene.add(mesh);
      shapes.push(mesh);
    }

    scene.add(new THREE.AmbientLight(0x404040, 2));
    const dLight = new THREE.DirectionalLight(0x60a5fa, 3);
    dLight.position.set(5, 5, 5);
    scene.add(dLight);

    const mouse = { x: 0, y: 0 };
    const scroll = { y: 0 };
    const onMouse = (e) => { mouse.x = (e.clientX / w) * 2 - 1; mouse.y = -(e.clientY / h) * 2 + 1; };
    const onScroll = () => { scroll.y = window.scrollY / h; };

    window.addEventListener('mousemove', onMouse);
    window.addEventListener('scroll', onScroll);

    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);

      // Flowy Particle Motion (Z-axis)
      const pos = points.geometry.attributes.position.array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 2] += 0.05 + scroll.y * 0.1; // Speed increases with scroll
        if (pos[i * 3 + 2] > 10) {
          pos[i * 3 + 2] = -40; // Reset to background
        }
      }
      points.geometry.attributes.position.needsUpdate = true;

      // Floating Shapes with organic drift
      shapes.forEach((s, i) => {
        s.rotation.x += 0.005;
        s.rotation.y += 0.005;
        s.position.x += Math.sin(Date.now() * 0.001 + i) * 0.01;
        s.position.y += Math.cos(Date.now() * 0.001 + i) * 0.01;

        // Horizontal flow
        s.position.x -= 0.02;
        if (s.position.x < -25) s.position.x = 25;
      });

      camera.position.x += (mouse.x * 3 - camera.position.x) * 0.05;
      camera.position.y += (-mouse.y * 3 - camera.position.y) * 0.05;
      camera.position.z = 8; // Fixed camera, let particles move

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMouse);
      window.removeEventListener('scroll', onScroll);
      renderer.dispose();
      if (mountRef.current) mountRef.current.removeChild(renderer.domElement);
    };
  }, []);
  return <div ref={mountRef} className="fixed inset-0 w-full h-full pointer-events-none z-0 bg-radial-dark" />;
};

// ── Data ──────────────────────────────────────────────────────────────────────
const services = [
  { icon: Heart, title: 'Cardiology', desc: 'Advanced heart care with state-of-the-art cardiac procedures and monitoring.', color: 'from-red-500/20 to-red-600/5' },
  { icon: Brain, title: 'Neurology', desc: 'Comprehensive brain and nervous system treatment by expert neurologists.', color: 'from-purple-500/20 to-purple-600/5' },
  { icon: Stethoscope, title: 'General Medicine', desc: 'Holistic primary healthcare for patients of all ages.', color: 'from-blue-500/20 to-blue-600/5' },
  { icon: Activity, title: 'Emergency Care', desc: '24/7 emergency services with rapid response trauma care teams.', color: 'from-orange-500/20 to-orange-600/5' },
  { icon: Shield, title: 'Oncology', desc: 'Cutting-edge cancer diagnosis and treatment with compassionate care.', color: 'from-green-500/20 to-green-600/5' },
  { icon: Users, title: 'Paediatrics', desc: 'Specialised child healthcare with child-friendly environment.', color: 'from-pink-500/20 to-pink-600/5' },
];

const doctors = [
  { name: 'Dr. Ankitha', spec: 'Cardiologist', exp: '15 yrs', rating: 4.9 },
  { name: 'Dr. Charmi', spec: 'Neurologist', exp: '12 yrs', rating: 4.8 },
  { name: 'Dr. Rajitha', spec: 'Pediatrician', exp: '14 yrs', rating: 5.0 },
  { name: 'Dr. Venkat', spec: 'Orthopedics', exp: '10 yrs', rating: 4.7 },
];

const testimonials = [
  { name: 'Anjali K.', text: 'Exceptional care from start to finish. The doctors were compassionate and highly skilled.', rating: 5 },
  { name: 'Ravi M.', text: 'The online booking system is fantastic. Got an appointment the same day!', rating: 5 },
  { name: 'Meena S.', text: 'World-class facilities combined with a warm, caring staff. Highly recommended!', rating: 5 },
];

// ── Main Landing Component ────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(0);

  return (
    <div className="relative min-h-screen bg-[#0a0f1e] text-white overflow-x-hidden">
      <ThreeBackground />

      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-dark border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center animate-glow">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-lg leading-none block">Riya Hospital</span>
              <span className="text-blue-400 text-xs">Multispeciality</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-slate-300">
            {['About', 'Services', 'Doctors', 'Contact'].map(s => (
              <a key={s} href={`#${s.toLowerCase()}`} className="hover:text-blue-400 transition-colors">{s}</a>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/login')} className="btn-secondary text-sm px-4 py-2">Login</button>
            <button onClick={() => navigate('/register')} className="btn-primary text-sm px-4 py-2">Register</button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto animate-fade-in-up">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-blue-400 text-sm mb-6 border border-blue-500/30">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" /> 24/7 Emergency Services Available
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            <span className="gradient-text">Riya Multispeciality</span>
            <br /><span className="text-white">Hospital</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
            Where cutting-edge technology meets compassionate care. Your health is our highest priority.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={() => navigate('/register')} className="btn-primary text-lg px-8 py-4 animate-glow">
              Book Appointment
            </button>
            <button onClick={() => navigate('/login')} className="btn-secondary text-lg px-8 py-4">
              Patient Portal →
            </button>
          </div>
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-md mx-auto">
            {[['500+', 'Doctors'], ['50K+', 'Patients'], ['25+', 'Years']].map(([n, l]) => (
              <div key={l} className="text-center">
                <div className="text-3xl font-bold gradient-text">{n}</div>
                <div className="text-slate-400 text-sm">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <a href="#about" className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce">
          <ChevronDown className="w-8 h-8 text-blue-400" />
        </a>
      </section>

      {/* ── About ── */}
      <section id="about" className="section-padding">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="animate-fade-in-up">
            <p className="text-blue-400 font-semibold mb-3 uppercase tracking-widest text-sm">About Us</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Excellence in <span className="gradient-text">Healthcare</span></h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-6">
              Riya Multispeciality Hospital has been at the forefront of medical excellence for over 25 years.
              Our team of 500+ specialists delivers world-class care across 30+ departments.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, label: 'NABH Accredited' },
                { icon: Clock, label: '24/7 Care' },
                { icon: Users, label: '50,000+ Patients' },
                { icon: Activity, label: 'Advanced ICU' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="glass rounded-xl p-4 flex items-center gap-3">
                  <Icon className="w-5 h-5 text-blue-400" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { num: '30+', label: 'Specialities', color: 'from-blue-600 to-cyan-600' },
              { num: '500+', label: 'Expert Doctors', color: 'from-purple-600 to-pink-600' },
              { num: '1000+', label: 'Hospital Beds', color: 'from-green-600 to-teal-600' },
              { num: '99%', label: 'Success Rate', color: 'from-orange-600 to-red-600' },
            ].map(({ num, label, color }) => (
              <div key={label} className={`glass rounded-2xl p-6 bg-gradient-to-br ${color} bg-opacity-10 flex flex-col justify-center text-center hover:-translate-y-1 transition-transform duration-300`}>
                <div className="text-4xl font-black mb-1">{num}</div>
                <div className="text-slate-300 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services ── */}
      <section id="services" className="section-padding bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-blue-400 font-semibold uppercase tracking-widest text-sm mb-3">What We Offer</p>
            <h2 className="text-4xl md:text-5xl font-bold">Our <span className="gradient-text">Specialities</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className={`card bg-gradient-to-br ${color} cursor-pointer hover:-translate-y-2 transition-all duration-300`}>
                <div className="w-12 h-12 glass rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Doctors ── */}
      <section id="doctors" className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-blue-400 font-semibold uppercase tracking-widest text-sm mb-3">Our Team</p>
            <h2 className="text-4xl md:text-5xl font-bold">Meet Our <span className="gradient-text">Specialists</span></h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map(({ name, spec, exp, rating }) => (
              <div key={name} className="card text-center hover:-translate-y-2 transition-all duration-300 group">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mx-auto mb-4 flex items-center justify-center text-2xl font-bold group-hover:scale-110 transition-transform">
                  {name.split(' ')[1][0]}
                </div>
                <h3 className="font-bold text-lg">{name}</h3>
                <p className="text-blue-400 text-sm mb-2">{spec}</p>
                <p className="text-slate-500 text-xs mb-3">{exp} Experience</p>
                <div className="flex items-center justify-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < Math.floor(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}`} />
                  ))}
                  <span className="text-xs text-slate-400 ml-1">{rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="section-padding bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-blue-400 font-semibold uppercase tracking-widest text-sm mb-3">Patient Stories</p>
            <h2 className="text-4xl font-bold">What Our <span className="gradient-text">Patients Say</span></h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(({ name, text, rating }) => (
              <div key={name} className="card hover:-translate-y-1 transition-all duration-300">
                <div className="flex gap-1 mb-4">
                  {[...Array(rating)].map((_, i) => <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-slate-300 italic mb-4 leading-relaxed">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-bold">
                    {name[0]}
                  </div>
                  <span className="font-semibold">{name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Emergency / Contact ── */}
      <section id="contact" className="section-padding">
        <div className="max-w-7xl mx-auto">
          <div className="glass rounded-3xl p-12 border border-red-500/20 bg-gradient-to-br from-red-500/10 to-orange-500/10 text-center mb-12 backdrop-blur-xl">
            <div className="text-red-400 text-5xl mb-4">🚨</div>
            <h2 className="text-4xl font-bold mb-3">Emergency? <span className="text-red-400">Call Now</span></h2>
            <p className="text-slate-400 mb-6">Our emergency team is available 24/7 — 365 days a year</p>
            <a href="tel:108" className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-500 text-white text-2xl font-bold px-10 py-5 rounded-2xl transition-all hover:scale-105 animate-glow">
              <Phone className="w-7 h-7" /> 108 — Emergency
            </a>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Phone, label: 'Phone', val: '+91 80 1234 5678' },
              { icon: Mail, label: 'Email', val: 'info@riyahospital.in' },
              { icon: MapPin, label: 'Address', val: '123 Health Avenue, Bengaluru' },
            ].map(({ icon: Icon, label, val }) => (
              <div key={label} className="card text-center">
                <Icon className="w-8 h-8 text-blue-400 mx-auto mb-3" />
                <p className="text-slate-400 text-sm mb-1">{label}</p>
                <p className="font-semibold">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="glass-dark border-t border-white/10 py-8 px-6 text-center text-slate-500 text-sm">
        <p>© 2026 Riya Multispeciality Hospital. All rights reserved. | Built with ❤️ for better healthcare</p>
      </footer>
    </div>
  );
}
