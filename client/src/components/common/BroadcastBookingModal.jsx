import React, { useState, useEffect } from 'react';
import { Calendar, Clock, LayoutGrid, Maximize2 } from 'lucide-react';
import API from '../../services/api';
import PremiumButton from './PremiumButton';
import Modal from './Modal';

const BroadcastBookingModal = ({ isOpen, onClose, onBroadcast }) => {
  const [bookingType, setBookingType] = useState('small'); // 'small' or 'large'
  const [form, setForm] = useState({
    category: '',
    city: '',
    scheduledDate: '',
    endDate: '',
    scheduledTime: '10:00',
    workingHours: 'full-day',
    customHours: '',
    description: '',
    estimatedCost: 500,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingCats, setFetchingCats] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchCats();
    }
  }, [isOpen]);

  const fetchCats = async () => {
    try {
      const res = await API.get('/categories');
      if (res.success) setCategories(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingCats(false);
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.category || !form.city || !form.scheduledDate) {
      setError('Please fill in all required fields.');
      return;
    }

    if (bookingType === 'large' && !form.endDate) {
      setError('Please select an end date for large works.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        category: form.category,
        bookingType,
        broadcastArea: { city: form.city },
        scheduledDate: form.scheduledDate,
        description: form.description,
        estimatedCost: form.estimatedCost,
      };

      if (bookingType === 'small') {
        payload.scheduledTime = form.scheduledTime;
      } else {
        payload.endDate = form.endDate;
        payload.scheduledTime = '00:00';
        payload.workingHours =
          form.workingHours === 'full-day' ? 'Full Day (8am - 8pm)' : form.customHours;
      }

      const res = await API.post('/bookings/broadcast', payload);
      if (res.success) {
        onBroadcast(res.data.booking);
        onClose();
      }
    } catch (err) {
      setError(err.message || 'Failed to post request.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Post a Job Request" maxWidth="max-w-xl">
      <form onSubmit={handleSubmit} className="space-y-5 pb-2">
        {/* Booking Type Toggle */}
        <div className="flex bg-white/50 p-1.5 rounded-full border border-white/80">
          <button
            type="button"
            onClick={() => setBookingType('small')}
            className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
              bookingType === 'small'
                ? 'bg-accent-main text-white shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <LayoutGrid className="w-4 h-4" /> Small Work
          </button>
          <button
            type="button"
            onClick={() => setBookingType('large')}
            className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
              bookingType === 'large'
                ? 'bg-accent-main text-white shadow-xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Maximize2 className="w-4 h-4" /> Large Work
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50/90 border border-red-200 text-xs text-[#B42318] font-semibold text-center">
            {error}
          </div>
        )}

        <div className="space-y-4 bg-white/45 p-4 sm:p-5 rounded-[22px] border border-white/75">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary block">
              What service do you need?
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full min-h-[46px] px-3.5 py-2.5 text-sm font-medium"
              disabled={fetchingCats}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary block">
              Your city / area
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Tiruchendur"
                required
                className="w-full min-h-[46px] px-3.5 py-2.5 text-sm font-medium"
              />
              <input
                type="text"
                name="zip"
                value={form.zip || ''}
                onChange={handleChange}
                placeholder="Pin Code"
                required
                className="w-full min-h-[46px] px-3.5 py-2.5 text-sm font-medium"
              />
            </div>
          </div>

          {bookingType === 'small' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary block">Date</label>
                <div
                  className="relative cursor-pointer"
                  onClick={(e) => {
                    const input = e.currentTarget.querySelector('input');
                    if (input?.showPicker) input.showPicker();
                  }}
                >
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                  <input
                    type="date"
                    name="scheduledDate"
                    value={form.scheduledDate}
                    onChange={handleChange}
                    min={today}
                    required
                    className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary block">Time</label>
                <div
                  className="relative cursor-pointer"
                  onClick={(e) => {
                    const input = e.currentTarget.querySelector('input');
                    if (input?.showPicker) input.showPicker();
                  }}
                >
                  <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                  <input
                    type="time"
                    name="scheduledTime"
                    value={form.scheduledTime}
                    onChange={handleChange}
                    required
                    className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary block">Start Date</label>
                  <div
                    className="relative cursor-pointer"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input?.showPicker) input.showPicker();
                    }}
                  >
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                    <input
                      type="date"
                      name="scheduledDate"
                      value={form.scheduledDate}
                      onChange={handleChange}
                      min={today}
                      required
                      className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-text-secondary block">End Date</label>
                  <div
                    className="relative cursor-pointer"
                    onClick={(e) => {
                      const input = e.currentTarget.querySelector('input');
                      if (input?.showPicker) input.showPicker();
                    }}
                  >
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-accent-main z-10 pointer-events-none" />
                    <input
                      type="date"
                      name="endDate"
                      value={form.endDate}
                      onChange={handleChange}
                      min={form.scheduledDate || today}
                      required
                      className="w-full min-h-[46px] px-3.5 py-2.5 pl-10 text-sm font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-text-secondary block">
                  Daily availability
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, workingHours: 'full-day' }))}
                    className={`min-h-[44px] py-2.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                      form.workingHours === 'full-day'
                        ? 'bg-accent-main text-white border-accent-main'
                        : 'bg-white/60 border-white/80 text-text-secondary'
                    }`}
                  >
                    Full Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, workingHours: 'custom' }))}
                    className={`min-h-[44px] py-2.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                      form.workingHours === 'custom'
                        ? 'bg-accent-main text-white border-accent-main'
                        : 'bg-white/60 border-white/80 text-text-secondary'
                    }`}
                  >
                    Custom Time
                  </button>
                </div>
                {form.workingHours === 'custom' && (
                  <input
                    type="text"
                    name="customHours"
                    placeholder="e.g. 10 AM to 4 PM"
                    value={form.customHours}
                    onChange={handleChange}
                    className="w-full min-h-[46px] px-3.5 py-2.5 text-sm font-medium mt-2"
                    required={form.workingHours === 'custom'}
                  />
                )}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text-secondary block">Job details</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what you need help with..."
              rows={3}
              className="w-full p-3.5 text-sm font-medium resize-none"
            />
          </div>
        </div>

        <PremiumButton type="submit" disabled={loading} variant="gold" size="lg" fullWidth>
          {loading ? 'Sending...' : 'Send Request'}
        </PremiumButton>
      </form>
    </Modal>
  );
};

export default BroadcastBookingModal;
