// Piece dates are plain YYYY-MM-DD, so format them in UTC to avoid slipping a day.
const fmt = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
export const longDate = (iso) => fmt.format(new Date(`${iso}T00:00:00Z`));
