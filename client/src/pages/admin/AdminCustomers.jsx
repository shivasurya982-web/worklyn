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
import { ShieldAlert, Trash2, Eye, User, Mail, Phone, MapPin, Calendar, ShieldCheck, RefreshCw } from 'lucide-react';
import API from '../../services/api';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const { showToast } = useNotification();

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await API.get('/admin/customers');
      if (res.success) {
        setCustomers(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendCustomer = async (customerId, currentSuspended) => {
    const isSuspended = currentSuspended;
    const action = isSuspended ? 'update' : 'suspend';
    const reason = isSuspended ? '' : prompt('Reason for suspension:') || 'Rules violation';

    try {
      const res = await API.put(`/admin/customers/${customerId}/${action}`, {
        isSuspended: !isSuspended,
        reason,
      });

      if (res.success) {
        showToast('Success', `Customer account ${isSuspended ? 'activated' : 'suspended'}.`, 'success');
        fetchCustomers();
        if (selectedCustomer && selectedCustomer._id === customerId) {
          setViewModalOpen(false);
        }
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const handleDeleteCustomer = async (customerId) => {
    if (!window.confirm('Are you sure you want to PERMANENTLY DELETE this customer? All their data will be lost.')) return;

    try {
      const res = await API.delete(`/admin/customers/${customerId}`);
      if (res.success) {
        showToast('Deleted', 'Customer account removed forever.', 'info');
        setCustomers((prev) => prev.filter((c) => c._id !== customerId));
        if (selectedCustomer && selectedCustomer._id === customerId) {
          setViewModalOpen(false);
        }
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  const openViewModal = (customer) => {
    setSelectedCustomer(customer);
    setViewModalOpen(true);
  };

  const columns = [
    {
      key: 'customer',
      header: 'Customer',
      render: (c) => (
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={getImageUrl(c.avatar, DEFAULT_AVATAR(c.name))}
            onError={(e) => handleImageError(e, DEFAULT_AVATAR(c.name))}
            alt={c.name}
            className="w-11 h-11 rounded-2xl object-cover border border-white/85 shadow-xs shrink-0"
          />
          <div className="min-w-0 text-left">
            <p className="font-bold text-text-primary truncate">{c.name}</p>
            <p className="text-xs text-text-muted truncate">{c.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (c) => <span className="text-xs font-medium text-text-secondary">{c.phone || 'N/A'}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (c) => (
        <Badge variant={c.isSuspended ? 'danger' : 'success'} size="xs">
          {c.isSuspended ? 'Suspended' : 'Active'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (c) => (
        <div className="flex items-center gap-2 flex-wrap justify-end tablet:justify-start">
          <PremiumButton
            type="button"
            variant="outline"
            size="xs"
            icon={Eye}
            onClick={() => openViewModal(c)}
          >
            View Info
          </PremiumButton>

          <PremiumButton
            type="button"
            variant={c.isSuspended ? 'gold' : 'danger'}
            size="xs"
            onClick={() => handleSuspendCustomer(c._id, c.isSuspended)}
          >
            {c.isSuspended ? 'Activate' : 'Suspend'}
          </PremiumButton>

          <button
            type="button"
            onClick={() => handleDeleteCustomer(c._id)}
            aria-label="Delete customer account"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-50/85 text-[#B42318] border border-red-200 hover:bg-red-100 transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer"
            title="Delete Account"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Manage Customers"
      subtitle="View and manage all registered users"
    >
      <div className="flex items-center justify-end mb-6">
        <PremiumButton
          type="button"
          variant="outline"
          size="sm"
          icon={RefreshCw}
          onClick={fetchCustomers}
          className={loading ? '[&_svg]:animate-spin' : ''}
        >
          Refresh Data
        </PremiumButton>
      </div>

      {loading ? (
        <SkeletonList count={4} />
      ) : (
        <DataTable
          columns={columns}
          data={customers}
          emptyState={
            <EmptyState
              icon={User}
              title="No customers found"
              description="Registered customers will appear in this list."
            />
          }
        />
      )}

      {/* View Customer Details Modal */}
      {viewModalOpen && selectedCustomer && (
        <Modal
          isOpen={viewModalOpen}
          onClose={() => setViewModalOpen(false)}
          title={`Customer Info: ${selectedCustomer.name}`}
        >
          <div className="space-y-5 pt-1">
            <div className="flex flex-col items-center text-center">
              <img
                src={getImageUrl(selectedCustomer.avatar, DEFAULT_AVATAR(selectedCustomer.name))}
                onError={(e) => handleImageError(e, DEFAULT_AVATAR(selectedCustomer.name))}
                alt={selectedCustomer.name}
                className="w-24 h-24 rounded-[24px] border-2 border-white shadow-sm object-cover mb-3"
              />
              <h3 className="font-bold text-xl text-text-primary">{selectedCustomer.name}</h3>
              <p className="text-xs font-semibold text-accent-main mt-1">
                {selectedCustomer.isSuspended ? 'Account Suspended' : 'Account Active'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 bg-white/45 rounded-[18px] border border-white/75 flex items-start gap-3 sm:col-span-2">
                <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                  <Mail className="w-4 h-4 text-accent-main" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-accent-main">Email</p>
                  <p className="text-sm font-bold text-text-primary break-all">{selectedCustomer.email}</p>
                </div>
              </div>

              <div className="p-4 bg-white/45 rounded-[18px] border border-white/75 flex items-start gap-3 sm:col-span-2">
                <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                  <Phone className="w-4 h-4 text-accent-main" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-accent-main">Phone</p>
                  <p className="text-sm font-bold text-text-primary">{selectedCustomer.phone || 'N/A'}</p>
                </div>
              </div>

              <div className="p-4 bg-white/45 rounded-[18px] border border-white/75 flex items-start gap-3 sm:col-span-2">
                <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                  <MapPin className="w-4 h-4 text-accent-main" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-accent-main">Address</p>
                  {selectedCustomer.address?.street || selectedCustomer.address?.city ? (
                    <p className="text-sm font-bold text-text-primary leading-relaxed break-words">
                      {[
                        selectedCustomer.address?.street,
                        selectedCustomer.address?.city,
                        selectedCustomer.address?.state,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                      {selectedCustomer.address?.zip ? `, PIN: ${selectedCustomer.address.zip}` : ''}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-text-muted italic">
                      No address provided by customer
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 bg-white/45 rounded-[18px] border border-white/75 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                  <Calendar className="w-4 h-4 text-accent-main" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-accent-main">Joined On</p>
                  <p className="text-sm font-bold text-text-primary">
                    {new Date(selectedCustomer.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-white/45 rounded-[18px] border border-white/75 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/70 flex items-center justify-center border border-white/85 shrink-0">
                  <ShieldCheck className="w-4 h-4 text-accent-main" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-accent-main">Recovery Hint</p>
                  <p className="text-sm font-bold text-accent-main italic break-words">
                    &ldquo;{selectedCustomer.securityHint || 'None'}&rdquo;
                  </p>
                </div>
              </div>
            </div>

            {selectedCustomer.isSuspended && selectedCustomer.suspendReason && (
              <div className="p-4 bg-red-50/90 border border-red-200 rounded-[18px]">
                <p className="text-xs font-bold text-[#B42318] mb-1 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" /> Reason for Suspension
                </p>
                <p className="text-sm text-text-primary italic font-semibold">
                  &ldquo;{selectedCustomer.suspendReason}&rdquo;
                </p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/60">
              <PremiumButton
                variant={selectedCustomer.isSuspended ? 'gold' : 'outline'}
                fullWidth
                onClick={() => handleSuspendCustomer(selectedCustomer._id, selectedCustomer.isSuspended)}
              >
                {selectedCustomer.isSuspended ? 'Activate Account' : 'Suspend Account'}
              </PremiumButton>
              <PremiumButton
                variant="danger"
                fullWidth
                onClick={() => handleDeleteCustomer(selectedCustomer._id)}
              >
                Delete Account
              </PremiumButton>
            </div>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default AdminCustomers;
