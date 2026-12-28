import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/common/Badge';
import PremiumButton from '../../components/common/PremiumButton';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/Table';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { ShieldAlert, Trash2, CheckCircle, XCircle, Eye, RefreshCw, Users, Download } from 'lucide-react';
import API from '../../services/api';

const AdminWorkers = () => {
  const [workers, setWorkers] = useState([]);
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, approved, suspended, rejected
  const [loading, setLoading] = useState(true);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const { showToast } = useNotification();

  useEffect(() => {
    fetchWorkers();
  }, [filterStatus]);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      let url = '/admin/workers';
      if (filterStatus !== 'all') {
        url += `?status=${filterStatus}`;
      }
      const res = await API.get(url);
      if (res && res.success) {
        const data = res.data;
        if (Array.isArray(data)) {
          setWorkers(data);
        } else if (data && Array.isArray(data.workers)) {
          setWorkers(data.workers);
        } else if (data && typeof data === 'object') {
          setWorkers(Array.isArray(data) ? data : []);
        } else {
          setWorkers([]);
        }
      }
    } catch (err) {
      console.error('Fetch workers error:', err);
      showToast('Error', err.message || 'Failed to get workers list.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveWorker = async (workerId) => {
    try {
      const res = await API.put(`/admin/workers/${workerId}/approve`);
      if (res && res.success) {
        showToast('Approved', 'Worker can now start working.', 'success');
        fetchWorkers();
        if (selectedWorker?._id === workerId) setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to approve worker', 'error');
    }
  };

  const handleRejectWorker = async (workerId) => {
    const reason = prompt('Reason for rejection:') || 'Documents not clear';
    try {
      const res = await API.put(`/admin/workers/${workerId}/reject`, { reason });
      if (res && res.success) {
        showToast('Rejected', 'Worker has been notified.', 'info');
        fetchWorkers();
        if (selectedWorker?._id === workerId) setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to reject worker', 'error');
    }
  };

  const handleToggleSuspendWorker = async (workerId, currentStatus) => {
    const isSuspended = currentStatus === 'suspended';
    const endpoint = isSuspended ? 'approve' : 'suspend';
    const reason = isSuspended ? '' : prompt('Reason for suspension:') || 'Rules violation';

    try {
      const res = await API.put(`/admin/workers/${workerId}/${endpoint}`, { reason });
      if (res && res.success) {
        showToast('Status Updated', `Worker is now ${isSuspended ? 'active' : 'suspended'}.`, 'success');
        fetchWorkers();
        if (selectedWorker?._id === workerId) setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message || 'Action failed', 'error');
    }
  };

  const handleDeleteWorker = async (workerId) => {
    if (!window.confirm('Are you sure you want to PERMANENTLY DELETE this worker?')) return;

    try {
      const res = await API.delete(`/admin/workers/${workerId}`);
      if (res && res.success) {
        showToast('Deleted', 'Worker account removed forever.', 'info');
        setWorkers((prev) => prev.filter((w) => w._id !== workerId));
        if (selectedWorker?._id === workerId) setSelectedWorker(null);
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to delete worker', 'error');
    }
  };

  const columns = [
    {
      key: 'worker',
      header: 'Worker',
      render: (worker) => (
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={getImageUrl(worker.avatar, DEFAULT_AVATAR(worker.name))}
            onError={(e) => handleImageError(e, DEFAULT_AVATAR(worker.name))}
            alt={worker.name}
            className="w-11 h-11 rounded-2xl object-cover border border-white/85 shadow-xs shrink-0"
          />
          <div className="min-w-0 text-left">
            <p className="font-bold text-text-primary truncate">{worker.name}</p>
            <p className="text-xs text-text-muted truncate">{worker.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'profession',
      header: 'Profession',
      render: (worker) => (
        <div className="flex flex-col items-end tablet:items-start">
          <span className="font-semibold text-accent-main text-xs">{worker.profession}</span>
          <span className="text-xs text-text-muted">{worker.experience} Yrs Exp</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (worker) => (
        <div className="flex flex-wrap gap-1.5 justify-end tablet:justify-start">
          <Badge
            variant={
              worker.approvalStatus === 'approved'
                ? 'success'
                : worker.approvalStatus === 'suspended' || worker.approvalStatus === 'rejected'
                ? 'danger'
                : 'warning'
            }
            size="xs"
            className="capitalize"
          >
            {worker.approvalStatus}
          </Badge>
          {worker.isVerified && (
            <Badge variant="verified" size="xs">
              Verified
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (worker) => (
        <div className="flex items-center gap-2 flex-wrap justify-end tablet:justify-start">
          <PremiumButton
            type="button"
            variant="outline"
            size="xs"
            icon={Eye}
            onClick={() => setSelectedWorker(worker)}
          >
            View Details
          </PremiumButton>

          {worker.approvalStatus === 'pending' && (
            <>
              <PremiumButton
                type="button"
                variant="danger"
                size="xs"
                icon={XCircle}
                onClick={() => handleRejectWorker(worker._id)}
              >
                Reject
              </PremiumButton>
              <PremiumButton
                type="button"
                variant="gold"
                size="xs"
                icon={CheckCircle}
                onClick={() => handleApproveWorker(worker._id)}
              >
                Approve
              </PremiumButton>
            </>
          )}

          {worker.approvalStatus === 'approved' && (
            <PremiumButton
              type="button"
              variant="outline"
              size="xs"
              icon={ShieldAlert}
              onClick={() => handleToggleSuspendWorker(worker._id, worker.approvalStatus)}
            >
              Suspend
            </PremiumButton>
          )}

          {worker.approvalStatus === 'suspended' && (
            <PremiumButton
              type="button"
              variant="gold"
              size="xs"
              icon={CheckCircle}
              onClick={() => handleToggleSuspendWorker(worker._id, worker.approvalStatus)}
            >
              Activate
            </PremiumButton>
          )}

          <PremiumButton
            type="button"
            variant="danger"
            size="xs"
            icon={Trash2}
            onClick={() => handleDeleteWorker(worker._id)}
          >
            Delete
          </PremiumButton>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Manage Workers"
      subtitle="View, approve, and manage all service workers"
    >
      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: 'All Workers' },
            { id: 'pending', label: 'Pending Approval' },
            { id: 'approved', label: 'Approved' },
            { id: 'suspended', label: 'Suspended' },
            { id: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterStatus(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer border ${
                filterStatus === tab.id
                  ? 'bg-accent-main text-white border-accent-main shadow-xs'
                  : 'bg-white/60 text-text-secondary border-white/85 hover:bg-white/85 hover:text-text-primary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <PremiumButton
          type="button"
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={fetchWorkers}
          className={loading ? '[&_svg]:animate-spin' : ''}
        >
          Refresh
        </PremiumButton>
      </div>

      {/* Worker List / Table */}
      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <DataTable
          columns={columns}
          data={workers}
          emptyState={
            <EmptyState
              icon={Users}
              title="No workers found"
              description="No workers match the selected filter status."
            />
          }
        />
      )}

      {/* Details Modal */}
      {selectedWorker && (
        <Modal
          isOpen={!!selectedWorker}
          onClose={() => setSelectedWorker(null)}
          title={`Worker Details: ${selectedWorker.name}`}
        >
          <div className="space-y-5 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 sm:p-5 bg-white/45 rounded-[20px] border border-white/75">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Name</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.name}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Status</p>
                <p className="text-sm font-bold text-accent-main capitalize">{selectedWorker.approvalStatus}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Profession</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.profession}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Category</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.category?.name || 'None'}</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Experience</p>
                <p className="text-sm font-bold text-text-primary">{selectedWorker.experience} Years</p>
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-accent-main">Pricing</p>
                <p className="text-sm font-bold text-accent-main">Quote-based</p>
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
              {selectedWorker.approvalStatus === 'pending' && (
                <>
                  <PremiumButton variant="danger" size="lg" fullWidth onClick={() => handleRejectWorker(selectedWorker._id)}>
                    Reject
                  </PremiumButton>
                  <PremiumButton variant="gold" size="lg" fullWidth onClick={() => handleApproveWorker(selectedWorker._id)}>
                    Approve
                  </PremiumButton>
                </>
              )}
              <PremiumButton variant="danger" size="lg" fullWidth onClick={() => handleDeleteWorker(selectedWorker._id)}>
                Delete Account
              </PremiumButton>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default AdminWorkers;
