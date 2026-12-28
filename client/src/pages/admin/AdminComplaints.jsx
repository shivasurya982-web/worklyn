import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { AlertCircle, CheckCircle2, ShieldCheck, Trash2 } from 'lucide-react';
import API from '../../services/api';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, open, in_review, resolved, rejected
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [updating, setUpdating] = useState(false);

  const [newStatus, setNewStatus] = useState('resolved');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const { showToast } = useNotification();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await API.get('/complaints/admin/all');
      if (res.success) {
        setComplaints(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenActionModal = (c) => {
    setSelectedComplaint(c);
    setNewStatus(c.status === 'open' ? 'in_review' : c.status);
    setResolutionNotes(c.resolutionNotes || '');
    setModalOpen(true);
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;

    setUpdating(true);
    try {
      const res = await API.put(`/complaints/admin/${selectedComplaint._id}`, {
        status: newStatus,
        resolutionNotes,
      });

      if (res.success) {
        showToast('Updated', `Complaint status changed to ${newStatus}.`, 'success');
        setModalOpen(false);
        fetchComplaints();
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to update complaint', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteComplaint = async (id) => {
    if (!window.confirm('Delete this complaint record forever?')) return;

    try {
      const res = await API.delete(`/complaints/admin/${id}`);
      if (res.success) {
        showToast('Deleted', 'Complaint record removed.', 'info');
        setComplaints((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to delete complaint', 'error');
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    if (activeTab === 'all') return true;
    return c.status === activeTab;
  });

  const statusVariant = (status) => {
    switch (status) {
      case 'resolved':
        return 'success';
      case 'in_review':
        return 'orange';
      case 'rejected':
        return 'danger';
      default:
        return 'warning';
    }
  };

  return (
    <DashboardLayout
      title="Manage Complaints"
      subtitle="View and resolve issues reported by users and workers"
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-white/60 pb-4">
        {[
          { id: 'all', label: `All (${complaints.length})` },
          { id: 'open', label: `New (${complaints.filter((c) => c.status === 'open').length})` },
          { id: 'in_review', label: `In Review (${complaints.filter((c) => c.status === 'in_review').length})` },
          { id: 'resolved', label: `Resolved (${complaints.filter((c) => c.status === 'resolved').length})` },
          { id: 'rejected', label: `Rejected (${complaints.filter((c) => c.status === 'rejected').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer border ${
              activeTab === tab.id
                ? 'bg-accent-main text-white border-accent-main shadow-xs'
                : 'bg-white/60 text-text-secondary border-white/85 hover:bg-white/85 hover:text-text-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonList count={3} />
      ) : filteredComplaints.length > 0 ? (
        <div className="space-y-4">
          {filteredComplaints.map((c) => (
            <GlassCard key={c._id} hover={false} className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/60 pb-4">
                {/* Complainant User Info */}
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={getImageUrl(c.user?.avatar, DEFAULT_AVATAR(c.user?.name || 'User'))}
                    onError={(e) => handleImageError(e, DEFAULT_AVATAR(c.user?.name || 'User'))}
                    alt={c.user?.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-white/85 shadow-xs shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-base sm:text-lg text-text-primary truncate">
                        {c.user?.name}
                      </h4>
                      <Badge variant={c.userModel === 'Worker' ? 'orange' : 'gold'} size="xs">
                        {c.userModel}
                      </Badge>
                    </div>
                    <p className="text-xs font-medium text-text-muted mt-1 break-all">
                      Email: {c.user?.email} | Phone: {c.user?.phone || 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                  <Badge variant={statusVariant(c.status)} size="md" className="capitalize">
                    {(c.status || 'open').replace(/_/g, ' ')}
                  </Badge>
                  <PremiumButton
                    variant="gold"
                    size="sm"
                    onClick={() => handleOpenActionModal(c)}
                  >
                    Update
                  </PremiumButton>
                  <button
                    type="button"
                    onClick={() => handleDeleteComplaint(c._id)}
                    aria-label="Delete complaint"
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-50/85 text-[#B42318] border border-red-200 hover:bg-red-100 transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer"
                    title="Delete Ticket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Subject & Description */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="w-7 h-7 rounded-xl bg-white/65 flex items-center justify-center border border-white/85">
                    <AlertCircle className="w-4 h-4 text-accent-main" />
                  </div>
                  <span className="font-bold text-sm text-text-primary">{c.subject}</span>
                  <Badge variant="orange" size="xs">
                    {c.category}
                  </Badge>
                </div>
                <div className="bg-white/45 p-4 rounded-[18px] border border-white/75">
                  <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
                    &ldquo;{c.description}&rdquo;
                  </p>
                </div>
              </div>

              {c.resolutionNotes && (
                <div className="p-4 bg-emerald-600/10 rounded-[18px] border border-emerald-600/25 animate-fade-in">
                  <span className="font-bold text-[#147A4B] mb-1 flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" /> Support Team Response:
                  </span>
                  <p className="text-sm font-semibold text-text-primary leading-relaxed">
                    {c.resolutionNotes}
                  </p>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="No complaints found"
          description="There are no complaints in this category."
        />
      )}

      {/* Action Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`Update Complaint: ${selectedComplaint?.subject}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-5 pt-1">
            <div className="bg-white/45 p-5 rounded-[20px] border border-white/75 space-y-4">
              <div>
                <label className="text-xs font-semibold text-accent-main block mb-1.5">Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                >
                  <option value="in_review">Mark as Under Review</option>
                  <option value="resolved">Mark as Resolved</option>
                  <option value="rejected">Mark as Rejected</option>
                  <option value="open">Keep as New</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-accent-main block mb-1.5">
                  Reply to User
                </label>
                <textarea
                  rows={4}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Tell the user how you are fixing this..."
                  className="w-full p-4 text-sm font-medium resize-none"
                  required
                />
              </div>
            </div>

            <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={updating}>
              Save Update
            </PremiumButton>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default AdminComplaints;
