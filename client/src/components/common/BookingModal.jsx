import React, { useState } from 'react';
import { Calendar, Clock, MapPin, FileText, DollarSign, Sparkles } from 'lucide-react';
import Modal from './Modal';
import PremiumButton from './PremiumButton';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

const BookingModal = ({ worker, onClose, onBook }) => {
  const [form, setForm] = useState({
    scheduledDate: '',
    scheduledTime: '',
    address: '',
    description: '',
    estimatedHours: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.scheduledDate || !form.scheduledTime || !form.address) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      await onBook({
        workerId: worker._id,
        ...form,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create booking. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const hourlyRate = worker.hourlyRate || 500;
  const estimatedCost = hourlyRate * form.estimatedHours;

  const today = new Date().toISOString().split('T')[0];
  const fallbackAvatar = DEFAULT_AVATAR(worker.name);
  const avatarUrl = getImageUrl(worker.avatar, fallbackAvatar);

  return (
    <Modal isOpen={true} onClose={onClose} title={`Book ${worker.name}`} maxWidth="max-w-lg">
      <div className="space-y-5">
        {/* Worker summary */}
        <div className="flex items-center gap-3.5 p-3.5 rounded-[20px] bg-white/55 border border-white/80">
          <img
            src={avatarUrl}
            alt={worker.name}
            onError={(e) => handleImageError(e, fallbackAvatar)}
            className="w-12 h-12 rounded-2xl object-cover border border-white/80 shrink-0"
          />
          <div className="min-w-0">
            <h4 className="font-bold text-text-primary text-sm truncate">{worker.name}</h4>
            <p className="text-xs text-text-secondary font-medium truncate">
              {worker.category?.name || worker.category || worker.profession}
            </p>
            <p className="text-xs font-bold text-accent-main mt-0.5">₹{hourlyRate}/hr</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-[#B42318] font-semibold">
              {error}
            </div>
          )}

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-accent-main" /> Date *
              </label>
              <input
                type="date"
                name="scheduledDate"
                value={form.scheduledDate}
                onChange={handleChange}
                min={today}
                required
                className="w-full min-h-[46px] text-sm font-medium px-4 py-2.5"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-text-secondary mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-accent-main" /> Time *
              </label>
              <input
                type="time"
                name="scheduledTime"
                value={form.scheduledTime}
                onChange={handleChange}
                required
                className="w-full min-h-[46px] text-sm font-medium px-4 py-2.5"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="text-xs font-semibold text-text-secondary mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent-main" /> Service Address *
            </label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter your full address"
              required
              className="w-full min-h-[46px] text-sm font-medium px-4 py-2.5"
            />
          </div>

          {/* Estimated Hours */}
          <div>
            <label className="text-xs font-semibold text-text-secondary mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent-main" /> Estimated Hours
            </label>
            <select
              name="estimatedHours"
              value={form.estimatedHours}
              onChange={handleChange}
              className="w-full min-h-[46px] text-sm font-medium px-4 py-2.5"
            >
              {[1, 2, 3, 4, 5, 6, 8].map((h) => (
                <option key={h} value={h}>
                  {h} hour{h > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-text-secondary mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-accent-main" /> Description / Issues
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the work you need done..."
              rows={3}
              className="w-full text-sm font-medium px-4 py-3 resize-none"
            />
          </div>

          {/* Estimated Cost */}
          <div className="p-4 rounded-[20px] bg-white/55 border border-white/80 flex items-center justify-between">
            <div className="flex items-center gap-2 text-text-secondary text-sm font-semibold">
              <DollarSign className="w-4 h-4 text-accent-main" />
              <span>Estimated Total</span>
            </div>
            <span className="font-bold text-lg text-accent-main">
              ₹{estimatedCost.toLocaleString()}
            </span>
          </div>

          {/* Submit */}
          <PremiumButton
            type="submit"
            variant="gold"
            size="lg"
            fullWidth
            loading={loading}
            icon={Sparkles}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </PremiumButton>
        </form>
      </div>
    </Modal>
  );
};

export default BookingModal;
