import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Filter, LayoutGrid, List, Map,
  Sparkles, ShieldCheck, X, ArrowRight, Star, Briefcase,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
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
    className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer capitalize ${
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
  availableAreas,
  verifiedOnly,
  setVerified,
  minRating,
  setMinRating,
  category,
  setCategory,
  onApply,
}) => (
  <div className="space-y-6 text-xs">
    {/* Area / Location */}
    <div>
      <div className="font-bold text-text-primary mb-3 flex items-center justify-between text-xs">
        <span className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-accent-main" /> Area
        </span>
        {area && (
          <button
            type="button"
            onClick={() => {
              handleAreaChange('');
              onApply?.();
            }}
            className="text-accent-main hover:underline font-semibold min-h-[36px] px-2 cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      <div className="relative mb-3">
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

      {availableAreas.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2">
          {availableAreas.slice(0, 6).map((a) => (
            <FilterChip
              key={a}
              label={a}
              active={area.toLowerCase() === a.toLowerCase()}
              onClick={() => {
                handleAreaChange(area.toLowerCase() === a.toLowerCase() ? '' : a);
                onApply?.();
              }}
            />
          ))}
        </div>
      )}
    </div>

    {/* Verified */}
    <div>
      <label className="flex items-center justify-between cursor-pointer gap-3 min-h-[48px] px-4 py-3 rounded-[18px] bg-white/55 border border-white/80 hover:bg-white/75 transition-colors">
        <span className="flex items-center gap-2 font-semibold text-text-primary text-xs">
          <ShieldCheck className="w-4 h-4 text-[#147A4B]" />
          Verified Only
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

    {/* Rating */}
    <div>
      <p className="font-bold text-text-primary mb-3 text-xs">Minimum Rating</p>
      <div className="flex flex-wrap gap-2">
        {[
          { val: 0, label: 'Any' },
          { val: 4, label: '4.0+' },
          { val: 4.5, label: '4.5+' },
          { val: 4.8, label: '4.8+' },
        ].map(({ val, label }) => (
          <FilterChip
            key={val}
            label={label}
            active={minRating === val}
            onClick={() => {
              setMinRating(val);
              onApply?.();
            }}
          />
        ))}
      </div>
    </div>

    {/* Category */}
    <div>
      <p className="font-bold text-text-primary mb-3 text-xs">Skill Category</p>
      <div className="flex flex-wrap gap-2">
        {['', 'electrician', 'plumber', 'carpenter', 'ac-technician', 'cleaner', 'mechanic'].map((c) => (
          <FilterChip
            key={c}
            label={c === '' ? 'All' : c.replace('-', ' ')}
            active={category === c}
            onClick={() => {
              setCategory(c);
              onApply?.();
            }}
          />
        ))}
      </div>
    </div>
  </div>
);

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [viewMode, setViewMode] = useState('grid');
  const [verifiedOnly, setVerified] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [workers, setWorkers] = useState([]);
  const [availableAreas, setAvailableAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const [suggestions, setSuggestions] = useState({ categories: [], workers: [] });
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (query.trim().length > 0) {
      const timer = setTimeout(async () => {
        try {
          const res = await API.get(`/search/suggestions?q=${encodeURIComponent(query)}`);
          if (res.success) {
            setSuggestions(res.data);
            setShowSuggestions(true);
          }
        } catch (err) {
          console.error('Suggestions error:', err);
        }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSuggestions({ categories: [], workers: [] });
      setShowSuggestions(false);
    }
  }, [query]);

  useEffect(() => {
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      const res = await API.get('/search/areas');
      if (res.success && Array.isArray(res.data)) {
        setAvailableAreas(res.data);
      }
    } catch {
      // Fallback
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
        setWorkers(Array.isArray(res.data) ? res.data : []);
      } else {
        setWorkers([]);
      }
    } catch {
      setWorkers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    const p = new URLSearchParams(searchParams);
    if (query) p.set('q', query);
    else p.delete('q');
    if (area) p.set('area', area);
    else p.delete('area');
    setSearchParams(p);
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

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col relative overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-24 sm:pt-32 pb-16 relative z-10">
        <div className="container-responsive">
          {/* Search Header Bar */}
          <div className="relative mb-8 z-30">
            <form
              onSubmit={(e) => {
                handleSearch(e);
                setShowSuggestions(false);
              }}
              className="wl-glass p-2 flex items-center gap-2 sm:gap-3"
            >
              <div className="pl-3 sm:pl-4 text-accent-main shrink-0">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => query.trim() && setShowSuggestions(true)}
                placeholder="What service or worker are you looking for?"
                className="flex-1 min-w-0 !bg-transparent !border-none !shadow-none text-sm font-medium text-text-primary placeholder:text-text-muted focus:outline-none py-2.5 px-1"
                autoComplete="off"
              />
              <PremiumButton type="submit" variant="gold" size="md" className="shrink-0">
                Search
              </PremiumButton>
            </form>

            {/* Suggestions */}
            {showSuggestions && (suggestions.categories.length > 0 || suggestions.workers.length > 0) && (
              <div className="absolute top-full left-0 right-0 mt-2.5 wl-glass-elevated overflow-hidden z-30 max-h-[420px] overflow-y-auto custom-scrollbar animate-slide-up-fade">
                {suggestions.categories.length > 0 && (
                  <div className="p-3 border-b border-white/60">
                    <p className="text-xs font-bold text-accent-main px-3 mb-2">Categories</p>
                    {suggestions.categories.map((cat) => (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => {
                          setCategory(cat.slug);
                          const p = new URLSearchParams(searchParams);
                          p.set('category', cat.slug);
                          setSearchParams(p);
                          setShowSuggestions(false);
                          setQuery('');
                        }}
                        className="w-full min-h-[44px] text-left px-3 py-2 rounded-2xl hover:bg-white/65 flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <div className="w-9 h-9 rounded-xl bg-white/65 flex items-center justify-center border border-white/80">
                          <Sparkles className="w-4 h-4 text-accent-main" />
                        </div>
                        <p className="text-sm font-semibold text-text-primary">{cat.name}</p>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.workers.length > 0 && (
                  <div className="p-3">
                    <p className="text-xs font-bold text-accent-main px-3 mb-2">Workers</p>
                    {suggestions.workers.map((worker) => (
                      <button
                        key={worker._id}
                        type="button"
                        onClick={() => {
                          navigate(`/workers/${worker._id}`);
                          setShowSuggestions(false);
                          setQuery('');
                        }}
                        className="w-full min-h-[48px] text-left px-3 py-2 rounded-2xl hover:bg-white/65 flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <img
                          src={getImageUrl(worker.avatar, DEFAULT_AVATAR(worker.name))}
                          alt={worker.name}
                          onError={(e) => handleImageError(e, DEFAULT_AVATAR(worker.name))}
                          className="w-10 h-10 rounded-full object-cover border border-white"
                        />
                        <div>
                          <p className="text-sm font-semibold text-text-primary">{worker.name}</p>
                          <p className="text-xs text-text-muted font-medium">{worker.profession}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    handleSearch();
                    setShowSuggestions(false);
                  }}
                  className="w-full min-h-[48px] p-3.5 bg-white/45 text-center text-xs font-bold text-accent-main hover:bg-white/75 transition-colors border-t border-white/60 flex items-center justify-center gap-2 cursor-pointer"
                >
                  See All Results <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Title Row */}
          <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
                Find Workers
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-accent-main mt-1">
                {workers.length} verified workers found near you
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFilterOpen(!filterOpen)}
                className="desktop:hidden inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-white/85 bg-white/60 text-xs font-semibold text-text-primary hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] shadow-xs cursor-pointer"
              >
                <Filter className="w-4 h-4 text-accent-main" />
                Filters
              </button>

              <div className="flex items-center bg-white/55 rounded-full border border-white/80 shadow-xs p-1 gap-1">
                {[
                  { mode: 'grid', icon: LayoutGrid },
                  { mode: 'list', icon: List },
                  { mode: 'map', icon: Map },
                ].map(({ mode, icon: Icon }) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer ${
                      viewMode === mode
                        ? 'bg-accent-main text-white shadow-xs'
                        : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
                    }`}
                    aria-label={`${mode} view`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile / Tablet Filter Drawer */}
          {filterOpen && (
            <div className="desktop:hidden mb-8 animate-fade-in">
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
                  availableAreas={availableAreas}
                  verifiedOnly={verifiedOnly}
                  setVerified={setVerified}
                  minRating={minRating}
                  setMinRating={setMinRating}
                  category={category}
                  setCategory={setCategory}
                  onApply={() => setFilterOpen(false)}
                />
              </GlassCard>
            </div>
          )}

          {/* Layout Grid */}
          <div className="flex gap-8 items-start">
            <aside className="hidden desktop:block w-72 xl:w-80 shrink-0 sticky top-28">
              <GlassCard goldBorder hover={false} className="p-6">
                <h3 className="font-bold text-base text-text-primary flex items-center gap-2 mb-6 pb-4 border-b border-white/60">
                  <Filter className="w-5 h-5 text-accent-main" /> Filters
                </h3>
                <FilterPanel
                  area={area}
                  handleAreaChange={handleAreaChange}
                  availableAreas={availableAreas}
                  verifiedOnly={verifiedOnly}
                  setVerified={setVerified}
                  minRating={minRating}
                  setMinRating={setMinRating}
                  category={category}
                  setCategory={setCategory}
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

              {/* Map View */}
              {!loading && viewMode === 'map' && (
                <GlassCard hover={false} className="h-[420px] sm:h-[520px] flex flex-col items-center justify-center text-center p-8 mb-8">
                  <div className="w-16 h-16 bg-white/65 rounded-2xl flex items-center justify-center mb-5 shadow-xs border border-white/85">
                    <MapPin className="w-8 h-8 text-accent-main" />
                  </div>
                  <h3 className="font-bold text-2xl text-text-primary tracking-tight mb-2">
                    Worker Map
                  </h3>
                  <p className="text-sm text-text-secondary mb-6 max-w-xs mx-auto leading-relaxed font-medium">
                    See where verified workers are located in your neighborhood.
                  </p>
                  <PremiumButton variant="ai" size="lg" onClick={() => setViewMode('grid')}>
                    Show Workers in Grid
                  </PremiumButton>
                </GlassCard>
              )}

              {/* Grid View */}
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

              {/* List View */}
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
                            src={getImageUrl(w.avatar, DEFAULT_AVATAR(w.name))}
                            alt={w.name}
                            onError={(e) => handleImageError(e, DEFAULT_AVATAR(w.name))}
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-white/80 shadow-xs"
                            loading="lazy"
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
                          <div className="text-sm font-bold text-text-primary">
                            Price varies by work
                          </div>
                          <div className="text-xs font-medium text-accent-main">
                            Contact for quote
                          </div>
                        </div>
                        <PremiumButton
                          variant="gold"
                          size="md"
                          onClick={() => navigate(`/workers/${w._id}`)}
                        >
                          View Profile
                        </PremiumButton>
                      </div>
                    </GlassCard>
                  ))}
                </div>
              )}

              {/* Empty State */}
              {!loading && workers.length === 0 && viewMode !== 'map' && (
                <EmptyState
                  icon={Sparkles}
                  title="No workers found"
                  description="We could not find any workers matching your search. Try changing your filters."
                  action={
                    <PremiumButton
                      variant="gold"
                      size="lg"
                      onClick={() => {
                        setCategory('');
                        setVerified(false);
                        setMinRating(0);
                        setQuery('');
                        setArea('');
                        setSearchParams(new URLSearchParams());
                      }}
                    >
                      Reset Filters
                    </PremiumButton>
                  }
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SearchPage;
