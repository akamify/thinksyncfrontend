'use client';

import Icon from '@/components/ui/AppIcon';

const EmergencyContact = () => {
  const emergencyReasons = [
    'Access code issues',
    'Facility emergencies',
    'Security concerns',
    'Urgent booking changes'
  ];

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-red-100 bg-red-50/40 p-1 backdrop-blur-md transition-all hover:shadow-2xl hover:shadow-red-500/10">
      {/* --- Header Section --- */}
      <div className="p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
            {/* The Pulse Effect */}
            <span className="absolute inline-flex h-full w-full animate-ping rounded-xl bg-red-400 opacity-20"></span>
            <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-red-500 text-white shadow-lg shadow-red-200">
              <Icon name="ExclamationTriangleIcon" size={24} variant="solid" />
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-black tracking-tight text-red-900 uppercase">
              Emergency <span className="text-red-500">Support</span>
            </h3>
            <p className="text-xs font-bold text-red-700/60 uppercase tracking-tighter">
              Critical issues only • 24/7
            </p>
          </div>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-red-800/80">
          Experiencing urgent space access issues or facility emergencies? Our rapid response team is on standby.
        </p>

        {/* --- The Hotline Card --- */}
        <a
          href="tel:+919876543299"
          className="group relative flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm ring-1 ring-red-100 transition-all hover:scale-[1.02] hover:bg-red-500 hover:ring-transparent active:scale-95"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 transition-colors group-hover:bg-white/20 group-hover:text-white">
              <Icon name="PhoneIcon" size={20} variant="solid" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-red-400 group-hover:text-red-100">
                Direct Hotline
              </p>
              <p className="text-lg font-black text-slate-900 group-hover:text-white">
                +91 98765 43299
              </p>
            </div>
          </div>
          <Icon 
            name="ArrowRightIcon" 
            size={18} 
            className="text-red-200 transition-transform group-hover:translate-x-1 group-hover:text-white" 
          />
        </a>

        {/* --- Capability List --- */}
        <div className="mt-6 rounded-2xl border border-red-100/50 bg-white/30 p-5">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.15em] text-red-900/40">
            Rapid Response For:
          </p>
          <ul className="grid grid-cols-1 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1">
            {emergencyReasons.map((item, index) => (
              <li key={index} className="flex items-center gap-2">
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                  <Icon name="CheckCircleIcon" size={14} variant="solid" />
                </div>
                <span className="text-xs font-bold text-red-900/70">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Decorative Corner Glow */}
      <div className="absolute -bottom-10 -right-10 -z-10 h-32 w-32 rounded-full bg-red-500/10 blur-3xl" />
    </div>
  );
};

export default EmergencyContact;