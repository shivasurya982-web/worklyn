import { getImageUrl } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useNotification } from '../../context/NotificationContext';
import {
  Save,
  Sparkles,
  Phone,
  Upload,
  Trash2,
  RefreshCw,
} from 'lucide-react';
import API from '../../services/api';

const AdminSettings = () => {
  const { showToast } = useNotification();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [activeTab, setActiveTab] = useState('hero');

  const [formData, setFormData] = useState({
    siteName: 'Worklyn',
    announcementText: 'Verified Local Service Marketplace',
    heroBannerImage: '',
    heroTitle: 'Find & Book Trusted Local Experts In Seconds',
    heroSubtitle:
      'Worklyn connects you with verified electricians, plumbers, carpenters, mechanics, and technicians nearby — powered by smart local matching.',

    contactPhone: '1800-000-0000',
    contactEmail: 'support@worklynai.com',
    stayUpdatedText: 'Get updates on new service categories and special discounts near you.',
    footerCopyrightText: 'Worklyn. All rights reserved.',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await API.get('/site/settings');
      if (res.success && res.data) {
        setFormData((prev) => ({
          ...prev,
          ...res.data,
        }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingBanner(true);
    try {
      const body = new FormData();
      body.append('image', file);

      const res = await API.post('/upload/image', body);
      if (res.success && res.data?.url) {
        setFormData((prev) => ({ ...prev, heroBannerImage: res.data.url }));
        showToast('Success', 'Homepage image uploaded.', 'success');
      }
    } catch (err) {
      showToast('Error', err.message || 'Upload failed', 'error');
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await API.put('/site/site-settings', formData);
      if (res.success) {
        showToast('Success', 'Website settings saved.', 'success');
      }
    } catch (err) {
      showToast('Error', err.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Website Settings"
      subtitle="Change website text, contact info, and banner"
    >
      {loading ? (
        <LoadingSpinner message="Loading settings..." />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl">
          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 flex-wrap pb-3 border-b border-white/60">
            {[
              { id: 'hero', label: 'Homepage Text', icon: Sparkles },
              { id: 'contact', label: 'Contact & Footer', icon: Phone },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-transform duration-[120ms] active:scale-[0.97] shrink-0 cursor-pointer border ${
                  activeTab === id
                    ? 'bg-accent-main text-white border-accent-main shadow-xs'
                    : 'bg-white/60 text-text-secondary border-white/85 hover:bg-white/85 hover:text-text-primary'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: HERO & BANNER */}
          {activeTab === 'hero' && (
            <GlassCard goldBorder hover={false} className="p-6 sm:p-8 space-y-6 animate-fade-in">
              <h3 className="font-bold text-lg text-text-primary flex items-center gap-2.5 border-b border-white/60 pb-4">
                <Sparkles className="w-5 h-5 text-accent-main" /> Homepage Header
              </h3>

              <div className="grid grid-cols-1 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Top Small Text</label>
                  <input
                    type="text"
                    name="announcementText"
                    value={formData.announcementText}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-4 py-3 text-sm font-medium"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Main Big Title</label>
                  <input
                    type="text"
                    name="heroTitle"
                    value={formData.heroTitle}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-4 py-3 text-sm font-medium"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Subtitle Text</label>
                  <textarea
                    rows={3}
                    name="heroSubtitle"
                    value={formData.heroSubtitle}
                    onChange={handleChange}
                    className="w-full p-4 text-sm font-medium resize-none"
                    required
                  />
                </div>
              </div>

              {/* Banner Image Upload */}
              <div className="pt-5 border-t border-white/60">
                <label className="text-xs font-bold text-text-primary block mb-3">
                  Main Image (Hero Banner)
                </label>
                {formData.heroBannerImage && (
                  <div className="mb-4 relative rounded-[22px] overflow-hidden max-h-52 border border-white/85 bg-white/50 p-2">
                    <img
                      src={getImageUrl(formData.heroBannerImage)}
                      alt="Banner"
                      className="w-full h-44 object-cover rounded-2xl"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, heroBannerImage: '' }))}
                      aria-label="Remove banner image"
                      className="absolute top-4 right-4 min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#B42318] text-white rounded-full hover:bg-red-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <div className="relative">
                  <input
                    type="file"
                    id="banner-upload"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    disabled={uploadingBanner}
                    className="hidden"
                  />
                  <label
                    htmlFor="banner-upload"
                    className="cursor-pointer inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 bg-white/65 text-accent-main rounded-full text-xs font-semibold border border-white/85 hover:bg-white/90 transition-colors shadow-xs"
                  >
                    {uploadingBanner ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploadingBanner ? 'Uploading...' : 'Upload New Image'}
                  </label>
                </div>
              </div>
            </GlassCard>
          )}

          {/* TAB 2: CONTACT & FOOTER */}
          {activeTab === 'contact' && (
            <GlassCard hover={false} className="p-6 sm:p-8 space-y-6 animate-fade-in">
              <h3 className="font-bold text-lg text-text-primary flex items-center gap-2.5 border-b border-white/60 pb-4">
                <Phone className="w-5 h-5 text-accent-main" /> Contact Info &amp; Footer
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Support Phone</label>
                  <input
                    type="text"
                    name="contactPhone"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-4 py-3 text-sm font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-accent-main block">Support Email</label>
                  <input
                    type="email"
                    name="contactEmail"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-4 py-3 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-accent-main block">
                  Footer Copyright Text
                </label>
                <input
                  type="text"
                  name="footerCopyrightText"
                  value={formData.footerCopyrightText}
                  onChange={handleChange}
                  className="w-full min-h-[46px] px-4 py-3 text-sm font-medium"
                />
              </div>
            </GlassCard>
          )}

          {/* Save Button */}
          <div className="flex justify-end pt-2">
            <PremiumButton type="submit" variant="gold" size="lg" icon={Save} loading={saving}>
              Save All Settings
            </PremiumButton>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default AdminSettings;
