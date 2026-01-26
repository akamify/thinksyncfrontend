'use client';

import Icon from '@/components/ui/AppIcon';

const LocationMap = () => {
  const landmarks = [
    { name: 'DLF Cyber Hub', distance: '200m walk', icon: 'MapIcon' },
    { name: 'Cyber City Metro Station', distance: '500m walk', icon: 'TruckIcon' },
    { name: 'Ambience Mall', distance: '1.2 km', icon: 'ShoppingBagIcon' },
    { name: 'Kingdom of Dreams', distance: '2.5 km', icon: 'SparklesIcon' }
  ];

  return (
    <div className="space-y-8">
      {/* --- Header --- */}
      <div className="text-center lg:text-left">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">
          Find Your <span className="text-indigo-600">Space</span>
        </h2>
        <p className="mt-2 text-sm font-bold uppercase tracking-widest text-slate-400">
          Heart of Gurgaon's Business District
        </p>
      </div>

      {/* --- The Map Window --- */}
      <div className="group relative overflow-hidden rounded-[2.5rem] border-8 border-white bg-white shadow-2xl ring-1 ring-slate-200">
        <div className="relative h-72 w-full grayscale-[0.2] transition-all duration-700 group-hover:grayscale-0 sm:h-96 lg:h-[450px]">
          <iframe
            width="100%"
            height="100%"
            loading="lazy"
            title="ThinkSync Office Location"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3506.3364969248235!2d77.0862!3d28.4901!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjjCsDI5JzI0LjQiTiA3N8KwMDUnMTAuMyJF!5e0!3m2!1sen!2sin!4v1625000000000!5m2!1sen!2sin"
            className="border-0"
          />
          
          {/* Glassy Map Overlay Label */}
          <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between rounded-2xl border border-white/40 bg-white/70 p-4 backdrop-blur-md shadow-lg lg:right-auto">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                <Icon name="MapPinIcon" size={20} variant="solid" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-indigo-600">ThinkSync HQ</p>
                <p className="text-xs font-bold text-slate-900">DLF Cyber City, Phase 2</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- Landmarks Grid --- */}
      <div className="rounded-[2.5rem] border border-slate-100 bg-slate-50/50 p-8 backdrop-blur-sm">
        <h3 className="mb-6 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
          Nearby Transit & Landmarks
        </h3>
        
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {landmarks.map((landmark, index) => (
            <div
              key={index}
              className="group flex items-center justify-between rounded-2xl border border-transparent bg-white p-4 shadow-sm transition-all hover:border-indigo-100 hover:shadow-md hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-600">
                  <Icon name={landmark.icon as any} size={16} />
                </div>
                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900">
                  {landmark.name}
                </span>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black uppercase tracking-tighter text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {landmark.distance}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LocationMap;