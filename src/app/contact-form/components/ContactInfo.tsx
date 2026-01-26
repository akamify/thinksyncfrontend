'use client';

import Icon from '@/components/ui/AppIcon';

interface ContactInfoItem {
  icon: string;
  title: string;
  details: string[];
  action?: {
    label: string;
    href: string;
  };
}

const contactInfoData: ContactInfoItem[] = [
  {
    icon: 'MapPinIcon',
    title: 'Visit Our Office',
    details: [
      'ThinkSync Headquarters',
      '3rd Floor, Cyber Hub, Gurgaon',
      'Haryana 122002, India'
    ],
    action: {
      label: 'Open in Maps',
      href: 'https://maps.google.com'
    }
  },
  {
    icon: 'PhoneIcon',
    title: 'Call Us',
    details: [
      'Sales: +91 98765 43210',
      'Support: +91 98765 43211'
    ],
    action: {
      label: 'Call Now',
      href: 'tel:+919876543210'
    }
  },
  {
    icon: 'EnvelopeIcon',
    title: 'Email Us',
    details: [
      'General: hello@thinksync.in',
      'Sales: sales@thinksync.in'
    ],
    action: {
      label: 'Send Email',
      href: 'mailto:hello@thinksync.in'
    }
  },
  {
    icon: 'ClockIcon',
    title: 'Business Hours',
    details: [
      'Mon - Fri: 9:00 AM - 7:00 PM',
      'Response: Within 24 hours'
    ]
  }
];

const ContactInfo = () => {
  return (
    <div className="space-y-8 shadow-sm px-4 py-4 bg-gray-100 rounded-[2.5rem]">
      {/* --- Section Title --- */}
      <div className="text-center lg:text-left">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">
          Get in <span className="text-indigo-600">Touch</span>
        </h2>
        <p className="mt-2 text-sm font-bold uppercase tracking-widest text-slate-400">
          We're here to sync your goals
        </p>
      </div>

      {/* --- Contact Tiles Grid --- */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 ">
        {contactInfoData.map((item, index) => (
          <div
            key={index}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/40 bg-white/40 p-6 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white/60 hover:ring-1 hover:ring-indigo-100"
          >
            <div className="flex items-start gap-4">
              {/* Icon Container */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 transition-transform group-hover:scale-110">
                <Icon name={item.icon as any} size={22} variant="solid" />
              </div>

              <div className="flex-1">
                <h3 className="text-base font-black text-slate-900">
                  {item.title}
                </h3>
                <div className="mt-1 space-y-0.5">
                  {item.details.map((detail, idx) => (
                    <p key={idx} className="text-sm font-medium text-slate-500">
                      {detail}
                    </p>
                  ))}
                </div>

                {item.action && (
                  <a
                    href={item.action.href}
                    target={item.action.href.startsWith('http') ? '_blank' : undefined}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-indigo-600 transition-colors hover:text-indigo-800"
                  >
                    {item.action.label}
                    <Icon name="ArrowRightIcon" size={14} strokeWidth={3} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* --- Modern Social Media Card --- */}
      <div className="rounded-[2.5rem] bg-slate-900 p-8 shadow-2xl">
        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400">
          Follow the Sync
        </h3>
        <p className="mt-1 text-lg font-bold text-white">Let's stay connected</p>
        
        <div className="mt-6 flex flex-wrap gap-3">
          {[
            { name: 'Instagram', icon: 'CameraIcon', color: 'hover:bg-pink-500' },
            { name: 'Twitter', icon: 'ChatBubbleLeftIcon', color: 'hover:bg-sky-400' },
            { name: 'LinkedIn', icon: 'BriefcaseIcon', color: 'hover:bg-blue-600' },
            { name: 'Facebook', icon: 'ShareIcon', color: 'hover:bg-blue-800' }
          ].map((social) => (
            <a
              key={social.name}
              href="#"
              className={`group flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition-all duration-300 ${social.color} hover:border-transparent hover:shadow-lg hover:-translate-y-1`}
              aria-label={social.name}
            >
              <Icon name={social.icon as any} size={20} variant="solid" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;