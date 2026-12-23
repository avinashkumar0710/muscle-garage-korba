import React, { useState, useEffect } from 'react';
import { Camera, MapPin, ExternalLink, Maximize2, X, ArrowRight } from 'lucide-react';
import { GYM_DATA, KorbaFloorPhoto } from '../data/gymData';
import { useGoogleMapsPlaces } from '../context/GoogleMapsPlacesContext';

interface GallerySectionProps {
  onNavigate?: (tabId: string) => void;
}

interface LightboxItem {
  title: string;
  subtitle: string;
  imageUrl: string;
  alt: string;
}

const FLOOR_ZONES: Array<'All' | KorbaFloorPhoto['zone']> = [
  'All',
  'Strength Floor',
  'Free Weights',
  'Cardio Zone',
  'Functional & Turf',
];

export const GallerySection: React.FC<GallerySectionProps> = ({ onNavigate }) => {
  const { placeInfo, photos, status } = useGoogleMapsPlaces();
  const [selectedZone, setSelectedZone] = useState<'All' | KorbaFloorPhoto['zone']>('All');
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null);

  const resolvedMapsUrl = placeInfo?.googleMapsUri || GYM_DATA.contact.googleMapsUrl;

  const filteredFloorPhotos = GYM_DATA.korbaFloorPhotos.filter(
    (item) => selectedZone === 'All' || item.zone === selectedZone
  );

  useEffect(() => {
    if (!lightbox) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightbox]);

  return (
    <section id="gallery" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-lime-900 bg-lime-100 border border-lime-300 px-2.5 py-0.5 rounded-full">
              Facility Photography
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Gallery &amp; gym floor
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
              Explore the facility &amp; equipment stations and real workout floor views from Muscle Garage Korba at RC 112B, Krishna Nagar.
            </p>
          </div>

          <a
            href={resolvedMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14161A] hover:bg-[#1F2329] text-[#D4F018] text-xs font-semibold shrink-0 self-start md:self-auto transition-colors"
          >
            <MapPin className="w-4 h-4" strokeWidth={1.75} />
            <span>View {GYM_DATA.contact.googlePhotosCount} photos on Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
          </a>
        </div>

        {/* Facility & Equipment Gallery (separated from Location page) */}
        {photos.length > 0 ? (
          <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                  <span>Photos from Google Maps</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  Loaded from Google Maps Places ({status})
                </p>
              </div>
              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-lime-800 hover:text-lime-950 underline inline-flex items-center gap-1"
              >
                <span>See all on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {photos.slice(0, 6).map((photo, idx) => (
                <div
                  key={photo.id}
                  className="rounded-xl group overflow-hidden border border-[#E5E1D8] bg-[#FCFBF8] flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() =>
                      !failedPhotoIds[photo.id] &&
                      setLightbox({
                        title: `${placeInfo?.displayName || 'Muscle Garage Korba'} photo ${idx + 1}`,
                        subtitle: 'Google Maps Places',
                        imageUrl: photo.imageUrl,
                        alt: `${placeInfo?.displayName || 'Muscle Garage Korba'} photo ${idx + 1}`,
                      })
                    }
                    className="aspect-[16/10] bg-slate-100 overflow-hidden relative cursor-pointer text-left block w-full"
                  >
                    {!failedPhotoIds[photo.id] ? (
                      <img
                        src={photo.imageUrl}
                        alt={`${placeInfo?.displayName || 'Muscle Garage Korba'} photo ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedPhotoIds((prev) => ({ ...prev, [photo.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-500 text-xs font-mono">
                        Google Maps photo {idx + 1}
                      </div>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-[#14161A]/80 text-[#D4F018] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </span>
                  </button>
                  <div className="p-3 text-xs text-slate-600 flex items-center justify-between gap-2 border-t border-slate-100">
                    <span className="truncate">
                      {photo.attributions.length > 0 ? (
                        <>
                          By{' '}
                          {photo.attributions[0].uri ? (
                            <a
                              href={photo.attributions[0].uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-slate-900 underline hover:text-lime-800"
                            >
                              {photo.attributions[0].displayName}
                            </a>
                          ) : (
                            <strong className="font-semibold text-slate-900">
                              {photo.attributions[0].displayName}
                            </strong>
                          )}
                        </>
                      ) : (
                        'Google Maps photo'
                      )}
                    </span>
                    {photo.googleMapsUri && (
                      <a
                        href={photo.googleMapsUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-lime-800 underline shrink-0"
                      >
                        Maps
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                  <span>Facility &amp; equipment gallery</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Equipment zone photography · {GYM_DATA.contact.googlePhotosCount} member photos available on Google Maps
                </p>
              </div>
              <a
                href={resolvedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold shrink-0 self-start sm:self-auto transition-colors"
              >
                <MapPin className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                <span>View {GYM_DATA.contact.googlePhotosCount} photos on Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {GYM_DATA.facilityPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl group overflow-hidden border border-[#E5E1D8] bg-[#FCFBF8] flex flex-col justify-between"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        title: photo.title,
                        subtitle: `${photo.category} · ${photo.highlight}`,
                        imageUrl: photo.imageUrl,
                        alt: photo.description,
                      })
                    }
                    className="aspect-[16/10] bg-slate-100 overflow-hidden relative cursor-pointer block w-full"
                  >
                    <img
                      src={photo.imageUrl}
                      alt={`${photo.title} — ${photo.description}`}
                      width={640}
                      height={400}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-[#14161A]/80 text-[#D4F018] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </span>
                  </button>
                  <div className="p-3.5 space-y-1.5 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">{photo.title}</p>
                      <span className="text-[11px] font-medium text-amber-900 bg-amber-100/80 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">
                        {photo.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                      {photo.description}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 pt-0.5">
                      <span className="truncate">{photo.sourceLabel}</span>
                      {photo.attributionUrl && (
                        <a
                          href={photo.attributionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-lime-800 hover:text-lime-950 underline shrink-0"
                        >
                          Credit
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actual Muscle Garage Korba Gym Floor Photos */}
        <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <span className="inline-block text-[11px] font-semibold text-amber-900 bg-amber-100/80 border border-amber-200 px-2.5 py-0.5 rounded-full mb-2">
                Transport Nagar Floor Views
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Inside Muscle Garage Korba
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {GYM_DATA.korbaFloorPhotos.length} views across free weights, machines, turf bay, and cardio deck — click any photo to enlarge
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FLOOR_ZONES.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setSelectedZone(zone)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedZone === zone
                      ? 'bg-[#14161A] text-[#D4F018]'
                      : 'bg-stone-100 text-slate-700 hover:text-slate-900 hover:bg-stone-200'
                  }`}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFloorPhotos.map((item) => (
              <div
                key={item.id}
                className="rounded-xl group overflow-hidden border border-[#E5E1D8] bg-[#FCFBF8] flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightbox({
                      title: item.title,
                      subtitle: `Muscle Garage Korba · ${item.zone}`,
                      imageUrl: item.imageUrl,
                      alt: item.alt,
                    })
                  }
                  className="aspect-[16/10] bg-[#14161A] overflow-hidden relative cursor-pointer block w-full"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.alt}
                    width={640}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#14161A]/85 text-[#D4F018] border border-[#C6E600]/35">
                    {item.zone}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 w-7 h-7 rounded-lg bg-[#14161A]/85 text-[#D4F018] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </span>
                </button>
                <div className="px-3.5 py-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-900 truncate">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer CTA Strip to Location & Trial */}
        {onNavigate && (
          <div className="rounded-2xl border border-[#DFDBD0] bg-[#EAE7DD]/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-slate-900">Want to visit the floor in person?</p>
              <p className="text-xs text-slate-600 mt-0.5">
                Walk-in tours are welcome during morning (5–11 AM) and evening (4–10 PM) shifts at RC 112B, Krishna Nagar.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('amenities')}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-[#FCFBF8] hover:bg-stone-100 text-xs font-semibold text-slate-800 cursor-pointer transition-colors"
              >
                Equipment checklist
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-xs font-semibold cursor-pointer transition-colors"
              >
                <span>Location &amp; directions</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Viewer */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-[#14161A]/90 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-[#FCFBF8] rounded-2xl overflow-hidden shadow-2xl border border-[#E5E1D8]"
          >
            <div className="bg-[#14161A] flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.alt}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <div className="px-5 py-3.5 flex items-center justify-between gap-4 border-t border-slate-200">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">{lightbox.title}</p>
                <p className="text-xs text-slate-500 font-mono truncate">{lightbox.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close photo preview"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14161A] hover:bg-[#1F2329] text-[#D4F018] text-xs font-semibold cursor-pointer shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
