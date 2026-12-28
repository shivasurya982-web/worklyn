import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Star, Power, CheckCircle, Briefcase, Bell, ArrowRight, Sparkles, Users, MessageSquare, User, DollarSign } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import RatingStars from '../../components/common/RatingStars';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonBlock } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import API from '../../services/api';

const WorkerDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [recentReviews, setRecentReviews] = useState([]);
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable ?? true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get('/workers/dashboard');
        if (res.success) {
          setStats(res.data.stats || {});
          setRecentReviews(res.data.recentReviews || []);
          if (res.data.worker) {
            setIsAvailable(res.data.worker.isAvailable);
          }
        }
      } catch (err) {
        console.error('Error fetching worker dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleToggleAvailability = async () => {
    try {
      const res = await API.put('/workers/availability');
      if (res.success) {
        setIsAvailable(res.data.isAvailable);
        showToast(
          'Status Changed',
          `You are now ${res.data.isAvailable ? 'showing' : 'hidden'} to customers.`,
          'info'
        );
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const dashboardItems = [
    { label: "Today's Jobs", val: stats.todaysBookings || 0, icon: Calendar, color: 'text-accent-main' },
    { label: 'Pending Jobs', val: stats.pendingRequests || 0, icon: Clock, color: 'text-accent-main' },
    { label: 'Unread Alerts', val: stats.unreadNotifications || 0, icon: Bell, color: 'text-accent-main' },
    { label: 'Jobs Done', val: stats.completedJobs || 0, icon: CheckCircle, color: 'text-[#147A4B]' },
    { label: 'Total Earnings', val: `₹${stats.totalEarnings || 0}`, icon: DollarSign, color: 'text-accent-main' },
    { label: 'Total Jobs', val: stats.totalJobs || 0, icon: Briefcase, color: 'text-text-primary' },
  ];

  return (
    <DashboardLayout
      title={`Hi, ${user?.name}!`}
      subtitle="Here is what is happening with your work"
    >
      {/* Availability Status Header Card */}
      <GlassCard orangeBorder hover={false} className="p-5 sm:p-7 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative shrink-0">
            <div
              className={`w-5 h-5 rounded-full ${
                isAvailable ? 'bg-[#147A4B] ring-4 ring-emerald-500/20' : 'bg-text-muted/40'
              }`}
            />
          </div>
          <div>
            <h3 className="font-bold text-lg sm:text-xl text-text-primary">
              My Status: {isAvailable ? 'Ready to Work' : 'Not Working'}
            </h3>
            <p className="text-xs sm:text-sm text-text-secondary font-medium mt-1 leading-relaxed max-w-2xl">
              {isAvailable
                ? 'You are visible to customers. New job requests will appear in your alerts.'
                : 'You are hidden from customers. You can still see your current jobs.'}
            </p>
          </div>
        </div>

        <PremiumButton
          type="button"
          variant={isAvailable ? 'danger' : 'gold'}
          size="md"
          icon={Power}
          onClick={handleToggleAvailability}
          className="shrink-0 w-full lg:w-auto"
        >
          {isAvailable ? 'Go Offline' : 'Go Online'}
        </PremiumButton>
      </GlassCard>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {dashboardItems.map((item, i) => (
          <GlassCard key={i} className="flex flex-col items-center text-center gap-3 p-5 group">
            <div className="w-11 h-11 rounded-2xl bg-white/65 flex items-center justify-center border border-white/85 group-hover:bg-accent-main transition-colors">
              <item.icon className={`w-5 h-5 ${item.color} group-hover:text-white transition-colors`} />
            </div>
            <div className="w-full flex flex-col items-center">
              {loading ? (
                <SkeletonBlock className="h-7 w-14 mb-1" />
              ) : (
                <div className="text-xl sm:text-2xl font-extrabold text-text-primary tracking-tight">
                  {item.val}
                </div>
              )}
              <div className="text-xs font-semibold text-text-secondary mt-0.5">{item.label}</div>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-8">
        {/* Recent Reviews Section */}
        <GlassCard hover={false} className="lg:col-span-2 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-5 border-b border-white/60 pb-4">
            <h3 className="font-bold text-lg text-text-primary flex items-center gap-2.5">
              <Star className="w-5 h-5 text-[#FF8A3D] fill-[#FF8A3D]" /> Reviews
            </h3>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
            {recentReviews.length > 0 ? (
              recentReviews.map((review) => (
                <div key={review._id} className="p-4 rounded-[20px] bg-white/45 border border-white/75 space-y-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={getImageUrl(review.customer?.avatar, DEFAULT_AVATAR(review.customer?.name || 'C'))}
                        onError={(e) => handleImageError(e, DEFAULT_AVATAR(review.customer?.name || 'C'))}
                        alt={review.customer?.name}
                        className="w-9 h-9 rounded-full object-cover border border-white shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">{review.customer?.name}</p>
                        <p className="text-xs text-text-muted font-medium">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <RatingStars rating={review.rating} size="xs" />
                  </div>
                  <p className="text-sm text-text-secondary italic font-medium leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  {review.workerReply ? (
                    <div className="mt-2 pl-3 border-l-2 border-accent-main">
                      <p className="text-xs font-bold text-accent-main mb-0.5">Your Response:</p>
                      <p className="text-xs text-text-secondary italic">&ldquo;{review.workerReply}&rdquo;</p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate('/worker/profile')}
                      className="min-h-[36px] text-xs font-semibold text-accent-main hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Reply to improve your score
                    </button>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                icon={Star}
                title="No reviews yet"
                description="Completed jobs with customer feedback will appear here."
                className="!bg-transparent !border-none !shadow-none py-8"
              />
            )}
          </div>
        </GlassCard>

        {/* Action Board */}
        <GlassCard hover={false} className="p-6 sm:p-7">
          <h3 className="font-bold text-lg text-text-primary mb-5 border-b border-white/60 pb-4">
            Quick Actions
          </h3>
          <div className="space-y-3">
            <PremiumButton
              variant="gold"
              fullWidth
              onClick={() => navigate('/worker/available-jobs')}
              icon={Sparkles}
            >
              Find New Jobs
            </PremiumButton>
            <PremiumButton
              variant="outline"
              fullWidth
              onClick={() => navigate('/worker/profile')}
              icon={User}
            >
              Edit My Bio
            </PremiumButton>
            <PremiumButton
              variant="outline"
              fullWidth
              onClick={() => navigate('/worker/portfolio')}
              icon={Briefcase}
            >
              Manage Photos
            </PremiumButton>
          </div>
        </GlassCard>
      </div>

      {/* Nearby Jobs Board */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-5 px-1">
          <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-main" /> Job Requests Nearby
          </h3>
          <Link
            to="/worker/available-jobs"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full text-xs font-semibold text-accent-main hover:bg-white/50 transition-colors"
          >
            See All Requests <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <GlassCard className="p-8 sm:p-10 text-center group">
          <div className="w-16 h-16 bg-white/65 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-white/85 shadow-xs">
            <Users className="w-8 h-8 text-accent-main" />
          </div>
          <h4 className="font-bold text-xl sm:text-2xl text-text-primary mb-2">Get More Jobs</h4>
          <p className="text-sm text-text-secondary mb-6 max-w-md mx-auto font-medium leading-relaxed">
            Customers are looking for help right now. Check the latest requests and pick a job today.
          </p>
          <PremiumButton
            variant="gold"
            size="lg"
            onClick={() => navigate('/worker/available-jobs')}
          >
            Start Looking
          </PremiumButton>
        </GlassCard>
      </div>
    </DashboardLayout>
  );
};

export default WorkerDashboard;
