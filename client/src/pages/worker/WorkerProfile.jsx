import { getImageUrl, handleImageError, DEFAULT_AVATAR, DEFAULT_COVER } from '../../utils/imageUtils';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  User, Phone, MapPin, Wrench, DollarSign, Camera, LogOut, Mail, Lock,
  Edit3, X, ChevronDown, Sparkles, Upload, AlertTriangle, CheckSquare,
} from 'lucide-react';
import API from '../../services/api';

const WorkerProfile = () => {
  const { user, updateUserProfile, logout } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  // Profile fields state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [securityHint, setSecurityHint] = useState('');
  const [profession, setProfession] = useState('');
  const [category, setCategory] = useState('');
  const [suggestedCategory, setSuggestedCategory] = useState('');
  const [experience, setExperience] = useState('');
  const [description, setDescription] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [idFile, setIdFile] = useState(null);
  const [idPreview, setIdPreview] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    fetchProfileDetails();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      if (res.success) {
        setCategories(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchProfileDetails = async () => {
    setLoading(true);
    try {
      const res = await API.get('/workers/profile');
      if (res.success && res.data.worker) {
        const w = res.data.worker;
        setName(w.name || '');
        setEmail(w.email || '');
        setPhone(w.phone || '');
        setWhatsapp(w.whatsapp || '');
        setSecurityHint(w.securityHint || '');
        setProfession(w.profession || '');
        setCategory(w.category?._id || w.category || (w.suggestedCategory ? 'other' : ''));
        setSuggestedCategory(w.suggestedCategory || '');
        setExperience(w.experience?.toString() || '0');
        setDescription(w.description || '');
        setStreet(w.address?.street || '');
        setCity(w.address?.city || '');
        setState(w.address?.state || '');
        setZip(w.address?.zip || '');
        setIdPreview(w.identityProof || '');
      }
    } catch (err) {
      console.error(err);
      showToast('Error', 'Could not load your profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleIdFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIdFile(file);
      setIdPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('phone', phone);
      formData.append('whatsapp', whatsapp);
      formData.append('securityHint', securityHint);
      formData.append('profession', profession);
      formData.append('category', category);
      formData.append('suggestedCategory', suggestedCategory);
      formData.append('experience', experience);
      formData.append('description', description);
      formData.append('address', JSON.stringify({ street, city, state, zip }));
      if (avatarFile) formData.append('avatar', avatarFile);
      if (coverFile) formData.append('coverImage', coverFile);
      if (idFile) formData.append('identityProof', idFile);

      const res = await API.put('/workers/profile', formData);
      if (res.success) {
        updateUserProfile(res.data.worker);
        showToast('Success', 'Your profile has been updated.', 'success');
        setIsEditingProfile(false);
        setIdFile(null);
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    } finally {
      setSaving(false);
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
        showToast('Success', 'Password changed successfully. Please login again.', 'success');
        setTimeout(() => {
          logout();
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      showToast('Error', err.message || 'Change failed', 'error');
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <DashboardLayout title="My Profile" subtitle="Manage your personal info and work details">
      {loading ? (
        <LoadingSpinner message="Loading profile..." />
      ) : (
        <div className="max-w-4xl mx-auto space-y-6 pb-8">
          {/* Profile Details Card */}
          <GlassCard goldBorder hover={false} className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/60">
              <h3 className="font-bold text-lg text-text-primary flex items-center gap-2">
                <User className="w-5 h-5 text-accent-main" /> My Info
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
                {isEditingProfile ? <X className="w-5 h-5" /> : <Edit3 className="w-5 h-5" />}
              </button>
            </div>

            {!isEditingProfile ? (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
                  <img
                    src={getImageUrl(user?.avatar, DEFAULT_AVATAR(name || 'User'))}
                    onError={(e) => handleImageError(e, DEFAULT_AVATAR(name || 'User'))}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] object-cover border-2 border-white shadow-sm shrink-0"
                    alt={name}
                  />
                  <div className="pb-1 text-center sm:text-left flex-1 min-w-0">
                    <h4 className="font-bold text-2xl text-text-primary truncate">{name || 'Your Name'}</h4>
                    <p className="text-xs font-semibold text-accent-main mt-1">{profession || 'Profession'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                    <p className="text-xs font-semibold text-accent-main mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Email
                    </p>
                    <p className="text-sm font-bold text-text-primary truncate">{email}</p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                    <p className="text-xs font-semibold text-accent-main mb-1 flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5" /> Pricing
                    </p>
                    <p className="text-xs font-bold text-text-primary">
                      Varies by work • {experience} Yrs Exp
                    </p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                    <p className="text-xs font-semibold text-accent-main mb-1 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5" /> Category
                    </p>
                    <p className="text-sm font-bold text-text-primary truncate">
                      {category === 'other'
                        ? suggestedCategory
                        : categories.find((c) => c._id === category || c.slug === category)?.name || 'None'}
                    </p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-[18px] border border-white/75 lg:col-span-2">
                    <p className="text-xs font-semibold text-accent-main mb-1 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" /> My Address
                    </p>
                    <p className="text-sm font-bold text-text-primary leading-relaxed">
                      {street}, {city}, {state}, PIN: {zip}
                    </p>
                  </div>
                  <div className="p-4 bg-white/50 rounded-[18px] border border-white/75">
                    <p className="text-xs font-semibold text-accent-main mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" /> Phone
                    </p>
                    <p className="text-sm font-bold text-text-primary truncate">{phone}</p>
                  </div>
                </div>

                {description && (
                  <div className="p-5 bg-white/50 rounded-[20px] border border-white/75">
                    <p className="text-xs font-semibold text-accent-main mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> About Me
                    </p>
                    <p className="text-sm text-text-secondary leading-relaxed font-medium italic">
                      &ldquo;{description}&rdquo;
                    </p>
                  </div>
                )}

                <div className="p-5 bg-white/50 rounded-[20px] border border-white/75">
                  <p className="text-xs font-semibold text-accent-main mb-3 flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4" /> Verification Document
                  </p>
                  {idPreview ? (
                    <div className="relative rounded-2xl overflow-hidden border border-white/85 max-w-xs shadow-xs bg-white/50">
                      <img src={getImageUrl(idPreview)} alt="Identity Proof" className="w-full h-40 object-cover" />
                    </div>
                  ) : (
                    <div className="p-6 border border-dashed border-white/85 rounded-2xl text-center bg-white/35">
                      <AlertTriangle className="w-6 h-6 text-[#9C5700] mx-auto mb-2" />
                      <p className="text-xs font-semibold text-text-muted">
                        No verification document uploaded yet.
                      </p>
                    </div>
                  )}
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
              <form onSubmit={handleSubmit} className="space-y-7 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-white/60">
                  <div className="flex flex-col items-center text-center gap-3">
                    <img
                      src={avatarFile ? URL.createObjectURL(avatarFile) : getImageUrl(user?.avatar, DEFAULT_AVATAR(name || 'U'))}
                      onError={(e) => handleImageError(e, DEFAULT_AVATAR(name || 'U'))}
                      alt="Avatar"
                      className="w-24 h-24 rounded-[24px] object-cover border-2 border-white shadow-xs"
                    />
                    <input type="file" id="avatar-worker" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} className="hidden" />
                    <label
                      htmlFor="avatar-worker"
                      className="cursor-pointer min-h-[44px] px-5 py-2.5 bg-white/65 text-accent-main rounded-full text-xs font-semibold border border-white/85 hover:bg-white/90 transition-colors inline-flex items-center gap-2 shadow-xs"
                    >
                      <Camera className="w-4 h-4" /> Change Photo
                    </label>
                  </div>
                  <div className="flex flex-col items-center text-center gap-3">
                    <div className="w-full h-24 bg-white/50 rounded-[20px] overflow-hidden border border-white/80">
                      <img
                        src={coverFile ? URL.createObjectURL(coverFile) : getImageUrl(user?.coverImage, DEFAULT_COVER)}
                        onError={(e) => handleImageError(e, DEFAULT_COVER)}
                        alt="Cover"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <input type="file" id="cover-worker" accept="image/*" onChange={(e) => setCoverFile(e.target.files[0])} className="hidden" />
                    <label
                      htmlFor="cover-worker"
                      className="cursor-pointer min-h-[44px] px-5 py-2.5 bg-white/65 text-accent-main rounded-full text-xs font-semibold border border-white/85 hover:bg-white/90 transition-colors inline-flex items-center gap-2 shadow-xs"
                    >
                      <Camera className="w-4 h-4" /> Change Cover
                    </label>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-bold text-xs text-text-primary border-l-4 border-accent-main pl-3 mb-4">
                    Personal &amp; Work Info
                  </h4>
                  <FloatingInput id="email" label="Email Address" icon={Mail} value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <FloatingInput id="name" label="Full Name" icon={User} value={name} onChange={(e) => setName(e.target.value)} required />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FloatingInput id="profession" label="Profession (e.g. Electrician)" icon={Wrench} value={profession} onChange={(e) => setProfession(e.target.value)} required />
                    <div className="relative">
                      <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full min-h-[48px] px-4 py-3 pr-10 text-sm font-medium appearance-none"
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                        <option value="other">+ Other</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                        <ChevronDown className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  {category === 'other' && (
                    <div className="animate-fade-in pt-1">
                      <FloatingInput
                        id="suggestedCategory"
                        label="Enter your service type"
                        icon={Sparkles}
                        value={suggestedCategory}
                        onChange={(e) => setSuggestedCategory(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <FloatingInput id="experience" type="number" label="Years of Experience" value={experience} onChange={(e) => setExperience(e.target.value)} required />

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-accent-main block">About Me / Bio</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Write a few lines about your work and skills..."
                      className="w-full p-4 text-sm font-medium resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/60">
                  <h4 className="font-bold text-xs text-text-primary border-l-4 border-accent-main pl-3">
                    Verification Document
                  </h4>
                  <div
                    className={`relative border-2 border-dashed rounded-[22px] p-6 text-center transition-colors ${
                      idFile ? 'border-accent-main bg-white/60' : 'border-white/85 bg-white/40 hover:bg-white/60'
                    }`}
                  >
                    {idPreview ? (
                      <div className="space-y-2.5">
                        <img
                          src={idFile ? URL.createObjectURL(idFile) : getImageUrl(idPreview)}
                          alt="ID Preview"
                          className="max-h-36 mx-auto rounded-2xl shadow-xs border border-white/80"
                        />
                        <p className="text-xs font-semibold text-accent-main">Click to replace document</p>
                      </div>
                    ) : (
                      <div className="py-2">
                        <Upload className="w-6 h-6 text-accent-main mx-auto mb-2" />
                        <p className="text-sm font-bold text-text-primary">Click to upload ID Proof</p>
                      </div>
                    )}
                    <input type="file" id="id-upload-profile" accept="image/*" onChange={handleIdFileChange} className="hidden" />
                    <label htmlFor="id-upload-profile" className="absolute inset-0 cursor-pointer" />
                  </div>
                  <p className="text-xs text-text-muted font-medium text-center">
                    Identity proof is required for admin approval. Upload Aadhaar Card or any Govt ID.
                  </p>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/60">
                  <FloatingInput id="phone" label="Phone Number" icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} required />
                  <FloatingInput id="whatsapp" label="WhatsApp Number" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <PremiumButton type="button" variant="outline" fullWidth onClick={() => setIsEditingProfile(false)}>
                    Cancel
                  </PremiumButton>
                  <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={saving}>
                    Save Changes
                  </PremiumButton>
                </div>
              </form>
            )}
          </GlassCard>

          {/* Security Card */}
          <GlassCard hover={false} className="p-6 sm:p-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/65 flex items-center justify-center border border-white/85">
                  <Lock className="w-5 h-5 text-accent-main" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-text-primary">Security</h3>
                  <p className="text-xs font-medium text-text-muted">Change your password</p>
                </div>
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
              <p className="text-xs font-medium text-text-secondary leading-relaxed border-l-2 border-accent-main/40 pl-3.5">
                It is a good idea to change your password every few months to keep your account safe.
              </p>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-5 animate-fade-in mt-4">
                <div className="space-y-4 pt-4 border-t border-white/60">
                  <FloatingInput id="wCurrentPassword" label="Current Password" type="password" icon={Lock} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                  <FloatingInput id="wNewPassword" label="New Password" type="password" icon={Lock} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                  <FloatingInput id="wConfirmPassword" label="Confirm New Password" type="password" icon={Lock} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <PremiumButton type="button" variant="outline" fullWidth onClick={() => setIsEditingPassword(false)}>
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
      )}
    </DashboardLayout>
  );
};

export default WorkerProfile;
