import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, MapPin, Calendar, Clock, CheckCircle2, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import API from '../../services/api';

const AvailableJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAvailableJobs();
  }, []);

  const fetchAvailableJobs = async () => {
    setLoading(true);
    try {
      const res = await API.get('/bookings/available');
      if (res.success) {
        setJobs(res.data.bookings || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptJob = async (jobId) => {
    if (!window.confirm('Accept this job request from the customer?')) return;

    setAcceptingId(jobId);
    try {
      const res = await API.put(`/bookings/${jobId}/accept`);
      if (res.success) {
        showToast('Job Accepted', 'This job has been added to your dashboard.', 'success');
        navigate('/worker/bookings');
      }
    } catch (err) {
      showToast('Error', err.message || 'Job is no longer available.', 'error');
      fetchAvailableJobs();
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Job Openings"
      subtitle="See latest job requests from customers"
    >
      <div className="flex justify-end mb-6">
        <PremiumButton
          type="button"
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={fetchAvailableJobs}
          className={loading ? '[&_svg]:animate-spin' : ''}
        >
          Refresh
        </PremiumButton>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <GlassCard key={job._id} goldBorder className="flex flex-col h-full p-0 overflow-hidden">
              <div className="p-6 flex-1 flex flex-col">
                {/* Header: Customer Info */}
                <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-white/60">
                  <img
                    src={getImageUrl(job.customer?.avatar, DEFAULT_AVATAR(job.customer?.name))}
                    onError={(e) => handleImageError(e, DEFAULT_AVATAR(job.customer?.name))}
                    alt={job.customer?.name}
                    className="w-12 h-12 rounded-2xl object-cover border border-white/80 shadow-xs shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-text-primary leading-tight truncate">
                      {job.customer?.name}
                    </h3>
                    <p className="text-xs text-text-muted font-medium flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-accent-main shrink-0" />{' '}
                      <span className="truncate">{job.broadcastArea?.city}</span>
                    </p>
                  </div>
                  <Badge variant="gold" size="xs" className="shrink-0">
                    {job.category?.name}
                  </Badge>
                </div>

                {/* Job Details */}
                <div className="space-y-2.5 mb-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <Calendar className="w-4 h-4 text-accent-main shrink-0" />
                    <span>
                      {new Date(job.scheduledDate).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-medium text-text-secondary">
                    <Clock className="w-4 h-4 text-accent-main shrink-0" />
                    <span>{job.scheduledTime}</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs font-medium text-text-secondary">
                    <MapPin className="w-4 h-4 text-accent-main mt-0.5 shrink-0" />
                    <span className="line-clamp-2 leading-relaxed">
                      {job.address?.street}, {job.address?.city}
                    </span>
                  </div>
                  <div className="bg-white/45 rounded-[18px] p-3.5 border border-white/75 mt-3">
                    <p className="text-xs text-text-primary line-clamp-3 leading-relaxed font-medium italic">
                      &ldquo;{job.description}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-white/60 mt-auto">
                  <div>
                    <span className="text-[11px] font-semibold text-text-muted block">Payout</span>
                    <span className="font-bold text-lg text-accent-main">₹{job.estimatedCost}</span>
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="p-4 bg-white/35 border-t border-white/60">
                <PremiumButton
                  fullWidth
                  variant="gold"
                  size="md"
                  icon={CheckCircle2}
                  loading={acceptingId === job._id}
                  onClick={() => handleAcceptJob(job._id)}
                >
                  Accept Job
                </PremiumButton>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="No jobs found"
          description="There are no new job requests at the moment. We will notify you when a customer needs help."
          action={
            <PremiumButton variant="outline" size="lg" onClick={fetchAvailableJobs}>
              Check Again
            </PremiumButton>
          }
        />
      )}
    </DashboardLayout>
  );
};

export default AvailableJobs;
