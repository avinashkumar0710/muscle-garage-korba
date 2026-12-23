import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { sanitizeHttpUrl } from '../utils/urlSafety';
import { getRestrictedMapsBrowserKey, redactSecrets } from '../utils/secretGuard';

export interface PlaceAuthorAttribution {
  displayName: string;
  uri: string | null;
  photoUri: string | null;
}

export interface LiveGoogleMapPhoto {
  id: string;
  imageUrl: string;
  thumbUrl: string;
  widthPx?: number;
  heightPx?: number;
  googleMapsUri: string | null;
  flagContentUri: string | null;
  attributions: PlaceAuthorAttribution[];
}

export interface LiveGoogleReview {
  id: string;
  authorName: string;
  authorUri: string | null;
  rating: number;
  relativeTime: string;
  text: string;
}

export interface LiveGooglePlaceInfo {
  placeId: string;
  displayName: string;
  formattedAddress: string;
  location: { lat: number; lng: number } | null;
  rating: number | null;
  userRatingCount: number | null;
  nationalPhoneNumber: string | null;
  weekdayDescriptions: string[];
  editorialSummary: string | null;
  googleMapsUri: string | null;
  businessStatus: string | null;
}

export type PlacesFetchStatus = 'idle' | 'loading' | 'success' | 'empty' | 'error' | 'no-key';

interface GoogleMapsPlacesContextValue {
  hasApiKey: boolean;
  status: PlacesFetchStatus;
  errorMessage: string | null;
  placeInfo: LiveGooglePlaceInfo | null;
  photos: LiveGoogleMapPhoto[];
  liveReviews: LiveGoogleReview[];
  refreshPhotos: () => void;
}

const DEFAULT_KORBA_QUERY = 'Muscle Garage Transport Nagar RSS Nagar Korba Chhattisgarh';
const KORBA_BIAS_COORDS = { lat: 22.3508086, lng: 82.7256658 };

const MAPS_API_KEY = getRestrictedMapsBrowserKey();

const GoogleMapsPlacesContext = createContext<GoogleMapsPlacesContextValue>({
  hasApiKey: Boolean(MAPS_API_KEY),
  status: MAPS_API_KEY ? 'idle' : 'no-key',
  errorMessage: null,
  placeInfo: null,
  photos: [],
  liveReviews: [],
  refreshPhotos: () => {},
});

function isQuotaError(err: unknown): boolean {
  const message =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
      ? JSON.stringify(err)
      : String(err);

  return (
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('OVER_QUERY_LIMIT') ||
    message.includes('OverQuotaMapError') ||
    message.includes('QuotaExceededError') ||
    message.includes('429')
  );
}

const PlacesLibraryFetcher: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const placesLib = useMapsLibrary('places');

  const [status, setStatus] = useState<PlacesFetchStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [placeInfo, setPlaceInfo] = useState<LiveGooglePlaceInfo | null>(null);
  const [photos, setPhotos] = useState<LiveGoogleMapPhoto[]>([]);
  const [liveReviews, setLiveReviews] = useState<LiveGoogleReview[]>([]);
  const [refreshNonce, setRefreshNonce] = useState(0);

  // Strict request guards to prevent infinite loops or duplicate fetches in StrictMode
  const inFlightRef = useRef(false);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const fetchPlaceAndPhotos = useCallback(
    async (requestKey: string) => {
      if (!placesLib) return;
      if (inFlightRef.current || lastFetchedKeyRef.current === requestKey) return;

      inFlightRef.current = true;
      lastFetchedKeyRef.current = requestKey;
      setStatus('loading');
      setErrorMessage(null);

      try {
        const request: google.maps.places.SearchByTextRequest & {
          internalUsageAttributionIds?: string[];
        } = {
          textQuery: DEFAULT_KORBA_QUERY,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'photos',
            'googleMapsURI',
            'businessStatus',
            'nationalPhoneNumber',
            'regularOpeningHours',
            'reviews',
            'editorialSummary',
          ],
          locationBias: KORBA_BIAS_COORDS,
          language: 'en-IN',
          region: 'IN',
          maxResultCount: 5,
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const response = await placesLib.Place.searchByText(request);
        const places = response?.places ?? [];

        if (places.length === 0) {
          setPlaceInfo(null);
          setPhotos([]);
          setLiveReviews([]);
          setStatus('empty');
          return;
        }

        // Prefer exact Muscle Garage match in Korba, otherwise take top result
        const matchedPlace =
          places.find((p) => (p.displayName || '').toLowerCase().includes('muscle garage')) ??
          places[0];

        if (!matchedPlace) {
          setPlaceInfo(null);
          setPhotos([]);
          setLiveReviews([]);
          setStatus('empty');
          return;
        }

        const loc = matchedPlace.location
          ? { lat: matchedPlace.location.lat(), lng: matchedPlace.location.lng() }
          : null;

        setPlaceInfo({
          placeId: matchedPlace.id || '',
          displayName: matchedPlace.displayName || 'Muscle Garage Korba',
          formattedAddress:
            matchedPlace.formattedAddress ||
            'RC 112B, Krishna Nagar / RSS Nagar, Transport Nagar, Korba',
          location: loc,
          rating: typeof matchedPlace.rating === 'number' ? matchedPlace.rating : null,
          userRatingCount:
            typeof matchedPlace.userRatingCount === 'number' ? matchedPlace.userRatingCount : null,
          nationalPhoneNumber: matchedPlace.nationalPhoneNumber ?? null,
          weekdayDescriptions: matchedPlace.regularOpeningHours?.weekdayDescriptions ?? [],
          editorialSummary: matchedPlace.editorialSummary ?? null,
          googleMapsUri: sanitizeHttpUrl(matchedPlace.googleMapsURI),
          businessStatus: matchedPlace.businessStatus ?? null,
        });

        const rawPhotos = matchedPlace.photos ?? [];
        const extractedPhotos: LiveGoogleMapPhoto[] = rawPhotos
          .slice(0, 10)
          .map((photo, index): LiveGoogleMapPhoto | null => {
            const imageUrl = sanitizeHttpUrl(photo.getURI({ maxWidth: 1600, maxHeight: 1000 }));
            const thumbUrl = sanitizeHttpUrl(photo.getURI({ maxWidth: 480, maxHeight: 320 }));
            if (!imageUrl) return null;

            const attributions: PlaceAuthorAttribution[] = (photo.authorAttributions ?? [])
              .filter((attr) => Boolean(attr?.displayName))
              .map((attr) => ({
                displayName: attr.displayName,
                uri: sanitizeHttpUrl(attr.uri),
                photoUri: sanitizeHttpUrl(attr.photoURI),
              }));

            return {
              id: `gmp-photo-${matchedPlace.id || 'korba'}-${index}`,
              imageUrl,
              thumbUrl: thumbUrl || imageUrl,
              widthPx: photo.widthPx,
              heightPx: photo.heightPx,
              googleMapsUri: sanitizeHttpUrl(photo.googleMapsURI),
              flagContentUri: sanitizeHttpUrl(photo.flagContentURI),
              attributions,
            };
          })
          .filter((item): item is LiveGoogleMapPhoto => item !== null);

        const rawReviews = matchedPlace.reviews ?? [];
        const extractedReviews: LiveGoogleReview[] = rawReviews
          .filter((rev) => Boolean(rev?.text))
          .slice(0, 5)
          .map((rev, idx) => ({
            id: `gmp-rev-${idx}`,
            authorName: rev.authorAttribution?.displayName || 'Google Local Guide',
            authorUri: sanitizeHttpUrl(rev.authorAttribution?.uri),
            rating: typeof rev.rating === 'number' ? rev.rating : 5,
            relativeTime: rev.relativePublishTimeDescription || 'Google Maps Review',
            text: rev.text || '',
          }));

        setPhotos(extractedPhotos);
        setLiveReviews(extractedReviews);
        setStatus(
          extractedPhotos.length > 0 || extractedReviews.length > 0 || Boolean(matchedPlace.displayName)
            ? 'success'
            : 'empty'
        );
      } catch (err: unknown) {
        // Keep lastFetchedKeyRef latched so failed requests never auto-retry
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        const safeMessage = redactSecrets(err);
        setErrorMessage(
          safeMessage && !safeMessage.includes('[REDACTED')
            ? safeMessage
            : 'Unable to fetch Google Maps place details right now.'
        );
        setStatus('error');
      } finally {
        inFlightRef.current = false;
      }
    },
    [placesLib]
  );

  useEffect(() => {
    if (!placesLib) return;
    const key = `${DEFAULT_KORBA_QUERY}#${refreshNonce}`;
    void fetchPlaceAndPhotos(key);
  }, [placesLib, refreshNonce, fetchPlaceAndPhotos]);

  const refreshPhotos = useCallback(() => {
    lastFetchedKeyRef.current = null;
    inFlightRef.current = false;
    setRefreshNonce((prev) => prev + 1);
  }, []);

  return (
    <GoogleMapsPlacesContext.Provider
      value={{
        hasApiKey: true,
        status,
        errorMessage,
        placeInfo,
        photos,
        liveReviews,
        refreshPhotos,
      }}
    >
      {children}
    </GoogleMapsPlacesContext.Provider>
  );
};

export const GoogleMapsPlacesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  if (!MAPS_API_KEY) {
    return (
      <GoogleMapsPlacesContext.Provider
        value={{
          hasApiKey: false,
          status: 'no-key',
          errorMessage: null,
          placeInfo: null,
          photos: [],
          liveReviews: [],
          refreshPhotos: () => {},
        }}
      >
        {children}
      </GoogleMapsPlacesContext.Provider>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      region="IN"
      language="en"
    >
      <PlacesLibraryFetcher>{children}</PlacesLibraryFetcher>
    </APIProvider>
  );
};

export function useGoogleMapsPlaces() {
  return useContext(GoogleMapsPlacesContext);
}
