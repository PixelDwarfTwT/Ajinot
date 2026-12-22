const designFiles = Object.entries(import.meta.glob('../assets/portfolio/desain/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})).sort(([left], [right]) => left.localeCompare(right, 'en', { numeric: true }));

const work = [
  { id: 'nissan-skyline-r34', title: 'Nissan Skyline R34', category: 'Automotive Poster', year: '', description: 'Poster otomotif untuk Nissan Skyline R34.' },
  { id: 'toyota-ae86', title: 'Toyota Corolla Levin / Sprinter Trueno AE86', category: 'Automotive Poster', year: '', description: 'Poster otomotif untuk Toyota Corolla Levin dan Sprinter Trueno AE86.' },
  { id: 'bmw-m3-gtr-e46', title: 'BMW M3 GTR E46', category: 'Automotive Poster', year: '', description: 'Poster otomotif untuk BMW M3 GTR E46.' },
  { id: 'gift-2026', title: 'G.I.F.T. — Grace In Faith Together 2026', category: 'Event & Branding', year: '2026', description: 'Poster acara G.I.F.T. — Grace In Faith Together.' },
  { id: 'devemora-smkn3', title: 'DEVEMORA — Putra-Putri SMKN 3 Balikpapan', category: 'Event & Branding', year: '', description: 'Visual acara Putra-Putri SMKN 3 Balikpapan.' },
  { id: 'hari-kesaktian-pancasila', title: 'Hari Kesaktian Pancasila — 1 Okt 2025', category: 'Social Media', year: '2025', description: 'Desain peringatan Hari Kesaktian Pancasila.' },
  { id: 'hari-kesehatan-mental', title: 'Hari Kesehatan Mental — 10 Okt 2025', category: 'Social Media', year: '2025', description: 'Desain peringatan Hari Kesehatan Mental.' },
];

export const designItems = work.map((item, index) => {
  const image = designFiles[index]?.[1] || '';
  return { ...item, coverImage: image, images: image ? [image] : [], tools: [], published: true };
});
