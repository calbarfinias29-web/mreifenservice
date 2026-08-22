import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface TimeSlot {
  time: string; // "HH:MM"
  available: boolean;
}

export function useAvailability() {
  const [loading, setLoading] = useState(false);

  const getAvailableSlots = useCallback(async (
    date: string,
    serviceDurationMinutes: number
  ): Promise<{ slots: TimeSlot[]; dayStatus: 'open' | 'closed' | 'vacation' }> => {
    setLoading(true);
    try {
      const dateObj = new Date(date + 'T00:00:00');
      const dayOfWeek = dateObj.getDay();

      // Check vacations
      const { data: vacations } = await supabase
        .from('vacations')
        .select('start_date, end_date')
        .lte('start_date', date)
        .gte('end_date', date);

      if (vacations && vacations.length > 0) {
        return { slots: [], dayStatus: 'vacation' };
      }

      // Check special schedule
      const { data: special } = await supabase
        .from('special_schedule')
        .select('*')
        .eq('schedule_date', date)
        .maybeSingle();

      let openTime: string | null = null;
      let closeTime: string | null = null;
      let breakStart: string | null = null;
      let breakEnd: string | null = null;

      if (special) {
        if (special.is_closed) return { slots: [], dayStatus: 'closed' };
        openTime = special.open_time;
        closeTime = special.close_time;
      } else {
        const { data: hours } = await supabase
          .from('business_hours')
          .select('*')
          .eq('day_of_week', dayOfWeek)
          .maybeSingle();

        if (!hours || !hours.is_open) return { slots: [], dayStatus: 'closed' };
        openTime = hours.open_time;
        closeTime = hours.close_time;
        breakStart = hours.break_start;
        breakEnd = hours.break_end;
      }

      if (!openTime || !closeTime) return { slots: [], dayStatus: 'closed' };

      // Get max concurrent appointments
      const { data: settings } = await supabase
        .from('admin_settings')
        .select('key, value')
        .in('key', ['max_concurrent_appointments', 'online_bookings_enabled']);

      const settingsMap: Record<string, string> = {};
      settings?.forEach(s => { if (s.value) settingsMap[s.key] = s.value; });

      if (settingsMap.online_bookings_enabled === 'false') {
        return { slots: [], dayStatus: 'closed' };
      }

      const maxConcurrent = parseInt(settingsMap.max_concurrent_appointments || '1');

      // Get existing appointments for this date
      const { data: existingAppts } = await supabase
        .from('appointments')
        .select('appointment_time, end_time')
        .eq('appointment_date', date)
        .in('status', ['pending', 'confirmed', 'in_progress']);

      // Generate slots every 15 minutes
      const slots: TimeSlot[] = [];
      const [openH, openM] = openTime.split(':').map(Number);
      const [closeH, closeM] = closeTime.split(':').map(Number);
      const openMinutes = openH * 60 + openM;
      const closeMinutes = closeH * 60 + closeM;

      const breakStartMin = breakStart ? (() => { const [h, m] = breakStart!.split(':').map(Number); return h * 60 + m; })() : null;
      const breakEndMin = breakEnd ? (() => { const [h, m] = breakEnd!.split(':').map(Number); return h * 60 + m; })() : null;

      const now = new Date();
      const isToday = date === now.toISOString().split('T')[0];
      const nowMinutes = isToday ? now.getHours() * 60 + now.getMinutes() + 120 : 0; // 2h ahead min

      for (let t = openMinutes; t + serviceDurationMinutes <= closeMinutes; t += 15) {
        const endT = t + serviceDurationMinutes;

        // Skip break time
        if (breakStartMin !== null && breakEndMin !== null) {
          if (t < breakEndMin && endT > breakStartMin) continue;
        }

        // Skip past slots
        if (isToday && t < nowMinutes) continue;

        const timeStr = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
        const endTimeStr = `${String(Math.floor(endT / 60)).padStart(2, '0')}:${String(endT % 60).padStart(2, '0')}`;

        // Count overlapping appointments
        let overlaps = 0;
        for (const appt of existingAppts || []) {
          const [aH, aM] = appt.appointment_time.split(':').map(Number);
          const [eH, eM] = appt.end_time.split(':').map(Number);
          const aStart = aH * 60 + aM;
          const aEnd = eH * 60 + eM;
          if (t < aEnd && endT > aStart) overlaps++;
        }

        slots.push({ time: timeStr, available: overlaps < maxConcurrent });
      }

      return { slots, dayStatus: 'open' };
    } finally {
      setLoading(false);
    }
  }, []);

  const checkSlotAvailability = useCallback(async (
    date: string,
    time: string,
    durationMinutes: number
  ): Promise<boolean> => {
    const [h, m] = time.split(':').map(Number);
    const startMin = h * 60 + m;
    const endMin = startMin + durationMinutes;
    const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;

    const { data: settings } = await supabase
      .from('admin_settings')
      .select('value')
      .eq('key', 'max_concurrent_appointments')
      .maybeSingle();
    const maxConcurrent = parseInt(settings?.value || '1');

    const { data: appts } = await supabase
      .from('appointments')
      .select('appointment_time, end_time')
      .eq('appointment_date', date)
      .in('status', ['pending', 'confirmed', 'in_progress']);

    let overlaps = 0;
    for (const appt of appts || []) {
      const [aH, aM] = appt.appointment_time.split(':').map(Number);
      const [eH, eM] = appt.end_time.split(':').map(Number);
      const aStart = aH * 60 + aM;
      const aEnd = eH * 60 + eM;
      if (startMin < aEnd && endMin > aStart) overlaps++;
    }

    return overlaps < maxConcurrent;
  }, []);

  return { loading, getAvailableSlots, checkSlotAvailability };
}
