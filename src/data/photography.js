const photoFiles = import.meta.glob('../assets/portfolio/fotografi/**/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

const definitions = [
  { id: '1', index: '01', slug: 'model', title: 'Fotografi Model', subtitle: 'Portrait & Editorial', description: 'Sesi portrait dan editorial dari koleksi fotografi model.', date: '' },
  { id: '2', index: '02', slug: 'cosplay', title: 'Fotografi Cosplay', subtitle: 'Character Portraits', description: 'Portrait karakter dan cosplay dari berbagai sesi.', date: '' },
  { id: '3', index: '03', slug: 'produk', title: 'Fotografi Produk', subtitle: 'Product & Merchandise', description: 'Detail produk dan merchandise dalam foto.', date: '' },
  { id: '4', index: '04', slug: 'wedding', title: 'Fotografi Wedding', subtitle: 'Wedding Stories', description: 'Pilihan momen dari dokumentasi wedding.', date: '' },
  { id: '5', index: '05', slug: 'event', title: 'Fotografi Event', subtitle: 'Live & Community', description: 'Momen panggung, komunitas, dan kegiatan acara.', date: '' },
  { id: '6', index: '06', slug: 'kendaraan', title: 'Fotografi Kendaraan', subtitle: 'Automotive', description: 'Kendaraan dan detail otomotif dari berbagai sudut.', date: '' },
];

export const photographyCollections = definitions.map((collection) => {
  const entries = Object.entries(photoFiles)
    .filter(([path]) => path.includes(`/fotografi/${collection.slug}/`))
    .sort(([left], [right]) => left.localeCompare(right, 'en', { numeric: true }));
  const photos = entries.map(([path, src], index) => ({
    id: `${collection.id}-${index + 1}`,
    src,
    alt: `${collection.title} — frame ${String(index + 1).padStart(2, '0')}`,
    caption: `Frame ${String(index + 1).padStart(2, '0')}`,
    camera: '',
    lens: '',
    settings: '',
    source: path,
    published: true,
  }));
  return {
    ...collection,
    location: '',
    published: true,
    coverImage: photos[0]?.src || '',
    photos,
  };
});
