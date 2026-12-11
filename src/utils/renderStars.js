export function renderStars(rating) {
  const full = Math.round(Number(rating) || 5);
  return '&#9733;'.repeat(full) + '&#9734;'.repeat(Math.max(0, 5 - full));
}
