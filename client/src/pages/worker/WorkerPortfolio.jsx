import { getImageUrl, handleImageError, DEFAULT_COVER } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import FloatingInput from '../../components/common/FloatingInput';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { useNotification } from '../../context/NotificationContext';
import { Upload, X, Briefcase, Plus, Image as ImageIcon } from 'lucide-react';
import API from '../../services/api';

const WorkerPortfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const { showToast } = useNotification();

  // Form state for new portfolio item
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const res = await API.get('/workers/profile');
      if (res.success && res.data.worker) {
        setPortfolio(res.data.worker.portfolio || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUploadItem = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Error', 'Please select an image first', 'error');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('images', selectedFile);
    formData.append('title', newTitle);
    formData.append('description', newDesc);

    try {
      const res = await API.put('/workers/portfolio', formData);

      if (res.success) {
        showToast('Photo Added', 'New work sample has been uploaded.', 'success');
        setPortfolio(res.data.portfolio || []);
        resetForm();
        setShowAddModal(false);
      }
    } catch (err) {
      showToast('Upload Error', err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setNewTitle('');
    setNewDesc('');
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  const handleRemoveItem = async (itemToRemove) => {
    if (!window.confirm('Delete this work sample from your portfolio?')) return;

    const updated = portfolio.filter((item) => {
      if (item._id && itemToRemove._id) return item._id !== itemToRemove._id;
      return item.url !== itemToRemove.url;
    });

    try {
      const res = await API.put('/workers/profile', { portfolio: updated });
      if (res.success) {
        setPortfolio(updated);
        showToast('Deleted', 'Work sample removed.', 'info');
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="My Work Photos"
      subtitle="Show customers what you can do by adding photos of your past jobs"
    >
      <div className="space-y-6">
        {/* Action Header */}
        <GlassCard hover={false} className="flex flex-col sm:flex-row justify-between items-center p-5 sm:p-7 gap-4">
          <div className="text-center sm:text-left">
            <h3 className="font-bold text-lg text-text-primary">Portfolio</h3>
            <p className="text-xs text-text-secondary font-medium mt-0.5">
              You have {portfolio.length} work sample{portfolio.length === 1 ? '' : 's'}
            </p>
          </div>
          <PremiumButton
            variant="gold"
            size="md"
            icon={Plus}
            onClick={() => setShowAddModal(true)}
            className="w-full sm:w-auto"
          >
            Add New Photo
          </PremiumButton>
        </GlassCard>

        {/* Portfolio gallery */}
        {portfolio.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {portfolio.map((item, index) => (
              <GlassCard key={item._id || index} className="p-0 overflow-hidden flex flex-col group h-full">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={getImageUrl(item.url, DEFAULT_COVER)}
                    alt={item.title || 'Work sample'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => handleImageError(e, DEFAULT_COVER)}
                  />

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item)}
                    aria-label="Delete work photo"
                    className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/85 text-[#B42318] hover:bg-[#B42318] hover:text-white rounded-full transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 border border-white shadow-xs cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h4 className="font-bold text-base text-text-primary mb-1 group-hover:text-accent-main transition-colors">
                    {item.title || `Work Sample #${index + 1}`}
                  </h4>
                  <p className="text-xs text-text-secondary leading-relaxed flex-1 font-medium italic mb-4">
                    {item.description ? `"${item.description}"` : 'No description added.'}
                  </p>
                  <div className="mt-auto pt-3 border-t border-white/60 flex justify-between items-center">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-main">
                      <Briefcase className="w-3.5 h-3.5" /> Verified Work
                    </span>
                    {item.createdAt && (
                      <span className="text-xs font-medium text-text-muted">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ImageIcon}
            title="Empty portfolio"
            description="Add photos of your work to help customers trust you more!"
            action={
              <PremiumButton variant="gold" size="lg" onClick={() => setShowAddModal(true)}>
                Add Your First Photo
              </PremiumButton>
            }
          />
        )}
      </div>

      {/* Add Item Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title="Add Work Photo"
      >
        <form onSubmit={handleUploadItem} className="space-y-5 pt-1 pb-2">
          {/* File Picker */}
          <div className="relative">
            {previewUrl ? (
              <div className="relative w-full h-48 rounded-[22px] overflow-hidden border border-white/85 shadow-xs">
                <img src={previewUrl} className="w-full h-full object-cover" alt="Preview" />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  aria-label="Remove selected image"
                  className="absolute top-3 right-3 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#2A1517]/75 text-white rounded-full hover:bg-[#B42318] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center cursor-pointer py-10 bg-white/50 border-2 border-dashed border-white/85 rounded-[22px] hover:bg-white/75 transition-colors">
                <div className="w-12 h-12 bg-white/75 rounded-2xl border border-white flex items-center justify-center mb-3">
                  <Upload className="w-6 h-6 text-accent-main" />
                </div>
                <span className="text-sm font-bold text-text-primary">Pick a Photo</span>
                <span className="text-xs text-text-muted font-medium mt-0.5">JPG / PNG / WEBP</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
              </label>
            )}
          </div>

          <div className="space-y-4">
            <FloatingInput
              id="title"
              label="Job Title (e.g. House Painting)"
              icon={Plus}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-accent-main block">Job Description</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Briefly explain what you did in this job..."
                className="w-full p-4 text-sm font-medium min-h-[100px] resize-none"
                required
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <PremiumButton
              type="button"
              variant="outline"
              onClick={() => {
                setShowAddModal(false);
                resetForm();
              }}
              className="flex-1"
            >
              Cancel
            </PremiumButton>
            <PremiumButton type="submit" variant="gold" className="flex-[2]" loading={uploading}>
              Upload Photo
            </PremiumButton>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default WorkerPortfolio;
