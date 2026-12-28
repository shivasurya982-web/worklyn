import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import Badge from '../../components/common/Badge';
import PremiumButton from '../../components/common/PremiumButton';
import RatingStars from '../../components/common/RatingStars';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { Calendar, Clock, MapPin, MessageSquare, Star, Trash2, Maximize2, LayoutGrid } from 'lucide-react';
import API from '../../services/api';

const CustomerBookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await API.get('/bookings');
      if (res.success) {
        setBookings(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Are you sure you want to remove this booking from your history?')) return;
    try {
      const res = await API.delete(`/bookings/${id}`);
      if (res.success) {
        setBookings((prev) => prev.filter((b) => b._id !== id));
        showToast('Booking Removed', 'Booking history updated.', 'success');
      }
    } catch (err) {
      showToast('Error', err.message || 'Could not delete booking', 'error');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    const reason = prompt('Please enter the reason for cancellation:');
    if (reason === null) return;

    try {
      const res = await API.put(`/bookings/${bookingId}/cancel`, { reason });
      if (res.success) {
        showToast('Booking Cancelled', 'Your booking request was cancelled successfully.', 'info');
        fetchBookings();
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleOpenReviewModal = (booking) => {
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
        showToast('Review Submitted', 'Thank you for your rating!', 'success');
        setReviewModalOpen(false);
        fetchBookings();
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Booking Registry"
      subtitle="View, track, and manage your service bookings"
    >
      {loading ? (
        <SkeletonList count={3} />
      ) : bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <GlassCard key={booking._id} hover={false} className="p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                {/* Worker Details */}
                <div
                  className="flex items-center gap-4 cursor-pointer group min-w-0"
                  onClick={() => navigate(`/workers/${booking.worker?._id}`)}
                >
                  <img
                    src={getImageUrl(booking.worker?.avatar, DEFAULT_AVATAR(booking.worker?.name || 'Pro'))}
                    onError={(e) => handleImageError(e, DEFAULT_AVATAR(booking.worker?.name || 'Pro'))}
                    alt={booking.worker?.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-white/80 shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-base text-text-primary group-hover:text-accent-main transition-colors truncate">
                        {booking.worker?.name}
                      </h4>
                      <Badge variant="gold" size="xs">
                        {booking.bookingType === 'large' ? (
                          <>
                            <Maximize2 className="w-3 h-3" /> Large
                          </>
                        ) : (
                          <>
                            <LayoutGrid className="w-3 h-3" /> Small
                          </>
                        )}
                      </Badge>
                    </div>
                    <p className="text-xs font-semibold text-accent-main mt-0.5">
                      {booking.worker?.profession}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-medium text-text-secondary">
                      {booking.bookingType === 'large' ? (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-accent-main" />{' '}
                            {new Date(booking.scheduledDate).toLocaleDateString()} -{' '}
                            {new Date(booking.endDate).toLocaleDateString()}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-accent-main" /> {booking.workingHours}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-accent-main" />{' '}
                            {new Date(booking.scheduledDate).toLocaleDateString()}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-accent-main" /> {booking.scheduledTime}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex flex-col sm:items-end gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-text-muted">Status:</span>
                    <Badge
                      variant={
                        booking.status === 'completed'
                          ? 'success'
                          : booking.status === 'pending'
                          ? 'warning'
                          : booking.status === 'cancelled'
                          ? 'danger'
                          : 'orange'
                      }
                      size="sm"
                      className="capitalize"
                    >
                      {booking.status.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <PremiumButton
                      variant="outline"
                      size="sm"
                      icon={MessageSquare}
                      onClick={() => navigate(`/customer/messages?worker=${booking.worker?._id}`)}
                    >
                      Chat
                    </PremiumButton>

                    {['pending', 'accepted'].includes(booking.status) && (
                      <PremiumButton
                        variant="danger"
                        size="sm"
                        onClick={() => handleCancelBooking(booking._id)}
                      >
                        Cancel
                      </PremiumButton>
                    )}

                    {booking.status === 'completed' && !booking.isReviewed && (
                      <PremiumButton
                        variant="gold"
                        size="sm"
                        icon={Star}
                        onClick={() => handleOpenReviewModal(booking)}
                      >
                        Rate
                      </PremiumButton>
                    )}

                    {(booking.status === 'completed' || booking.status === 'cancelled') && (
                      <button
                        type="button"
                        onClick={() => handleDeleteBooking(booking._id)}
                        aria-label="Delete booking record"
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-50/85 text-[#B42318] border border-red-200 hover:bg-red-100 transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Booking Address & Details */}
              <div className="mt-4 pt-4 border-t border-white/60 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-text-secondary">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-accent-main shrink-0 mt-0.5" />
                  <span className="font-semibold leading-relaxed text-text-primary">
                    {booking.address?.street}, {booking.address?.city}, {booking.address?.state}
                  </span>
                </div>
                {booking.description && (
                  <div className="bg-white/45 p-3.5 rounded-[18px] border border-white/75">
                    <span className="text-[11px] font-bold block text-accent-main mb-1">
                      Details:
                    </span>
                    <p className="text-xs font-medium italic">&ldquo;{booking.description}&rdquo;</p>
                  </div>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Calendar}
          title="No bookings found"
          description="Find and book trusted professionals near you."
          action={
            <PremiumButton variant="gold" size="lg" onClick={() => navigate('/customer/search')}>
              Find Professionals
            </PremiumButton>
          }
        />
      )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <Modal
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          title={`Review ${selectedBooking?.worker?.name}`}
        >
          <form onSubmit={handleSubmitReview} className="space-y-5 pt-1">
            <div className="bg-white/50 p-5 rounded-[20px] border border-white/75">
              <label className="text-xs font-semibold text-accent-main block mb-3 text-center">
                Rate service quality
              </label>
              <div className="flex justify-center">
                <RatingStars
                  rating={rating}
                  interactive={true}
                  onChange={(stars) => setRating(stars)}
                  size="lg"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-text-primary block mb-2">
                Detailed Feedback
              </label>
              <textarea
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this professional..."
                className="w-full p-4 text-sm font-medium resize-none"
                required
              />
            </div>

            <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={reviewLoading}>
              Submit Review
            </PremiumButton>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default CustomerBookings;
