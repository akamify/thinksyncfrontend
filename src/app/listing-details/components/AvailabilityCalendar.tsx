'use client';

import { useState, useEffect } from 'react';
import Icon from '@/components/ui/AppIcon';

interface CalendarDay {
  date: number;
  status: 'available' | 'booked' | 'partial';
  month: number;
  year: number;
}

interface AvailabilityCalendarProps {
  className?: string;
}

const AvailabilityCalendar = ({ className = '' }: AvailabilityCalendarProps) => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    setIsHydrated(true);
    setCurrentDate(new Date(2026, 0, 23)); // Using current timestamp date
  }, []);

  if (!isHydrated || !currentDate) {
    return (
      <div className={`space-y-6 ${className}`}>
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Availability Calendar
        </h2>
        <div className="animate-pulse rounded-xl border border-border bg-card p-6">
          <div className="h-64 rounded-lg bg-muted"></div>
        </div>
      </div>
    );
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const mockAvailability: Record<number, 'available' | 'booked' | 'partial'> = {
    1: 'booked', 2: 'available', 3: 'available', 4: 'partial', 5: 'available',
    6: 'available', 7: 'booked', 8: 'available', 9: 'available', 10: 'partial',
    11: 'available', 12: 'available', 13: 'booked', 14: 'booked', 15: 'available',
    16: 'available', 17: 'partial', 18: 'available', 19: 'available', 20: 'booked',
    21: 'available', 22: 'available', 23: 'available', 24: 'partial', 25: 'available',
    26: 'available', 27: 'booked', 28: 'available', 29: 'available', 30: 'available',
    31: 'available'
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day: number) => {
    setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
  };

  const getStatusColor = (status: 'available' | 'booked' | 'partial') => {
    switch (status) {
      case 'available':
        return 'bg-success/20 text-success hover:bg-success/30';
      case 'booked':
        return 'bg-error/20 text-error cursor-not-allowed';
      case 'partial':
        return 'bg-warning/20 text-warning hover:bg-warning/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const days = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="aspect-square" />);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const status = mockAvailability[day] || 'available';
    const isSelected = selectedDate?.getDate() === day &&
                      selectedDate?.getMonth() === currentDate.getMonth() &&
                      selectedDate?.getFullYear() === currentDate.getFullYear();

    days.push(
      <button
        key={day}
        onClick={() => status !== 'booked' && handleDateClick(day)}
        disabled={status === 'booked'}
        className={`aspect-square rounded-lg font-body text-sm font-medium transition-smooth ${
          getStatusColor(status)
        } ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}`}
      >
        {day}
      </button>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <h2 className="font-heading text-2xl font-semibold text-foreground">
        Availability Calendar
      </h2>

      <div className="rounded-xl border border-border bg-card p-6 shadow-warm-md">
        {/* Calendar Header */}
        <div className="mb-6 flex items-center justify-between">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePreviousMonth}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
              aria-label="Previous month"
            >
              <Icon name="ChevronLeftIcon" size={20} />
            </button>
            <button
              onClick={handleNextMonth}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-smooth hover:bg-muted hover:text-foreground"
              aria-label="Next month"
            >
              <Icon name="ChevronRightIcon" size={20} />
            </button>
          </div>
        </div>

        {/* Day Labels */}
        <div className="mb-2 grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="text-center font-caption text-xs font-medium text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">{days}</div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border pt-4">
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-success/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-warning/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Partially Booked</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-4 w-4 rounded bg-error/20"></div>
            <span className="font-caption text-sm text-muted-foreground">Fully Booked</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar;