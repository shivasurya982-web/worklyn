import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { Users, CheckSquare, ShieldCheck, Eye, RefreshCw, Download } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import API from '../../services/api';

const AdminDashboard = () => {
  const { showToast } = useNotification();

  const [stats, setStats] = useState({});
  const [pendingWorkers, setPendingWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      const [dashRes, pendingRes] = await Promise.all([
        API.get('/admin/dashboard'),
        API.get('/admin/workers/pending'),
      ]);

      if (dashRes.success && dashRes.data) setStats(dashRes.data.stats || {});
      if (pendingRes.success && pendingRes.data) setPendingWorkers(pendingRes.data || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveWorker = async (workerId) => {
    try {
      const res = await API.put(`/admin/workers/${workerId}/approve`);
      if (res.success) {
        showToast('Worker Approved!', 'The worker can now take jobs.', 'success');
        setPendingWorkers((prev) => prev.filter((w) => w._id !== workerId));
        setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleRejectWorker = async (workerId) => {
    const reason = prompt('Why are you rejecting this worker?') || 'Documents missing';
    try {
      const res = await API.put(`/admin/workers/${workerId}/reject`, { reason });
      if (res.success) {
        showToast('Rejected', 'Notification sent to the worker.', 'info');
        setPendingWorkers((prev) => prev.filter((w) => w._id !== workerId));
        setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Admin Panel"
      subtitle="Manage users, workers, and website settings"
    >
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <GlassCard className="flex items-center gap-4 p-5 sm:p-6 group">
          <div className="w-14 h-14 rounded-2xl bg-white/65 text-accent-main flex items-center justify-center shrink-0 border border-white/85 shadow-xs group-hover:bg-accent-main group-hover:text-white transition-colors">
            <Users className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats?.totalCustomers || 0}
            </div>
            <div className="text-xs font-semibold text-text-secondary mt-0.5">Total Customers</div>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 p-5 sm:p-6 group">
          <div className="w-14 h-14 rounded-2xl bg-emerald-600/12 text-[#147A4B] flex items-center justify-center shrink-0 border border-emerald-600/25 shadow-xs group-hover:bg-[#147A4B] group-hover:text-white transition-colors">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats?.totalWorkers || 0}
            </div>
            <div className="text-xs font-semibold text-text-secondary mt-0.5">Approved Workers</div>
          </div>
        </GlassCard>

        <GlassCard className="flex items-center gap-4 p-5 sm:p-6 group">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/15 text-[#9C5700] flex items-center justify-center shrink-0 border border-amber-600/30 shadow-xs group-hover:bg-[#9C5700] group-hover:text-white transition-colors">
            <CheckSquare className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
              {stats?.pendingWorkers || pendingWorkers.length}
            </div>
            <div className="text-xs font-semibold text-text-secondary mt-0.5">Waiting for Approval</div>
          </div>
        </GlassCard>
      </div>

      {/* Verification Queue */}
      <div className="mb-10">
        <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
          <h3 className="font-bold text-lg sm:text-xl text-text-primary flex items-center gap-2.5">
            <CheckSquare className="w-5 h-5 text-accent-main" /> New Worker Applications ({pendingWorkers.length})
          </h3>
          <PremiumButton
            type="button"
            variant="outline"
            size="sm"
            icon={RefreshCw}
            onClick={fetchAdminData}
            className={loading ? '[&_svg]:animate-spin' : ''}
          >
            Refresh Apps
          </PremiumButton>
        </div>

        {loading ? (
          <SkeletonList count={3} />
        ) : pendingWorkers.length > 0 ? (
          <div className="space-y-4">
            {pendingWorkers.map((worker) => (
              <GlassCard key={worker._id} hover={false} className="p-5 sm:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={getImageUrl(worker.avatar, DEFAULT_AVATAR(worker.name))}
                      onError={(e) => handleImageError(e, DEFAULT_AVATAR(worker.name))}
                      alt={worker.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-white/85 shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-base sm:text-lg text-text-primary flex items-center gap-2.5 flex-wrap">
                        {worker.name}
                        <Badge variant="warning" size="xs">
                          Pending
                        </Badge>
                      </h4>
                      <div className="flex flex-wrap items-center gap-2.5 mt-2">
                        <Badge variant="orange" size="xs">
                          {worker.profession}
                        </Badge>
                        <span className="text-xs font-medium text-text-secondary">
                          Phone: {worker.phone}
                        </span>
                        <span className="text-xs font-medium text-text-secondary">
                          Exp: {worker.experience} Years
                        </span>
                      </div>
                      <p className="text-xs text-text-muted font-medium mt-1.5 truncate">
                        Email: {worker.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    <PremiumButton
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={Eye}
                      onClick={() => setSelectedWorker(worker)}
                    >
                      Review Info
                    </PremiumButton>

                    <PremiumButton
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => handleRejectWorker(worker._id)}
                    >
                      Reject
                    </PremiumButton>

                    <PremiumButton
                      type="button"
                      variant="gold"
                      size="sm"
                      onClick={() => handleApproveWorker(worker._id)}
                    >
                      Approve
                    </PremiumButton>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="All caught up"
            description="No new worker applications to review right now."
          />
        )}
      </div>

      {/* Detail Modal */}
      {selectedWorker && (
        <Modal
          isOpen={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
          title={`Review Worker: ${selectedWorker.name}`}
        >
          <div className="space-y-5 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-white/45 rounded-[20px] border border-white/75">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Profession</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.profession}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Experience</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.experience} Years</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Email</p>
                <p className="text-sm font-bold text-text-primary break-all">{selectedWorker.email}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Phone</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.phone}</p>
              </div>
              <div className="space-y-0.5 sm:col-span-2">
                <p className="text-xs font-semibold text-accent-main">Address</p>
                <p className="text-sm font-bold text-text-primary leading-relaxed">
                  {selectedWorker.address?.street}, {selectedWorker.address?.city},{' '}
                  {selectedWorker.address?.state}, PIN: {selectedWorker.address?.zip}
                </p>
              </div>
            </div>

            {selectedWorker.description && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-text-primary block">Bio / Description:</span>
                <p className="p-4 bg-white/55 rounded-[18px] text-sm text-text-secondary leading-relaxed font-medium italic border border-white/80">
                  &ldquo;{selectedWorker.description}&rdquo;
                </p>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-text-primary block">Verification Document:</span>
                {selectedWorker.identityProof && (
                  <a
                    href={selectedWorker.identityProof}
                    download={`verification_${selectedWorker.name}.jpg`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] px-2 text-xs font-semibold text-accent-main hover:underline inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download ID
                  </a>
                )}
              </div>
              {selectedWorker.identityProof ? (
                <div className="relative rounded-[20px] overflow-hidden border border-white/85 bg-white/55 p-2">
                  <img
                    src={getImageUrl(selectedWorker.identityProof)}
                    alt="ID Proof"
                    className="max-h-72 w-full object-contain rounded-2xl"
                  />
                </div>
              ) : (
                <div className="p-6 bg-white/40 rounded-[20px] border border-dashed border-white/80 text-center">
                  <p className="text-xs font-semibold text-text-muted">No verification image uploaded.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/60 flex flex-col sm:flex-row gap-3">
              <PremiumButton variant="danger" size="lg" fullWidth onClick={() => handleRejectWorker(selectedWorker._id)}>
                Reject Worker
              </PremiumButton>
              <PremiumButton variant="gold" size="lg" fullWidth onClick={() => handleApproveWorker(selectedWorker._id)}>
                Approve Worker
              </PremiumButton>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
