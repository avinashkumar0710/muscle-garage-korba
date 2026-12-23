import React, { useState, useEffect } from 'react';
import {
  Star,
  ThumbsUp,
  Search,
  MessageSquarePlus,
  Check,
  X,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { GYM_DATA, Review } from '../data/gymData';
import { useGoogleMapsPlaces } from '../context/GoogleMapsPlacesContext';
import { sanitizeTextInput, useFormSpamGuard } from '../utils/spamProtection';
import { trackEvent } from '../utils/analytics';

const USER_REVIEWS_STORAGE_KEY = 'muscle_garage_user_reviews_v1';
const VALID_CATEGORIES: Review['category'][] = [
  'Equipment',
  'Trainers',
  'Atmosphere',
  'Value',
  'General',
];

function loadUserReviews(): Review[] {
  try {
    const raw = localStorage.getItem(USER_REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .slice(0, 25)
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map((item, idx) => {
        const rating =
          typeof item.rating === 'number' && Number.isFinite(item.rating)
            ? Math.min(5, Math.max(1, Math.round(item.rating)))
            : 5;
        const category = VALID_CATEGORIES.includes(item.category as Review['category'])
          ? (item.category as Review['category'])
          : 'General';
        return {
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.slice(0, 64)
              : `user-rev-${idx}`,
          author:
            typeof item.author === 'string' && item.author.trim()
              ? item.author.trim().slice(0, 80)
              : 'Member',
          rating,
          date:
            typeof item.date === 'string' && item.date.trim()
              ? item.date.slice(0, 40)
              : 'Recently added',
          category,
          verified: false,
          comment:
            typeof item.comment === 'string' && item.comment.trim()
              ? item.comment.trim().slice(0, 600)
              : '',
          likes:
            typeof item.likes === 'number' && Number.isFinite(item.likes)
              ? Math.max(0, Math.round(item.likes))
              : 1,
          tags: [category, 'Member note'],
        };
      })
      .filter((r) => Boolean(r.comment));
  } catch {
    return [];
  }
}

const AVATAR_COLORS = [
  'bg-lime-100 text-lime-900 border-lime-300',
  'bg-[#14161A] text-[#D4F018] border-[#2C313A]',
  'bg-amber-100 text-amber-900 border-amber-300',
  'bg-[#EAE7DD] text-[#14161A] border-[#D5D0C3]',
];

export const ReviewsSection: React.FC = () => {
  const { placeInfo, liveReviews } = useGoogleMapsPlaces();

  const [userReviews, setUserReviews] = useState<Review[]>(() => loadUserReviews());
  const [reviewsList, setReviewsList] = useState<Review[]>(() => [
    ...loadUserReviews(),
    ...GYM_DATA.reviews,
  ]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStars, setSelectedStars] = useState<number | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedReviews, setLikedReviews] = useState<Record<string, boolean>>({});

  const [showModal, setShowModal] = useState(false);
  const [newAuthor, setNewAuthor] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newCategory, setNewCategory] = useState<Review['category']>('Equipment');
  const [newComment, setNewComment] = useState('');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const reviewSpamGuard = useFormSpamGuard('write_review', 45);

  const categories = ['All', 'Equipment', 'Trainers', 'Atmosphere', 'Value', 'General'];

  useEffect(() => {
    try {
      localStorage.setItem(USER_REVIEWS_STORAGE_KEY, JSON.stringify(userReviews));
    } catch {
      /* ignore */
    }
  }, [userReviews]);

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showModal]);

  const handleLike = (id: string) => {
    setLikedReviews((prev) => {
      const isCurrentlyLiked = prev[id];
      const updated = { ...prev, [id]: !isCurrentlyLiked };

      setReviewsList((current) =>
        current.map((r) =>
          r.id === id ? { ...r, likes: isCurrentlyLiked ? Math.max(0, r.likes - 1) : r.likes + 1 } : r
        )
      );

      return updated;
    });
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = sanitizeTextInput(newAuthor, 80);
    const cleanComment = sanitizeTextInput(newComment, 600);
    if (!cleanAuthor || !cleanComment) return;

    const check = reviewSpamGuard.validate({
      texts: [cleanAuthor, cleanComment],
      comment: cleanComment,
      minCommentLength: 10,
    });
    if (!check.ok) {
      if (check.silentDrop) {
        setSubmittedSuccess(true);
      }
      return;
    }

    const newRev: Review = {
      id: `user-rev-${Date.now()}`,
      author: cleanAuthor,
      rating: newRating,
      date: 'Added locally',
      category: newCategory,
      verified: false,
      comment: cleanComment,
      likes: 1,
      tags: [newCategory, 'Member note'],
    };

    reviewSpamGuard.recordSuccess();
    trackEvent('review_submit', { rating: newRating, category: newCategory });
    setUserReviews((prev) => [newRev, ...prev]);
    setReviewsList((prev) => [newRev, ...prev]);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setShowModal(false);
      setSubmittedSuccess(false);
      setNewAuthor('');
      setNewComment('');
      setNewRating(5);
    }, 1500);
  };

  const filteredReviews = reviewsList.filter((rev) => {
    const matchesCategory = selectedCategory === 'All' || rev.category === selectedCategory;
    const matchesStars = selectedStars === 'All' || rev.rating === selectedStars;
    const matchesSearch =
      searchQuery === '' ||
      rev.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rev.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rev.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesStars && matchesSearch;
  });

  const displayRating = placeInfo?.rating
    ? placeInfo.rating.toFixed(1)
    : String(GYM_DATA.stats.averageRating);
  const displayTotalReviews = placeInfo?.userRatingCount ?? GYM_DATA.stats.totalReviews;

  return (
    <section id="reviews" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              Member Feedback
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Member reviews
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl">
              Rated {displayRating} out of 5 across {displayTotalReviews} reviews on Google Maps and Justdial.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] font-semibold text-xs transition-colors shrink-0 cursor-pointer shadow-xs"
          >
            <MessageSquarePlus className="w-4 h-4" strokeWidth={1.75} />
            <span>Write a review</span>
          </button>
        </div>

        {/* Rating Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-2xl p-6 bg-gradient-to-br from-amber-50/75 via-[#FCFBF8] to-lime-50/65 border border-amber-200 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-mono font-bold text-5xl tracking-tight text-slate-900 tabular-nums">
                  {displayRating}
                </span>
                <span className="text-base text-slate-500 font-mono">/ 5.0</span>
              </div>

              <div className="flex items-center gap-1 my-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 text-amber-500 fill-amber-500" strokeWidth={1.75} />
                ))}
              </div>

              <p className="text-sm font-bold text-slate-900">Muscle Garage, Transport Nagar</p>
              <p className="text-xs text-slate-600 mt-1">
                Based on {displayTotalReviews} Google Maps and Justdial reviews
              </p>
            </div>

            <div className="pt-4 border-t border-amber-200/70 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Google rating</span>
                <span className="font-semibold text-slate-900">{displayRating} / 5</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Check-in platform</span>
                <span className="font-semibold text-lime-800">EnterGYM</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 mg-card rounded-2xl p-6 space-y-3">
            <h2 className="text-xs font-semibold text-slate-700 mb-2">Rating distribution</h2>

            {GYM_DATA.stats.distribution.map((dist) => (
              <div key={dist.stars} className="flex items-center gap-3 text-xs font-mono tabular-nums">
                <span className="w-10 text-slate-900 shrink-0 flex items-center gap-1 font-semibold">
                  {dist.stars}
                  <Star className="w-3 h-3 text-amber-500 fill-amber-500" strokeWidth={1.75} />
                </span>

                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${dist.stars === 5 ? 'bg-amber-500' : 'bg-[#14161A]'}`}
                    style={{ width: `${dist.percentage}%` }}
                  />
                </div>

                <span className="w-10 text-right text-slate-600">{dist.percentage}%</span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 mg-card rounded-2xl p-6 space-y-3">
            <h2 className="text-xs font-semibold text-slate-700 mb-2">Category scores</h2>

            {GYM_DATA.stats.categories.map((cat) => (
              <div key={cat.name} className="space-y-1.5 font-mono tabular-nums">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-sans font-medium text-slate-700">{cat.name}</span>
                  <span className="font-semibold text-slate-900">{cat.score} / 5.0</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-lime-600 rounded-full"
                    style={{ width: `${(cat.score / 5.0) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Google Maps Reviews when available */}
        {liveReviews.length > 0 && (
          <div className="mg-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                  <span>Google Maps reviews</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fetched from Google Maps for {placeInfo?.displayName || 'Muscle Garage Korba'}
                </p>
              </div>
              {placeInfo?.googleMapsUri && (
                <a
                  href={placeInfo.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-semibold self-start sm:self-auto"
                >
                  <span>View on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {liveReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {rev.authorUri ? (
                        <a
                          href={rev.authorUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold text-slate-900 hover:underline truncate"
                        >
                          {rev.authorName}
                        </a>
                      ) : (
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {rev.authorName}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-amber-700 shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" strokeWidth={1.75} />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                      {rev.text}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500">{rev.relativeTime}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter Bar + Member Reviews */}
        <div className="space-y-6">
          <div className="mg-card rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search reviews"
                  aria-label="Search reviews"
                  className="w-full pl-9 pr-8 py-2 rounded-lg bg-[#FCFBF8] border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-xs self-start sm:self-auto font-mono">
                <span className="text-slate-500 mr-1 font-sans font-medium">Stars:</span>
                {(['All', 5, 4, 3, 2, 1] as const).map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setSelectedStars(star)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      selectedStars === star
                        ? 'bg-[#C6E600] text-[#14161A] border border-[#A4BF00]'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    {star === 'All' ? 'All' : `${star}★`}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200">
              <span className="text-xs text-slate-500 mr-1 font-medium">Topic:</span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#14161A] text-[#D4F018]'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredReviews.length === 0 ? (
              <div className="md:col-span-2 text-center py-12 rounded-2xl mg-card p-6">
                <p className="text-sm font-semibold text-slate-900">No reviews match these filters</p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSelectedStars('All');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs text-lime-800 hover:underline font-semibold cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              filteredReviews.map((rev, idx) => (
                <div
                  key={rev.id}
                  className="mg-card rounded-2xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center font-mono font-bold text-sm ${
                            AVATAR_COLORS[idx % AVATAR_COLORS.length]
                          }`}
                        >
                          {rev.author.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 text-sm">{rev.author}</h3>
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                                rev.verified
                                  ? 'bg-lime-100 text-lime-900 border border-lime-200'
                                  : 'bg-amber-100 text-amber-900 border border-amber-200'
                              }`}
                            >
                              {rev.verified ? 'Listed review' : 'Local submission'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 font-mono">{rev.date}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                            }`}
                            strokeWidth={1.75}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                      {rev.tags.map((t, i) => (
                        <span key={i} className="bg-slate-100 px-2 py-0.5 rounded">
                          {t}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLike(rev.id)}
                      className={`inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                        likedReviews[rev.id]
                          ? 'bg-[#14161A] border-[#14161A] text-[#D4F018]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span className="tabular-nums">{rev.likes}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Review Dialog */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-[#FCFBF8] border border-[#E5E1D8] text-slate-900 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 id="review-dialog-title" className="text-base font-bold text-slate-900">
                Write a review
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            {submittedSuccess ? (
              <div className="py-8 text-center space-y-2">
                <Check className="w-8 h-8 text-lime-700 mx-auto" strokeWidth={2} />
                <h3 className="text-base font-bold text-slate-900">Review saved locally</h3>
                <p className="text-xs text-slate-600">
                  Thank you for sharing feedback on Muscle Garage Korba.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-4 text-xs">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="rev-website">Leave blank</label>
                  <input
                    id="rev-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={reviewSpamGuard.honeypot}
                    onChange={(e) => reviewSpamGuard.setHoneypot(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="rev-author" className="block text-slate-700 mb-1.5 font-semibold">
                    Your name
                  </label>
                  <input
                    id="rev-author"
                    type="text"
                    required
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Sunil Mahant"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <span className="block text-slate-700 mb-1.5 font-semibold">Rating</span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} stars`}
                        onClick={() => setNewRating(star)}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newRating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'
                          }`}
                          strokeWidth={1.75}
                        />
                      </button>
                    ))}
                    <span className="text-slate-900 ml-2 font-mono font-semibold tabular-nums">
                      {newRating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="rev-cat" className="block text-slate-700 mb-1.5 font-semibold">
                    Topic
                  </label>
                  <select
                    id="rev-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Review['category'])}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-lime-600"
                  >
                    <option value="Equipment">Equipment &amp; machines</option>
                    <option value="Trainers">Trainers &amp; coaching</option>
                    <option value="Atmosphere">Gym atmosphere</option>
                    <option value="Value">Value for money</option>
                    <option value="General">General experience</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="rev-comment" className="block text-slate-700 mb-1.5 font-semibold">
                    Feedback
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    rows={3}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Share your experience with equipment, floor trainers, or shift crowd"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600 resize-none"
                  />
                </div>

                {reviewSpamGuard.spamError && (
                  <p role="alert" className="text-xs font-medium text-amber-900 bg-amber-100/90 border border-amber-300 rounded-lg px-3 py-2">
                    {reviewSpamGuard.spamError}
                  </p>
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-lg text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 cursor-pointer font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg font-semibold bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] cursor-pointer"
                  >
                    Save review
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
