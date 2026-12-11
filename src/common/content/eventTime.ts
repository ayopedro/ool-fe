/** "7pm", "7:30pm" or "12pm" from HH:mm. */
export function clockLabel(time: string) {
  const [hours, minutes] = time.split(':').map(Number);
  const suffix = hours >= 12 ? 'pm' : 'am';
  const hour = hours % 12 || 12;
  return minutes ? `${hour}:${String(minutes).padStart(2, '0')}${suffix}` : `${hour}${suffix}`;
}

/** How an event's time reads: "7pm", or "7pm – 9pm" when it has a length. */
export function timesLabel(start: string, durationMinutes?: number | null) {
  if (!/^\d{2}:\d{2}$/.test(start)) return '';
  if (!durationMinutes) return clockLabel(start);
  const [hours, minutes] = start.split(':').map(Number);
  const end = (hours * 60 + minutes + durationMinutes) % (24 * 60);
  const endTime = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
  return `${clockLabel(start)} – ${clockLabel(endTime)}`;
}
