import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonList } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { AlertCircle, PlusCircle, Clock, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import API from '../../services/api';

const CustomerComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    subject: '',
    category: 'Service Issue',
    description: '',
    bookingId: '',
    priority: 'medium',
  });

  const { showToast } = useNotification();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [compRes, bookRes] = await Promise.all([
        API.get('/complaints'),
        API.get('/bookings'),
      ]);
      if (compRes.success) setComplaints(compRes.data || []);
      if (bookRes.success) setBookings(bookRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.description) {
      showToast('Error', 'Please fill all required fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/complaints', formData);
      if (res.success) {
        showToast('Complaint Sent', 'We have received your report.', 'success');
        setModalOpen(false);
        setFormData({
          subject: '',
          category: 'Service Issue',
          description: '',
          bookingId: '',
          priority: 'medium',
        });
        fetchData();
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to send complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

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
      title="Support Tickets"
      subtitle="Talk to our support team about any issues"
    >
      {/* Info Banner */}
      <GlassCard hover={false} className="mb-6 p-5 flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-2xl bg-white/65 border border-white/85 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-accent-main" />
        </div>
        <div>
          <p className="text-sm font-bold text-text-primary">Help &amp; Support</p>
          <p className="text-xs text-text-secondary mt-1 font-medium leading-relaxed">
            Our support team will review your message and get back to you as soon as possible. You can check the status of your tickets below.
          </p>
        </div>
      </GlassCard>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-accent-main" /> My Tickets ({complaints.length})
        </h3>
        <PremiumButton
          variant="gold"
          size="md"
          icon={PlusCircle}
          onClick={() => setModalOpen(true)}
          className="w-full sm:w-auto"
        >
          New Ticket
        </PremiumButton>
      </div>

      {loading ? (
        <SkeletonList count={3} />
      ) : complaints.length > 0 ? (
        <div className="space-y-4">
          {complaints.map((c) => (
            <GlassCard key={c._id} hover={false} className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/60 pb-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="font-bold text-base sm:text-lg text-text-primary truncate">
                      {c.subject}
                    </h4>
                    <Badge variant="orange" size="xs">
                      {c.category}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-text-muted flex items-center gap-1.5 mt-1.5">
                    <Clock className="w-3.5 h-3.5 text-accent-main" /> Sent on{' '}
                    {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="shrink-0">
                  <Badge variant={statusVariant(c.status)} className="capitalize">
                    {c.status.replace(/_/g, ' ')}
                  </Badge>
                </div>
              </div>

              <div className="bg-white/45 p-4 rounded-[18px] border border-white/75">
                <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
                  &ldquo;{c.description}&rdquo;
                </p>
              </div>

              {c.resolutionNotes && (
                <div className="p-4 bg-emerald-600/10 rounded-[18px] border border-emerald-600/25 animate-fade-in">
                  <span className="font-bold text-[#147A4B] mb-1 flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" /> Support Reply:
                  </span>
                  <p className="text-sm text-text-primary font-semibold">{c.resolutionNotes}</p>
                </div>
              )}
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Sparkles}
          title="No tickets found"
          description="You haven't sent any support requests yet."
          action={
            <PremiumButton variant="gold" size="lg" onClick={() => setModalOpen(true)}>
              Create My First Ticket
            </PremiumButton>
          }
        />
      )}

      {/* Lodge Complaint Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Send Support Request">
        <form onSubmit={handleSubmit} className="space-y-5 pt-1 pb-2">
          <div className="space-y-4 bg-white/45 p-4 sm:p-5 rounded-[22px] border border-white/75">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">
                What is the issue about?
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
              >
                <option value="Service Issue">Service Issue</option>
                <option value="Payment Problem">Payment Problem</option>
                <option value="Worker Conduct">Worker Conduct</option>
                <option value="App Bug">App Bug</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">
                Which booking is this for? (Optional)
              </label>
              <select
                value={formData.bookingId}
                onChange={(e) => setFormData({ ...formData, bookingId: e.target.value })}
                className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
              >
                <option value="">-- Select a booking --</option>
                {bookings.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.worker?.name || 'Worker'} - {new Date(b.scheduledDate).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">Subject</label>
              <input
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Give a short title to your issue..."
                className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">Description</label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Explain the problem in detail here..."
                className="w-full p-4 text-sm font-medium resize-none"
                required
              />
            </div>
          </div>

          <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={submitting}>
            Send to Support
          </PremiumButton>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default CustomerComplaints;
