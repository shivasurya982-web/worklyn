import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Heart } from 'lucide-react';
import GlassCard from './GlassCard';
import RatingStars from './RatingStars';
import Badge from './Badge';
import PremiumButton from './PremiumButton';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

const WorkerCard = ({ worker, isFavorite = false, onToggleFavorite, onBook }) => {
  const navigate = useNavigate();
  const {
    _id,
    name,
    profession,
    avatar,
    rating = 0,
    totalReviews = 0,
    experience = 0,
    isVerified,
    isAvailable,
    distance,
  } = worker;

  const fallbackAvatar = DEFAULT_AVATAR(name);
  const avatarUrl = getImageUrl(avatar, fallbackAvatar);

  return (
    <GlassCard className="relative flex flex-col justify-between h-full group">
      {/* Top Section */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="relative shrink-0">
          <img
            src={avatarUrl}
            alt={name}
            loading="lazy"
            onError={(e) => handleImageError(e, fallbackAvatar)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-white/80 shadow-xs transition-transform duration-200 group-hover:scale-[1.03]"
          />
          {isAvailable && (
            <span
              title="Available now"
              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-[#147A4B] border-2 border-white rounded-full shadow-xs"
            />
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          {isVerified && (
            <Badge variant="verified" size="xs">
              Verified
            </Badge>
          )}
          {onToggleFavorite && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(_id);
              }}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/60 border border-white/80 hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] text-text-secondary hover:text-accent-main shadow-xs cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFavorite ? 'fill-[#C93A1D] text-[#C93A1D]' : ''
                }`}
              />
            </button>
          )}
        </div>
      </div>

      {/* Info Section */}
      <div className="flex-1 mb-5">
        <h4 className="text-base font-bold text-text-primary line-clamp-1 leading-snug group-hover:text-accent-main transition-colors">
          {name}
        </h4>
        <p className="text-xs font-semibold text-accent-main mt-0.5 line-clamp-1">
          {profession}
        </p>

        <div className="mt-3">
          <RatingStars rating={rating} totalReviews={totalReviews} size="xs" />
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4 text-xs bg-white/45 rounded-[18px] p-3.5 border border-white/70">
          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-text-muted">Experience</p>
            <p className="text-text-primary font-bold">{experience} Yrs</p>
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-medium text-text-muted">Pricing</p>
            <p className="text-accent-main font-semibold leading-tight">Varies by work</p>
          </div>
          {(worker.address?.city || distance) && (
            <div className="col-span-2 flex items-center gap-1.5 text-text-secondary border-t border-white/60 pt-2.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-accent-main shrink-0" />
              <span className="truncate font-medium">
                {worker.address?.city || `${distance} km away`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-white/60">
        <PremiumButton
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate(`/workers/${_id}`)}
          className="px-3"
        >
          Profile
        </PremiumButton>
        <PremiumButton
          type="button"
          variant="gold"
          size="sm"
          onClick={() => onBook && onBook(worker)}
          className="px-3"
        >
          Book Now
        </PremiumButton>
      </div>
    </GlassCard>
  );
};

export default WorkerCard;
