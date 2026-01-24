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
      '3rd Floor, Cyber Hub',
      'DLF Cyber City, Gurgaon',
      'Haryana 122002, India'
    ],
    action: {
      label: 'Get Directions',
      href: 'https://maps.google.com/?q=28.4950,77.0890'
    }
  },
  {
    icon: 'PhoneIcon',
    title: 'Call Us',
    details: [
      'Sales: +91 98765 43210',
      'Support: +91 98765 43211',
      'Corporate: +91 98765 43212'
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
      'Support: support@thinksync.in',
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
      'Monday - Friday: 9:00 AM - 7:00 PM',
      'Saturday: 10:00 AM - 5:00 PM',
      'Sunday: Closed',
      'Response Time: Within 24 hours'
    ]
  }
];

const ContactInfo = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground">
          Get in Touch
        </h2>
        <p className="font-body text-base text-muted-foreground">
          We're here to help you find the perfect workspace solution. Reach out through any of these channels.
        </p>
      </div>

      <div className="space-y-4">
        {contactInfoData.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-border bg-card p-6 shadow-warm-sm transition-smooth hover:shadow-warm-md"
          >
            <div className="flex items-start space-x-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon
                  name={item.icon as any}
                  size={24}
                  className="text-primary"
                />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  {item.title}
                </h3>
                <div className="space-y-1">
                  {item.details.map((detail, idx) => (
                    <p
                      key={idx}
                      className="font-body text-sm text-muted-foreground"
                    >
                      {detail}
                    </p>
                  ))}
                </div>
                {item.action && (
                  <a
                    href={item.action.href}
                    target={item.action.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.action.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="mt-3 inline-flex items-center space-x-2 font-caption text-sm font-medium text-primary transition-smooth hover:text-primary/80"
                  >
                    <span>{item.action.label}</span>
                    <Icon name="ArrowRightIcon" size={16} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Social Media Links */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">
          Connect With Us
        </h3>
        <div className="flex flex-wrap gap-3">
          {[
            { name: 'Facebook', icon: 'ShareIcon', href: '#' },
            { name: 'Twitter', icon: 'ChatBubbleLeftIcon', href: '#' },
            { name: 'LinkedIn', icon: 'BriefcaseIcon', href: '#' },
            { name: 'Instagram', icon: 'CameraIcon', href: '#' }
          ].map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background transition-smooth hover:border-primary hover:bg-primary/10"
              aria-label={social.name}
            >
              <Icon
                name={social.icon as any}
                size={20}
                className="text-muted-foreground transition-smooth hover:text-primary"
              />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ContactInfo;