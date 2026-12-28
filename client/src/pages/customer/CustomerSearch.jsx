import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Filter, LayoutGrid, List,
  Sparkles, ShieldCheck, X, ChevronDown, Star, Grid, Briefcase,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import WorkerCard from '../../components/common/WorkerCard';
import PremiumButton from '../../components/common/PremiumButton';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import API from '../../services/api';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

/* ── Filter Chip ── */
const FilterChip = ({ label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
      active
        ? 'bg-accent-main text-white border-accent-main shadow-xs'
        : 'bg-white/60 border-white/85 text-text-secondary hover:bg-white/85 hover:text-text-primary'
    }`}
  >
    {label}
  </button>
);

/* ── Filter Panel ── */
const FilterPanel = ({
  area,
  handleAreaChange,
  verifiedOnly,
  setVerified,
  minRating,
  setMinRating,
  category,
  setCategory,
  categories,
  onApply,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="space-y-6 text-xs">
      {/* Area / Location */}
      <div>
        <div className="font-bold text-accent-main mb-2.5 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Search by Area
          </span>
          {area && (
            <button
              type="button"
              onClick={() => {
                handleAreaChange('');
                onApply?.();
              }}
              className="text-xs text-accent-main hover:underline font-semibold min-h-[36px] px-2 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="relative mb-2">
          <input
            type="text"
            value={area}
            onChange={(e) => handleAreaChange(e.target.value)}
            placeholder="Type city or area name..."
            className="w-full min-h-[46px] px-4 py-2.5 pr-10 text-sm font-medium"
          />
          {area && (
            <button
              type="button"
              onClick={() => {
                handleAreaChange('');
                onApply?.();
              }}
              aria-label="Clear area"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-text-muted hover:text-text-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Verified Only */}
      <div>
        <label className="flex items-center justify-between cursor-pointer gap-3 min-h-[48px] px-4 py-3 rounded-[18px] bg-white/55 border border-white/80 hover:bg-white/75 transition-colors">
          <span className="flex items-center gap-2 font-semibold text-text-primary text-xs">
            <ShieldCheck className="w-4 h-4 text-[#147A4B]" />
            Show Verified Only
          </span>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => {
              setVerified(e.target.checked);
              onApply?.();
            }}
            className="w-5 h-5 rounded cursor-pointer accent-[#C93A1D]"
          />
        </label>
      </div>

      {/* Minimum Rating */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="font-bold text-accent-main text-xs">Minimum Rating</p>
          <span className="px-2.5 py-0.5 bg-white/65 text-accent-main rounded-full font-bold border border-white/85 inline-flex items-center gap-1 text-xs">
            {minRating > 0 ? minRating : 'Any'}{' '}
            <Star className={`w-3 h-3 ${minRating > 0 ? 'fill-[#FF8A3D] text-[#C93A1D]' : ''}`} />
          </span>
        </div>
        <div className="px-1">
          <input
            type="range"
            min="0"
            max="5"
            step="0.1"
            value={minRating}
            onChange={(e) => {
              setMinRating(parseFloat(e.target.value));
              onApply?.();
            }}
            className="w-full h-2 bg-white/70 rounded-lg appearance-none cursor-pointer accent-[#C93A1D]"
          />
          <div className="flex justify-between mt-2 text-[11px] text-text-muted font-semibold">
            <span>Any</span>
            <span>3.0</span>
            <span>4.0</span>
            <span>5.0</span>
          </div>
        </div>
      </div>

      {/* Dynamic Categories */}
      <div>
        <p className="font-bold text-accent-main mb-2.5 text-xs">Service Category</p>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className={`min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] border cursor-pointer ${
              category === '' && !isExpanded
                ? 'bg-accent-main text-white border-accent-main shadow-xs'
                : 'bg-white/60 border-white/85 text-text-primary hover:bg-white/85'
            }`}
          >
            <Grid className="w-4 h-4" />
            {category === '' ? 'All Categories' : 'Change Category'}
            <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>

          {isExpanded && (
            <div className="flex flex-wrap gap-2 pt-2 animate-fade-in max-h-[250px] overflow-y-auto custom-scrollbar pr-1">
              <FilterChip
                label="All Services"
                active={category === ''}
                onClick={() => {
                  setCategory('');
                  setIsExpanded(false);
                  onApply?.();
                }}
              />
              {categories &&
                categories.map((cat) => (
                  <FilterChip
                    key={cat._id}
                    label={cat.name}
                    active={category === cat.slug}
                    onClick={() => {
                      setCategory(cat.slug);
                      setIsExpanded(false);
                      onApply?.();
                    }}
                  />
                ))}
            </div>
          )}

          {category !== '' && !isExpanded && (
            <div className="mt-1">
              <span className="text-[11px] text-text-muted font-semibold block mb-1">Selected:</span>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/65 text-accent-main rounded-full border border-white/85 text-xs font-semibold">
                {categories && categories.find((c) => c.slug === category)?.name}
                <button
                  type="button"
                  aria-label="Clear selected category"
                  onClick={() => {
                    setCategory('');
                    onApply?.();
                  }}
                  className="p-0.5 rounded-full hover:bg-white/80 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CustomerSearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get('q') || '';
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [viewMode, setViewMode] = useState('grid');
  const [verifiedOnly, setVerified] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const [availableCategories, setAvailableCategories] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      if (res.success) {
        setAvailableCategories(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch categories');
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [searchParams, category, area, verifiedOnly, minRating]);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      let endpoint = `/search/workers?`;
      if (query) endpoint += `query=${encodeURIComponent(query)}&`;
      if (category) endpoint += `category=${encodeURIComponent(category)}&`;
      if (area) endpoint += `area=${encodeURIComponent(area)}&`;
      if (verifiedOnly) endpoint += `verified=true&`;
      if (minRating) endpoint += `rating=${minRating}&`;

      const res = await API.get(endpoint);
      if (res.success && res.data) {
        setWorkers(Array.isArray(res.data) ? res.data : res.data.workers || []);
      } else {
        setWorkers([]);
      }
    } catch {
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAreaChange = (val) => {
    setArea(val);
    const p = new URLSearchParams(searchParams);
    if (query) p.set('q', query);
    if (category) p.set('category', category);
    if (val) p.set('area', val);
    else p.delete('area');
    setSearchParams(p);
  };

  const handleResetFilters = () => {
    setCategory('');
    setVerified(false);
    setMinRating(0);
    setArea('');
    const p = new URLSearchParams();
    setSearchParams(p);
  };

  return (
    <DashboardLayout
      title="Find Workers"
      subtitle="Search and book verified professionals near you"
    >
      {/* Header Controls */}
      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-text-primary">
            Available Workers ({workers.length})
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFilterOpen(!filterOpen)}
            className="desktop:hidden inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-white/85 bg-white/60 text-xs font-semibold text-text-primary hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] shadow-xs cursor-pointer"
          >
            <Filter className="w-4 h-4 text-accent-main" />
            Filters
          </button>

          <div className="flex items-center bg-white/55 rounded-full border border-white/80 shadow-xs p-1 gap-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-accent-main text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
              }`}
              aria-label="grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-accent-main text-white shadow-xs'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
              }`}
              aria-label="list view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Filter Drawer */}
      {filterOpen && (
        <div className="desktop:hidden mb-6 animate-fade-in">
          <GlassCard goldBorder hover={false} className="p-6">
            <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/60">
              <h3 className="font-bold text-base text-text-primary flex items-center gap-2">
                <Filter className="w-5 h-5 text-accent-main" /> Filters
              </h3>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/65 border border-white/80 text-text-primary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel
              area={area}
              handleAreaChange={handleAreaChange}
              verifiedOnly={verifiedOnly}
              setVerified={setVerified}
              minRating={minRating}
              setMinRating={setMinRating}
              category={category}
              setCategory={setCategory}
              categories={availableCategories}
              onApply={() => setFilterOpen(false)}
            />
          </GlassCard>
        </div>
      )}

      {/* Main Grid with Sidebar Filter */}
      <div className="flex gap-7 items-start">
        <aside className="hidden desktop:block w-72 shrink-0 sticky top-24">
          <GlassCard goldBorder hover={false} className="p-6">
            <h3 className="font-bold text-base text-text-primary flex items-center gap-2 mb-6 pb-4 border-b border-white/60">
              <Filter className="w-5 h-5 text-accent-main" /> Filters
            </h3>
            <FilterPanel
              area={area}
              handleAreaChange={handleAreaChange}
              verifiedOnly={verifiedOnly}
              setVerified={setVerified}
              minRating={minRating}
              setMinRating={setMinRating}
              category={category}
              setCategory={setCategory}
              categories={availableCategories}
            />
          </GlassCard>
        </aside>

        <div className="flex-1 min-w-0">
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          )}

          {!loading && viewMode === 'grid' && workers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {workers.map((w) => (
                <WorkerCard
                  key={w._id}
                  worker={w}
                  onBook={(worker) => navigate(`/workers/${worker._id}?book=true`)}
                />
              ))}
            </div>
          )}

          {!loading && viewMode === 'list' && workers.length > 0 && (
            <div className="space-y-4">
              {workers.map((w) => (
                <GlassCard
                  key={w._id}
                  goldBorder
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0">
                    <div className="relative shrink-0">
                      <img
                        src={getImageUrl(w.avatar, DEFAULT_AVATAR(w.name || 'User'))}
                        alt={w.name || 'Worker'}
                        onError={(e) => handleImageError(e, DEFAULT_AVATAR(w.name || 'User'))}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/80 shadow-xs"
                      />
                      {w.isAvailable && (
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#147A4B] rounded-full border-2 border-white" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-base sm:text-lg text-text-primary truncate">
                        {w.name}
                      </h3>
                      <p className="text-xs font-semibold text-accent-main mt-0.5">{w.profession}</p>
                      <div className="flex items-center gap-2 text-xs font-semibold mt-2.5 flex-wrap">
                        <span className="text-accent-main inline-flex items-center gap-1 bg-white/60 px-2.5 py-1 rounded-full border border-white/80">
                          <Star className="w-3.5 h-3.5 fill-[#FF8A3D] text-[#C93A1D]" /> {w.rating}
                        </span>
                        <span className="text-text-secondary inline-flex items-center gap-1 bg-white/60 px-2.5 py-1 rounded-full border border-white/80">
                          <Briefcase className="w-3.5 h-3.5 text-text-muted" /> {w.experience} Yrs Exp
                        </span>
                        <span className="text-[#147A4B] inline-flex items-center gap-1 bg-emerald-600/12 px-2.5 py-1 rounded-full border border-emerald-600/25">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-white/60 w-full sm:w-auto">
                    <div className="text-left sm:text-right">
                      <div className="text-sm font-bold text-text-primary">Price varies by work</div>
                      <div className="text-xs font-medium text-accent-main">Contact for quote</div>
                    </div>
                    <PremiumButton
                      variant="gold"
                      size="md"
                      onClick={() => navigate(`/workers/${w._id}?book=true`)}
                    >
                      View Profile
                    </PremiumButton>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {!loading && workers.length === 0 && (
            <EmptyState
              icon={Sparkles}
              title="No workers found"
              description="Try changing your search or filters to find more workers."
              action={
                <PremiumButton variant="gold" size="lg" onClick={handleResetFilters}>
                  Reset Filters
                </PremiumButton>
              }
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CustomerSearch;
