import Icon from '@/components/ui/AppIcon';

const EmergencyContact = () => {
  return (
    <div className="rounded-xl border-2 border-error/20 bg-error/5 p-6">
      <div className="mb-4 flex items-start space-x-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-error/10">
          <Icon name="ExclamationTriangleIcon" size={24} className="text-error" variant="solid" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold text-foreground">
            Emergency Support
          </h3>
          <p className="mt-1 font-body text-sm text-muted-foreground">
            For urgent space access issues or emergencies during your booking
          </p>
        </div>
      </div>
      <div className="space-y-3">
        <a
          href="tel:+919876543299"
          className="flex items-center space-x-3 rounded-lg bg-card p-4 transition-smooth hover:bg-muted"
        >
          <Icon name="PhoneIcon" size={20} className="text-error" />
          <div>
            <p className="font-caption text-xs text-muted-foreground">
              24/7 Emergency Hotline
            </p>
            <p className="font-body text-base font-medium text-foreground">
              +91 98765 43299
            </p>
          </div>
        </a>

        <div className="rounded-lg bg-card p-4">
          <p className="mb-2 font-caption text-xs font-medium text-muted-foreground">
            Available for:
          </p>
          <ul className="space-y-1">
            {[
              'Access code issues',
              'Facility emergencies',
              'Security concerns',
              'Urgent booking modifications'
            ]?.map((item, index) => (
              <li key={index} className="flex items-center space-x-2">
                <Icon name="CheckCircleIcon" size={16} className="text-success" variant="solid" />
                <span className="font-body text-sm text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmergencyContact;