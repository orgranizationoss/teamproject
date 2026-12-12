export function venueLinks(venue = '') {
  const name = venue.trim();
  const query = !name ? '한동대학교' : name.includes('한동대학교') ? name : `한동대학교 ${name}`;
  const encoded = encodeURIComponent(query);
  return {
    query,
    embed: `https://www.google.com/maps?q=${encoded}&output=embed`,
    search: `https://www.google.com/maps/search/?api=1&query=${encoded}`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${encoded}`,
  };
}
