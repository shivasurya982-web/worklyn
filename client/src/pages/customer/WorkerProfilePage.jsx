import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  Star,
  MapPin,
  MessageSquare,
  Heart,
  Clock,
  Calendar,
  Sparkles,
  LayoutGrid,
  Maximize2,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { getImageUrl, handleImageError, DEFAULT_AVATAR, DEFAULT_COVER } from '../../utils/imageUtils';
import Badge from '../../components/common/Badge';
import RatingStars from '../../components/common/RatingStars';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import API from '../../services/api';

/* ── Review Item Component ── */
const ReviewItem = ({ review }) => {
  const [showComment, setShowComment] = useState(false);

  return (
    <div className="p-4 sm:p-5 rounded-[22px] bg-white/50 border border-white/75 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={getImageUrl(review.customer?.avatar, DEFAULT_AVATAR(review.customer?.name || 'Customer'))}
            alt={review.customer?.name}
            onError={(e) => handleImageError(e, DEFAULT_AVATAR(review.customer?.name || 'Customer'))}
            className="w-10 h-10 rounded-full object-cover border border-white shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <span className="text-sm font-bold text-text-primary truncate block">
              {review.customer?.name || 'Customer'}
            </span>
            <p className="text-xs font-medium text-text-muted">Verified Customer</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <RatingStars rating={review.rating} size="xs" />
          <button
            type="button"
            onClick={() => setShowComment(!showComment)}
            className="min-h-[36px] px-2 text-xs font-semibold text-accent-main hover:underline cursor-pointer"
          >
            {showComment ? 'Hide Review' : 'Read Review'}
          </button>
        </div>
      </div>

      {showComment && (
        <div className="animate-fade-in pt-2 border-t border-white/60">
          <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
            &ldquo;{review.comment}&rdquo;
          </p>
          {review.workerReply && (
            <div className="p-3.5 bg-white/65 rounded-2xl text-xs text-text-primary mt-3 border border-white/80 ml-3">
              <span className="font-bold text-accent-main block mb-1">Worker&apos;s Reply:</span>
              <p className="font-medium">&ldquo;{review.workerReply}&rdquo;</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const WorkerProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, role, user } = useAuth();
  const { showToast } = useNotification();

  const [worker, setWorker] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [pendingBookingForReview, setPendingBooking] = useState(null);

  // Auto-open booking modal if query param exists
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('book') === 'true') {
      setBookingModalOpen(true);
    }
  }, [location.search]);

  // Booking State
  const [bookingType, setBookingType] = useState('small'); // 'small' or 'large'
  const [bookingDate, setBookingDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingTime, setBookingTime] = useState('10:00');
  const [workingHours, setWorkingHours] = useState('full-day');
  const [customHours, setCustomHours] = useState('');
  const [workDescription, setWorkDescription] = useState('');
  const [serviceAddress, setServiceAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zip: user?.address?.zip || '',
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  // Review State
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    fetchWorkerData();
    if (isAuthenticated && role === 'customer') {
      fetchFavoriteStatus();
      checkPendingReview();
    }
  }, [id, isAuthenticated, role]);

  const checkPendingReview = async () => {
    try {
      const res = await API.get('/bookings?status=completed');
      if (res.success) {
        const list = Array.isArray(res.data) ? res.data : res.data?.bookings || [];
        const pending = list.find(
          (b) => String(b.worker?._id || b.worker) === String(id) && !b.isReviewed
        );
        setPendingBooking(pending || null);
      }
    } catch (err) {}
  };

  const fetchWorkerData = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/workers/${id}/public`);
      if (res.success && res.data.worker) {
        setWorker(res.data.worker);
        setReviews(res.data.reviews || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFavoriteStatus = async () => {
    try {
      const res = await API.get('/customers/favorites');
      if (res.success && res.data) {
        const favWorkerIds = (res.data || []).map((f) =>
          (f.worker?._id || f.worker || f._id || f).toString()
        );
        setIsFavorite(favWorkerIds.includes(String(id)));
      }
    } catch {
      // silent
    }
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated || role !== 'customer') {
      showToast('Login Required', 'Please login to save workers to your favorites.', 'info');
      navigate('/login');
      return;
    }
    try {
      if (isFavorite) {
        await API.delete(`/customers/favorites/${id}`);
        setIsFavorite(false);
        showToast('Removed', 'Worker removed from favorites.', 'info');
      } else {
        await API.post(`/customers/favorites/${id}`);
        setIsFavorite(true);
        showToast('Saved', 'Worker added to favorites!', 'success');
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Login Required', 'Please login to book a service.', 'info');
      navigate('/login');
      return;
    }

    if (bookingType === 'large' && !endDate) {
      showToast('Date Required', 'Please select an end date for large works.', 'error');
      return;
    }

    setBookingLoading(true);
    try {
      const payload = {
        worker: worker._id,
        bookingType,
        scheduledDate: bookingDate,
        description: workDescription,
        address: serviceAddress,
        estimatedCost: worker.pricing?.hourly || 350,
      };

      if (bookingType === 'small') {
        payload.scheduledTime = bookingTime;
      } else {
        payload.endDate = endDate;
        payload.scheduledTime = '00:00';
        payload.workingHours =
          workingHours === 'full-day' ? 'Full Day (8am - 8pm)' : customHours;
      }

      const res = await API.post('/bookings', payload);

      if (res.success) {
        showToast('Booking Successful!', 'The worker has been notified.', 'success');
        setBookingModalOpen(false);
        navigate('/customer/bookings');
      }
    } catch (err) {
      showToast('Booking Error', err.message, 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || !pendingBookingForReview) return;

    setReviewLoading(true);
    try {
      const res = await API.post('/reviews', {
        worker: worker._id,
        booking: pendingBookingForReview._id,
        rating: newRating,
        comment: newComment,
      });

      if (res.success) {
        showToast('Review Submitted', 'Thank you for your feedback.', 'success');
        setReviewModalOpen(false);
        setNewComment('');
        setPendingBooking(null);
        fetchWorkerData();
      }
    } catch (err) {
      showToast('Review Error', err.message, 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleStartChat = () => {
    if (!isAuthenticated) {
      showToast('Login Required', 'Please login to start a chat.', 'info');
      navigate('/login');
      return;
    }
    navigate(`/customer/messages?worker=${worker._id}`);
  };

  if (loading) {
    return <LoadingSpinner fullScreen message="Loading worker profile..." />;
  }

  if (!worker) {
    return (
      <div className="min-h-screen min-h-dvh bg-transparent flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center pt-24 pb-16 px-4 relative z-10">
          <EmptyState
            icon={Sparkles}
            title="Worker Not Found"
            description="We could not find the worker profile you are looking for."
            action={
              <PremiumButton variant="gold" size="lg" onClick={() => navigate('/search')}>
                Go Back to Search
              </PremiumButton>
            }
          />
        </div>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col relative overflow-x-clip">
      <Navbar />

      <main className="pt-24 sm:pt-28 pb-20 flex-1 container-responsive relative z-10">
        {/* Profile Header */}
        <GlassCard hover={false} className="p-0 overflow-hidden mb-8">
          <div className="relative h-48 sm:h-64 md:h-72 overflow-hidden">
            <img
              src={getImageUrl(worker.coverImage, DEFAULT_COVER)}
              alt="Cover"
              onError={(e) => handleImageError(e, DEFAULT_COVER)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2A1517]/55 via-[#2A1517]/15 to-transparent" />
          </div>

          <div className="p-5 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left -mt-16 sm:-mt-20 relative z-10">
              <div className="relative shrink-0">
                <img
                  src={getImageUrl(worker.avatar, DEFAULT_AVATAR(worker.name))}
                  alt={worker.name}
                  onError={(e) => handleImageError(e, DEFAULT_AVATAR(worker.name))}
                  className="w-24 h-24 md:w-28 md:h-28 rounded-[24px] object-cover border-4 border-white shadow-md"
                />
                {worker.isAvailable && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#147A4B] rounded-full border-2 border-white shadow-xs" />
                )}
              </div>
              <div className="min-w-0 pt-2">
                <div className="flex flex-col sm:flex-row items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-text-primary tracking-tight">
                    {worker.name}
                  </h1>
                  {worker.isVerified && (
                    <Badge variant="verified" size="sm">
                      <CheckCircle2 className="w-3.5 h-3.5 text-white" /> Verified
                    </Badge>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-2.5">
                  <Badge variant="orange" size="sm">
                    {worker.profession}
                  </Badge>
                  {worker.category && (
                    <Badge variant="default" size="sm">
                      {worker.category.name}
                    </Badge>
                  )}
                </div>
                <p className="text-xs font-semibold text-text-secondary mt-2.5 flex items-center justify-center sm:justify-start gap-1.5">
                  <MapPin className="w-4 h-4 text-accent-main" /> {worker.address?.city || 'Local Area'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap justify-center sm:justify-end">
              <PremiumButton
                type="button"
                variant="outline"
                size="md"
                icon={MessageSquare}
                onClick={handleStartChat}
              >
                Chat for Pricing
              </PremiumButton>

              <PremiumButton
                type="button"
                variant={isFavorite ? 'danger' : 'outline'}
                size="md"
                icon={Heart}
                onClick={handleToggleFavorite}
              >
                {isFavorite ? 'Saved' : 'Save'}
              </PremiumButton>

              <PremiumButton
                type="button"
                variant="gold"
                size="md"
                onClick={() => setBookingModalOpen(true)}
                disabled={!worker.isAvailable}
                className="w-full sm:w-auto"
              >
                {worker.isAvailable ? 'Book Now' : 'Not Available'}
              </PremiumButton>
            </div>
          </div>
        </GlassCard>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6 sm:space-y-8">
            {/* About */}
            <GlassCard goldBorder hover={false}>
              <h3 className="font-bold text-lg text-text-primary mb-3 flex items-center gap-2.5">
                <span className="w-1.5 h-5 bg-accent-main rounded-full" /> Bio
              </h3>
              <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
                &ldquo;{worker.description || 'Professional local service provider with years of experience.'}&rdquo;
              </p>
            </GlassCard>

            {/* Portfolio */}
            {worker.portfolio?.length > 0 && (
              <GlassCard hover={false}>
                <h3 className="font-bold text-lg text-text-primary mb-5 flex items-center gap-2.5">
                  <span className="w-1.5 h-5 bg-accent-main rounded-full" /> Work Photos
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {worker.portfolio.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col rounded-[22px] overflow-hidden border border-white/80 bg-white/50 group shadow-xs"
                    >
                      <div className="h-48 overflow-hidden relative">
                        <img
                          src={getImageUrl(item.url || item, DEFAULT_COVER)}
                          alt={item.title || `Work Photo ${idx}`}
                          onError={(e) => handleImageError(e, DEFAULT_COVER)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <h4 className="font-bold text-sm text-text-primary mb-1">
                          {item.title || `Job Completion #${idx + 1}`}
                        </h4>
                        <p className="text-xs text-text-secondary font-medium italic leading-relaxed line-clamp-2">
                          {item.description ? `"${item.description}"` : 'Photo of a successfully completed job.'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            )}

            {/* Reviews */}
            <GlassCard hover={false}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                <div>
                  <h3 className="font-bold text-lg text-text-primary flex items-center gap-2.5">
                    <span className="w-1.5 h-5 bg-accent-main rounded-full" /> Reviews
                  </h3>
                  <div className="flex items-center gap-2 mt-2">
                    <RatingStars rating={worker.rating || 0} size="xs" />
                    <span className="text-xs font-semibold text-accent-main">
                      ({worker.rating || 0} Rating)
                    </span>
                  </div>
                </div>

                {pendingBookingForReview && (
                  <PremiumButton
                    variant="outline"
                    size="sm"
                    icon={Star}
                    onClick={() => setReviewModalOpen(true)}
                  >
                    Write Review
                  </PremiumButton>
                )}
              </div>

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <ReviewItem key={r._id} review={r} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white/40 rounded-[22px] border border-white/70">
                  <p className="text-xs font-semibold text-text-muted">No reviews yet.</p>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <GlassCard orangeBorder hover={false} className="space-y-5">
              <h3 className="font-bold text-base text-text-primary border-b border-white/60 pb-3.5">
                Details
              </h3>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3.5 bg-white/50 rounded-[18px] border border-white/75">
                  <span className="text-xs font-semibold text-text-muted">Status</span>
                  <Badge variant="verified" size="xs">
                    Active
                  </Badge>
                </div>

                <div className="flex flex-col p-3.5 bg-white/50 rounded-[18px] border border-white/75 space-y-1">
                  <span className="text-xs font-semibold text-text-muted">Pricing</span>
                  <p className="text-sm font-bold text-text-primary">Price varies by work</p>
                  <p className="text-xs text-accent-main font-semibold">Contact worker for a quote</p>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-white/50 rounded-[18px] border border-white/75">
                  <span className="text-xs font-semibold text-text-muted">Experience</span>
                  <span className="font-bold text-text-primary text-sm">
                    {worker.experience || 0} Years
                  </span>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-white/50 rounded-[18px] border border-white/75">
                  <span className="text-xs font-semibold text-text-muted">Jobs Completed</span>
                  <span className="font-bold text-text-primary text-sm">
                    {worker.completedJobs || 0} Done
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <PremiumButton
                  type="button"
                  variant="outline"
                  size="md"
                  fullWidth
                  icon={MessageSquare}
                  onClick={handleStartChat}
                >
                  Chat for Pricing
                </PremiumButton>

                <PremiumButton
                  type="button"
                  variant="gold"
                  size="lg"
                  fullWidth
                  onClick={() => setBookingModalOpen(true)}
                  disabled={!worker.isAvailable}
                >
                  {worker.isAvailable ? 'Book Service' : 'Busy'}
                </PremiumButton>
              </div>
            </GlassCard>
          </div>
        </div>
      </main>

      {/* Booking Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={`Book Service: ${worker.name}`}
      >
        <form onSubmit={handleCreateBooking} className="space-y-5 pt-1">
          {/* Booking Type Toggle */}
          <div className="flex bg-white/50 p-1.5 rounded-full border border-white/80">
            <button
              type="button"
              onClick={() => setBookingType('small')}
              className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                bookingType === 'small'
                  ? 'bg-accent-main text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <LayoutGrid className="w-4 h-4" /> Small Work
            </button>
            <button
              type="button"
              onClick={() => setBookingType('large')}
              className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                bookingType === 'large'
                  ? 'bg-accent-main text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Maximize2 className="w-4 h-4" /> Large Work
            </button>
          </div>

          <div className="bg-white/45 p-4 sm:p-5 rounded-[22px] border border-white/75 space-y-4">
            {bookingType === 'small' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Work Date</label>
                  <div
                    className="relative cursor-pointer"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input?.showPicker) input.showPicker();
                    }}
                  >
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                    <input
                      type="date"
                      min={today}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Start Time</label>
                  <div
                    className="relative cursor-pointer"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input?.showPicker) input.showPicker();
                    }}
                  >
                    <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                    <input
                      type="time"
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                      required
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-accent-main block">Start Date</label>
                    <div
                      className="relative cursor-pointer"
                      onClick={(e) => {
                        const input = e.currentTarget.querySelector('input');
                        if (input?.showPicker) input.showPicker();
                      }}
                    >
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                      <input
                        type="date"
                        min={today}
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-accent-main block">End Date</label>
                    <div
                      className="relative cursor-pointer"
                      onClick={(e) => {
                        const input = e.currentTarget.querySelector('input');
                        if (input?.showPicker) input.showPicker();
                      }}
                    >
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                      <input
                        type="date"
                        min={bookingDate || today}
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-accent-main block">
                    Daily Availability
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setWorkingHours('full-day')}
                      className={`min-h-[44px] py-2.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                        workingHours === 'full-day'
                          ? 'bg-accent-main text-white border-accent-main'
                          : 'bg-white/60 border-white/80 text-text-secondary'
                      }`}
                    >
                      Full Day
                    </button>
                    <button
                      type="button"
                      onClick={() => setWorkingHours('custom')}
                      className={`min-h-[44px] py-2.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                        workingHours === 'custom'
                          ? 'bg-accent-main text-white border-accent-main'
                          : 'bg-white/60 border-white/80 text-text-secondary'
                      }`}
                    >
                      Custom Time
                    </button>
                  </div>
                  {workingHours === 'custom' && (
                    <input
                      type="text"
                      placeholder="e.g. 9 AM - 1 PM"
                      value={customHours}
                      onChange={(e) => setCustomHours(e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium mt-2"
                      required={workingHours === 'custom'}
                    />
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">Job Description</label>
              <textarea
                rows={3}
                value={workDescription}
                onChange={(e) => setWorkDescription(e.target.value)}
                placeholder="Explain the work details here..."
                className="w-full p-3.5 text-sm font-medium resize-none"
                required
              />
            </div>

            <div className="space-y-3 pt-2 border-t border-white/60">
              <label className="text-xs font-bold text-text-primary block">Address</label>
              <div className="grid grid-cols-1 gap-3">
                <input
                  type="text"
                  placeholder="Street and Area"
                  value={serviceAddress.street}
                  onChange={(e) => setServiceAddress({ ...serviceAddress, street: e.target.value })}
                  className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                  required
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="City"
                    value={serviceAddress.city}
                    onChange={(e) => setServiceAddress({ ...serviceAddress, city: e.target.value })}
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                    required
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={serviceAddress.state}
                    onChange={(e) => setServiceAddress({ ...serviceAddress, state: e.target.value })}
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Pin Code"
                    value={serviceAddress.zip}
                    onChange={(e) => setServiceAddress({ ...serviceAddress, zip: e.target.value })}
                    className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium sm:col-span-2"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={bookingLoading}>
            Confirm {bookingType === 'large' ? 'Project' : 'Booking'}
          </PremiumButton>
        </form>
      </Modal>

      {/* Review Modal */}
      {reviewModalOpen && (
        <Modal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          title={`Review ${worker.name}`}
        >
          <form onSubmit={handleSubmitReview} className="space-y-5 pt-1">
            <div className="bg-white/50 p-5 rounded-[20px] border border-white/75 flex flex-col items-center gap-3">
              <label className="text-xs font-semibold text-accent-main">Rate your experience</label>
              <RatingStars
                rating={newRating}
                interactive={true}
                onChange={(stars) => setNewRating(stars)}
                size="lg"
              />
            </div>
            <textarea
              rows={4}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Tell us about your experience..."
              className="w-full p-4 text-sm font-medium resize-none"
              required
            />
            <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={reviewLoading}>
              Submit Review
            </PremiumButton>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default WorkerProfilePage;
