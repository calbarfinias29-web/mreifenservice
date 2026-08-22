import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLang } from '@/contexts/LanguageContext';
import { supabase } from '@/lib/supabase';

interface Image { id: string; url: string; alt_text: string | null; category: string; }

const CATEGORIES = [
  { key: 'all', labelKey: 'gallery.all' },
  { key: 'pkw', labelKey: 'gallery.pkw' },
  { key: 'lkw', labelKey: 'gallery.lkw' },
  { key: 'mobile', labelKey: 'gallery.mobile' },
  { key: 'workshop', labelKey: 'gallery.workshop' },
  { key: 'reifen', labelKey: 'gallery.tires' },
];

const FALLBACK_IMAGES = [
  'https://images.pexels.com/photos/6870331/pexels-photo-6870331.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  'https://images.pexels.com/photos/8985609/pexels-photo-8985609.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  'https://images.pexels.com/photos/6720515/pexels-photo-6720515.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  'https://images.pexels.com/photos/12216205/pexels-photo-12216205.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  'https://images.pexels.com/photos/7019610/pexels-photo-7019610.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
  'https://images.pexels.com/photos/6870311/pexels-photo-6870311.jpeg?auto=compress&cs=tinysrgb&h=400&w=600',
];

export default function Gallery() {
  const { t } = useLang();
  const [images, setImages] = useState<Image[]>([]);
  const [filter, setFilter] = useState('all');
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('gallery_images').select('*').eq('is_active', true).order('sort_order').then(({ data }) => {
      if (data && data.length > 0) setImages(data);
      else setImages(FALLBACK_IMAGES.map((url, i) => ({ id: `fb-${i}`, url, alt_text: 'Gallery', category: ['pkw','lkw','mobile','workshop','reifen','pkw'][i] })));
    });
  }, []);

  const filtered = filter === 'all' ? images : images.filter(i => i.category === filter);

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white mb-3">{t('gallery.title')}</h1>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {CATEGORIES.map(({ key, labelKey }) => (
            <button key={key} onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === key ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'}`}>
              {t(labelKey)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((img) => (
            <button key={img.id} onClick={() => setLightbox(img.url)}
              className="relative aspect-square overflow-hidden rounded-xl bg-slate-800 group">
              <img src={img.url} alt={img.alt_text || ''} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {lightbox && (
        <div onClick={() => setLightbox(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button className="absolute top-4 right-4 text-white hover:text-slate-300"><X className="w-8 h-8" /></button>
          <img src={lightbox} alt="" className="max-w-full max-h-full rounded-xl" />
        </div>
      )}
    </div>
  );
}
