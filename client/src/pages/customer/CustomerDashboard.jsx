import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Calendar, Heart, Bell, Search, ArrowRight, Star } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import WorkerCard from '../../components/common/WorkerCard';
import PremiumButton from '../../components/common/PremiumButton';
import Modal from '../../components/common/Modal';
import RatingStars from '../../components/common/RatingStars';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import BroadcastBookingModal from '../../components/common/BroadcastBookingModal';
import API from '../../services/api';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notifications, showToast } = useNotification();

  const [stats, setStats] = useState({ totalBookings: 0, favoritesCount: 0, unreadNotifications: 0 });
  const [recommendedWorkers, setRecommendedWorkers] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const [broadcastModalOpen, setBroadcastModalOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ categories: [], workers: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (searchQuery.trim().length > 0) {
      const timer = setTimeout(async () => {
        try {
          const res = await API.get(`/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
          if (res.success) {
            setSuggestions(res.data);
            setShowSuggestions(true);
          }
        } catch (err) {
          console.error('Suggestions error:', err);
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSuggestions({ categories: [], workers: [] });
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const fetchDashboard = async () => {
    try {
      const [res, bookingsRes] = await Promise.all([
        API.get('/customers/dashboard'),
        API.get('/bookings?status=completed'),
      ]);
      if (res.success) {
        setStats(res.data.stats || {});
        setRecommendedWorkers(res.data.recommendedWorkers || []);
      }
      if (bookingsRes.success) {
        const list = Array.isArray(bookingsRes.data)
          ? bookingsRes.data
          : bookingsRes.data?.bookings || [];
        setPendingReviews(list.filter((b) => !b.isReviewed));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleOpenReview = (booking) => {
    setSelectedBooking(booking);
    setRating(5);
    setComment('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    try {
      const res = await API.post('/reviews', {
        booking: selectedBooking._id,
        worker: selectedBooking.worker._id,
        rating,
        comment,
      });
      if (res.success) {
        showToast('Review Saved', 'Thank you for your feedback.', 'success');
        setReviewModalOpen(false);
        setPendingReviews((prev) => prev.filter((p) => p._id !== selectedBooking._id));
        fetchDashboard();
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <DashboardLayout
      title={`Hi, ${user?.name || 'User'}!`}
      subtitle="Welcome back to your account"
    >
      <div className="relative mb-8 z-30">
        <GlassCard hover={false} className="p-4 sm:p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/customer/search?q=${encodeURIComponent(searchQuery)}`);
              setShowSuggestions(false);
            }}
            className="flex flex-col md:flex-row items-center gap-3"
          >
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-accent-main absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.trim() && setShowSuggestions(true)}
                placeholder="Search for services or workers..."
                className="w-full min-h-[48px] pl-12 pr-5 py-3 text-sm font-medium"
                autoComplete="off"
              />
            </div>
            <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
              <PremiumButton type="submit" variant="gold" size="md" icon={Search} className="flex-1 md:flex-none">
                Search
              </PremiumButton>
              <PremiumButton
                type="button"
                variant="outline"
                size="md"
                icon={Sparkles}
                className="flex-1 md:flex-none"
                onClick={() => setBroadcastModalOpen(true)}
              >
                Post Request
              </PremiumButton>
            </div>
          </form>
        </GlassCard>

        {showSuggestions && (suggestions.categories.length > 0 || suggestions.workers.length > 0) && (
          <div className="absolute top-full left-0 right-0 mt-2.5 wl-glass-elevated overflow-hidden z-30 max-h-[400px] overflow-y-auto custom-scrollbar animate-slide-up-fade">
            {suggestions.categories.length > 0 && (
              <div className="p-2 border-b border-white/60">
                {suggestions.categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => navigate(`/customer/search?category=${cat.slug}`)}
                    className="w-full min-h-[44px] text-left px-4 py-2.5 rounded-2xl hover:bg-white/65 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-accent-main" />
                    <span className="text-sm font-semibold text-text-primary">{cat.name}</span>
                  </button>
                ))}
              </div>
            )}
            {suggestions.workers.length > 0 && (
              <div className="p-2">
                {suggestions.workers.map((w) => (
                  <button
                    key={w._id}
                    type="button"
                    onClick={() => navigate(`/workers/${w._id}`)}
                    className="w-full min-h-[48px] text-left px-4 py-2.5 rounded-2xl hover:bg-white/65 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <img
                      src={getImageUrl(w.avatar, DEFAULT_AVATAR(w.name))}
                      alt={w.name}
                      onError={(e) => handleImageError(e, DEFAULT_AVATAR(w.name))}
                      className="w-9 h-9 rounded-full object-cover border border-white"
                    />
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{w.name}</p>
                      <p className="text-xs text-text-muted font-medium">{w.profession}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-8">
        {[
          { label: 'My Bookings', val: stats.totalBookings || 0, icon: Calendar, color: 'text-accent-main' },
          { label: 'Favorites', val: stats.favoritesCount || 0, icon: Heart, color: 'text-accent-main' },
          { label: 'Alerts', val: notifications.filter((n) => !n.isRead).length || 0, icon: Bell, color: 'text-accent-main' },
        ].map((s, i) => (
          <GlassCard key={i} className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-2.5 sm:gap-4 p-3.5 sm:p-5 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/65 flex items-center justify-center border border-white/85 group-hover:bg-accent-main transition-colors shrink-0">
              <s.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${s.color} group-hover:text-white transition-colors`} />
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-2xl font-extrabold text-text-primary tracking-tight leading-none">
                {s.val}
              </p>
              <p className="text-[11px] sm:text-xs font-semibold text-text-secondary mt-1 truncate">
                {s.label}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      {pendingReviews.length > 0 && (
        <div className="mb-10">
          <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#FF8A3D] fill-[#FF8A3D]" /> Pending Reviews
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingReviews.map((b) => (
              <GlassCard key={b._id} className="p-4 sm:p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={getImageUrl(b.worker?.avatar, DEFAULT_AVATAR(b.worker?.name || 'P'))}
                    alt={b.worker?.name}
                    onError={(e) => handleImageError(e, DEFAULT_AVATAR(b.worker?.name || 'P'))}
                    className="w-12 h-12 rounded-2xl object-cover border border-white/80 shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-text-primary truncate">{b.worker?.name}</h4>
                    <p className="text-xs text-accent-main font-semibold mt-0.5">{b.worker?.profession}</p>
                  </div>
                </div>
                <PremiumButton variant="gold" size="sm" onClick={() => handleOpenReview(b)}>
                  Review
                </PremiumButton>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      <div className="mb-10">
        <div className="flex items-center justify-between mb-5 px-1">
          <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-main" /> Recommended for You
          </h3>
          <Link
            to="/customer/search"
            className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-full text-xs font-semibold text-accent-main hover:bg-white/50 transition-colors"
          >
            See All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : recommendedWorkers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recommendedWorkers.map((w) => (
              <WorkerCard
                key={w._id}
                worker={w}
                onBook={(worker) => navigate(`/workers/${worker._id}?book=true`)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Sparkles}
            title="No recommendations yet"
            description="Search for local professionals to find help nearby."
            action={
              <PremiumButton variant="gold" size="md" onClick={() => navigate('/customer/search')}>
                Find Workers
              </PremiumButton>
            }
          />
        )}
      </div>

      <BroadcastBookingModal
        isOpen={broadcastModalOpen}
        onClose={() => setBroadcastModalOpen(false)}
        onBroadcast={() => {
          showToast('Request Sent', 'Your request has been posted.', 'success');
          fetchDashboard();
        }}
      />

      {reviewModalOpen && (
        <Modal isOpen={reviewModalOpen} onClose={() => setReviewModalOpen(false)} title="Give Feedback">
          <form onSubmit={handleSubmitReview} className="space-y-5 pt-1">
            <div className="flex flex-col items-center gap-3 p-4 rounded-[20px] bg-white/50 border border-white/75">
              <p className="text-xs font-semibold text-accent-main">Rate your experience</p>
              <RatingStars rating={rating} interactive={true} onChange={setRating} size="lg" />
            </div>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us what you liked or how they can improve..."
              className="w-full p-4 text-sm font-medium resize-none"
              required
            />
            <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={reviewLoading}>
              Submit Review
            </PremiumButton>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default CustomerDashboard;
