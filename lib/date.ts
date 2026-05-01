// User is based in Hyderabad (IST). Compute "today" in IST so day boundaries
// align with user's wall clock, not server UTC.
const IST_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function todayIST(): string {
  return IST_FORMATTER.format(new Date())
}
