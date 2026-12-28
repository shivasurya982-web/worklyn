import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { User, Phone, MapPin, Camera, LogOut, Mail, Lock, ShieldCheck, Edit3, X } from 'lucide-react';
import API from '../../services/api';

const CustomerProfile = () => {
  const { user, updateUserProfile, logout } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [securityHint, setSecurityHint] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setSecurityHint(user.securityHint || '');
      setStreet(user.address?.street || '');
      setCity(user.address?.city || '');
      setState(user.address?.state || '');
      setZip(user.address?.zip || '');
      setAvatarPreview(user.avatar || '');
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let uploadedAvatarUrl = user?.avatar || '';

      if (avatarFile) {
        const imgData = new FormData();
        imgData.append('image', avatarFile);
        const imgRes = await API.post('/upload/image', imgData);
        if (imgRes.success && imgRes.data?.url) {
          uploadedAvatarUrl = imgRes.data.url;
        }
      }

      const payload = {
        name,
        email,
        phone,
        securityHint,
        address: { street, city, state, zip },
        avatar: uploadedAvatarUrl,
      };

      const res = await API.put('/customers/profile', payload);

      if (res.success && res.data?.customer) {
        updateUserProfile(res.data.customer);
        showToast('Profile Updated', 'Your details have been saved.', 'success');
        setAvatarFile(null);
        setIsEditingProfile(false);
      }
    } catch (err) {
      showToast('Error', err.message || 'Update failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('Error', 'New passwords do not match.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Error', 'Password must be at least 6 characters.', 'error');
      return;
    }
    setPwLoading(true);
    try {
      const res = await API.put('/auth/change-password', { currentPassword, newPassword });
      if (res.success) {
        showToast('Success', 'Password updated. Please login again.', 'success');
        setTimeout(() => {
          logout();
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      showToast('Error', err.message || 'Failed to change password', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <DashboardLayout title="My Account" subtitle="Manage your profile and security">
      <div className="max-w-2xl mx-auto space-y-6 pb-8">
        {/* Profile Card */}
        <GlassCard goldBorder hover={false} className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/60">
            <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
              <User className="w-5 h-5 text-accent-main" /> My Information
            </h3>
            <button
              type="button"
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              aria-label={isEditingProfile ? 'Cancel profile editing' : 'Edit profile'}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-[0.97] shadow-xs cursor-pointer ${
                isEditingProfile
                  ? 'bg-red-50/90 text-[#B42318] border border-red-200'
                  : 'bg-white/65 text-accent-main border border-white/85'
              }`}
            >
              {isEditingProfile ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
            </button>
          </div>

          {!isEditingProfile ? (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <img
                  src={getImageUrl(avatarPreview, DEFAULT_AVATAR(name || 'User'))}
                  onError={(e) => handleImageError(e, DEFAULT_AVATAR(name || 'User'))}
                  alt="Avatar"
                  className="w-24 h-24 rounded-[24px] object-cover border-2 border-white shadow-sm shrink-0"
                />
                <div className="text-center sm:text-left min-w-0">
                  <h4 className="font-bold text-2xl text-text-primary truncate">{name}</h4>
                  <p className="text-xs font-semibold text-accent-main mt-1 truncate">{email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                  <p className="text-xs font-semibold text-accent-main mb-1">Phone</p>
                  <p className="text-sm font-bold text-text-primary">{phone || 'Not set'}</p>
                </div>
                <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                  <p className="text-xs font-semibold text-accent-main mb-1">Secret Word</p>
                  <p className="text-sm font-bold text-text-primary italic">
                    &ldquo;{securityHint || 'None'}&rdquo;
                  </p>
                </div>
                <div className="p-4 bg-white/50 rounded-[18px] border border-white/75 sm:col-span-2">
                  <p className="text-xs font-semibold text-accent-main mb-1">Address</p>
                  <p className="text-sm font-bold text-text-primary leading-relaxed">
                    {street ? `${street}, ${city}, ${state}, PIN: ${zip}` : 'Address not set'}
                  </p>
                </div>
              </div>

              <PremiumButton
                variant="gold"
                fullWidth
                icon={Edit3}
                onClick={() => setIsEditingProfile(true)}
              >
                Edit My Profile
              </PremiumButton>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
              <div className="flex flex-col items-center gap-4 pb-2">
                <img
                  src={getImageUrl(avatarPreview, DEFAULT_AVATAR(name || 'User'))}
                  onError={(e) => handleImageError(e, DEFAULT_AVATAR(name || 'User'))}
                  alt="Avatar"
                  className="w-24 h-24 rounded-[24px] object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <input
                    type="file"
                    id="avatar-input"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="avatar-input"
                    className="cursor-pointer min-h-[44px] px-5 py-2.5 bg-white/65 text-accent-main rounded-full text-xs font-semibold border border-white/85 hover:bg-white/90 transition-colors inline-flex items-center gap-2 shadow-xs"
                  >
                    <Camera className="w-4 h-4" /> Change Photo
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-xs text-text-primary border-l-4 border-accent-main pl-3">
                  Personal Info
                </h4>
                <FloatingInput id="email" label="Email Address" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} required />
                <FloatingInput id="name" label="Full Name" icon={User} value={name} onChange={(e) => setName(e.target.value)} required />
                <FloatingInput id="phone" label="Phone Number" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} required />

                <div className="pt-2">
                  <label className="text-xs font-semibold text-accent-main ml-1 mb-2 block">
                    Recovery Word
                  </label>
                  <FloatingInput id="securityHint" icon={ShieldCheck} value={securityHint} onChange={(e) => setSecurityHint(e.target.value)} required />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-white/60">
                <h4 className="font-bold text-xs text-text-primary border-l-4 border-accent-main pl-3">
                  My Address
                </h4>
                <FloatingInput id="street" label="Street Name" icon={MapPin} value={street} onChange={(e) => setStreet(e.target.value)} required />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FloatingInput id="city" label="City" value={city} onChange={(e) => setCity(e.target.value)} required />
                  <FloatingInput id="state" label="State" value={state} onChange={(e) => setState(e.target.value)} required />
                </div>
                <FloatingInput id="zip" label="Pin Code" value={zip} onChange={(e) => setZip(e.target.value)} required />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <PremiumButton
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setIsEditingProfile(false)}
                >
                  Cancel
                </PremiumButton>
                <PremiumButton type="submit" variant="gold" fullWidth loading={loading}>
                  Save Changes
                </PremiumButton>
              </div>
            </form>
          )}
        </GlassCard>

        {/* Change Password Card */}
        <GlassCard hover={false} className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/65 flex items-center justify-center border border-white/85">
                <Lock className="w-5 h-5 text-accent-main" />
              </div>
              <h3 className="font-bold text-lg text-text-primary">Security</h3>
            </div>
            {!isEditingPassword && (
              <PremiumButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditingPassword(true)}
              >
                Change
              </PremiumButton>
            )}
          </div>

          {!isEditingPassword ? (
            <p className="text-xs font-medium text-text-secondary leading-relaxed">
              Protect your account by using a strong password. It&apos;s good to change it every few months.
            </p>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-5 animate-fade-in mt-4">
              <div className="space-y-4 pt-4 border-t border-white/60">
                <FloatingInput id="currentPassword" label="Current Password" type="password" icon={Lock} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                <FloatingInput id="newPassword" label="New Password" type="password" icon={Lock} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                <FloatingInput id="confirmPassword" label="Confirm New Password" type="password" icon={Lock} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <PremiumButton
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setIsEditingPassword(false)}
                >
                  Cancel
                </PremiumButton>
                <PremiumButton type="submit" variant="gold" fullWidth loading={pwLoading} icon={Lock}>
                  Update Password
                </PremiumButton>
              </div>
            </form>
          )}
        </GlassCard>

        <div className="desktop:hidden pt-2">
          <PremiumButton
            type="button"
            variant="danger"
            fullWidth
            icon={LogOut}
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Sign Out
          </PremiumButton>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CustomerProfile;
