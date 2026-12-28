import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import Badge from '../../components/common/Badge';
import PremiumButton from '../../components/common/PremiumButton';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { Calendar, Clock, MapPin, CheckCircle, MessageSquare, Trash2, AlertCircle, Phone, Maximize2, LayoutGrid } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

const WorkerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useNotification();
  const navigate = useNavigate();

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

  const handleUpdateStatus = async (bookingId, newStatus) => {
    let finalCost;
    if (newStatus === 'completed') {
      const input = prompt('Enter final job price (₹):');
      if (input === null) return;
      finalCost = parseInt(input || '0');
    }

    try {
      const res = await API.put(`/bookings/${bookingId}/status`, {
        status: newStatus,
        finalCost,
      });

      if (res.success) {
        showToast('Success', `Job marked as ${newStatus}.`, 'success');
        fetchBookings();
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteBooking = async (id) => {
    if (!window.confirm('Delete this booking record?')) return;
    try {
      const res = await API.delete(`/bookings/${id}`);
      if (res.success) {
        setBookings((prev) => prev.filter((b) => b._id !== id));
        showToast('Deleted', 'Record removed.', 'info');
      }
    } catch (err) {
      showToast('Error', err.message || 'Delete failed', 'error');
    }
  };

  const pendingJobs = bookings.filter((b) => b.status === 'pending');
  const otherJobs = bookings.filter((b) => b.status !== 'pending');

  return (
    <DashboardLayout
      title="My Bookings"
      subtitle="Manage your current and past work assignments"
    >
      {loading ? (
        <SkeletonList count={3} />
      ) : (
        <div className="space-y-8">
          {/* New Requests Section */}
          {pendingJobs.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-bold text-lg text-text-primary flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-accent-main" /> New Requests
              </h3>
              <div className="grid grid-cols-1 gap-5">
                {pendingJobs.map((booking) => (
                  <GlassCard key={booking._id} hover={false} orangeBorder className="p-0 overflow-hidden">
                    <div className="p-5 sm:p-6 bg-white/35 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-white/60">
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={getImageUrl(booking.customer?.avatar, DEFAULT_AVATAR(booking.customer?.name || 'C'))}
                          onError={(e) => handleImageError(e, DEFAULT_AVATAR(booking.customer?.name || 'C'))}
                          alt={booking.customer?.name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-white/80 shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-lg text-text-primary truncate">
                              {booking.customer?.name}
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
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            {booking.bookingType === 'large' ? (
                              <>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-main bg-white/65 px-3 py-1 rounded-full border border-white/80">
                                  <Calendar className="w-3.5 h-3.5" />{' '}
                                  {new Date(booking.scheduledDate).toLocaleDateString()} -{' '}
                                  {new Date(booking.endDate).toLocaleDateString()}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary bg-white/65 px-3 py-1 rounded-full border border-white/80">
                                  <Clock className="w-3.5 h-3.5" /> {booking.workingHours}
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-main bg-white/65 px-3 py-1 rounded-full border border-white/80">
                                  <Calendar className="w-3.5 h-3.5" />{' '}
                                  {new Date(booking.scheduledDate).toLocaleDateString()}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary bg-white/65 px-3 py-1 rounded-full border border-white/80">
                                  <Clock className="w-3.5 h-3.5" /> {booking.scheduledTime}
                                </span>
                              </>
                            )}
                            {booking.customer?.phone && (
                              <a
                                href={`tel:${booking.customer.phone}`}
                                className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-accent-main bg-white/65 px-3 py-1 rounded-full border border-white/80 hover:bg-white/90 transition-colors"
                              >
                                <Phone className="w-3.5 h-3.5" /> {booking.customer.phone}
                              </a>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <PremiumButton
                          variant="danger"
                          size="md"
                          onClick={() => handleUpdateStatus(booking._id, 'cancelled')}
                          className="flex-1 lg:flex-none"
                        >
                          Reject
                        </PremiumButton>
                        <PremiumButton
                          variant="gold"
                          size="md"
                          onClick={() => handleUpdateStatus(booking._id, 'accepted')}
                          className="flex-1 lg:flex-none"
                        >
                          Accept Job
                        </PremiumButton>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex items-start gap-3 p-4 bg-white/45 rounded-[18px] border border-white/75">
                        <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                          <MapPin className="w-5 h-5 text-accent-main" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-accent-main mb-0.5">Job Location</p>
                          <p className="text-sm font-semibold text-text-primary leading-relaxed">
                            {booking.address?.street}, {booking.address?.city}, {booking.address?.state}, PIN:{' '}
                            {booking.address?.zip}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-bold text-text-muted mb-2 flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-accent-main" /> Job Details
                        </p>
                        <div className="bg-white/50 p-4 rounded-[18px] border border-white/80">
                          <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
                            &ldquo;{booking.description || 'No specific details provided.'}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {/* Past Jobs Section */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-text-primary">Booking History</h3>
            {otherJobs.length > 0 ? (
              <div className="space-y-4">
                {otherJobs.map((booking) => (
                  <GlassCard key={booking._id} hover={false} className="p-5 sm:p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={getImageUrl(booking.customer?.avatar, DEFAULT_AVATAR(booking.customer?.name || 'C'))}
                          onError={(e) => handleImageError(e, DEFAULT_AVATAR(booking.customer?.name || 'C'))}
                          alt={booking.customer?.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-white/80 shadow-xs shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-base sm:text-lg text-text-primary truncate">
                              {booking.customer?.name}
                            </h4>
                            <Badge variant="gold" size="xs">
                              {booking.bookingType === 'large' ? 'Large Work' : 'Small Work'}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs font-medium text-text-secondary">
                            <span className="inline-flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-accent-main" />{' '}
                              {new Date(booking.scheduledDate).toLocaleDateString()}{' '}
                              {booking.bookingType === 'large' &&
                                `- ${new Date(booking.endDate).toLocaleDateString()}`}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-accent-main font-semibold">
                              <Clock className="w-3.5 h-3.5" />{' '}
                              {booking.bookingType === 'large'
                                ? booking.workingHours
                                : booking.scheduledTime}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-accent-main" /> {booking.address?.city}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 flex-wrap shrink-0 self-start lg:self-center">
                        <Badge
                          variant={
                            booking.status === 'completed'
                              ? 'success'
                              : booking.status === 'cancelled'
                              ? 'danger'
                              : 'orange'
                          }
                          className="capitalize"
                        >
                          {booking.status}
                        </Badge>

                        <PremiumButton
                          variant="outline"
                          size="sm"
                          icon={MessageSquare}
                          onClick={() => navigate(`/worker/messages?customer=${booking.customer?._id}`)}
                        >
                          Chat
                        </PremiumButton>

                        {booking.status === 'accepted' && (
                          <PremiumButton
                            variant="gold"
                            size="sm"
                            icon={CheckCircle}
                            onClick={() => handleUpdateStatus(booking._id, 'completed')}
                          >
                            Complete
                          </PremiumButton>
                        )}

                        {(booking.status === 'completed' || booking.status === 'cancelled') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(booking._id)}
                            aria-label="Delete booking record"
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-50/85 text-[#B42318] border border-red-200 hover:bg-red-100 transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer"
                            title="Delete record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={AlertCircle}
                title="No bookings yet"
                description="Accepted and completed jobs will appear here."
              />
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default WorkerBookings;
