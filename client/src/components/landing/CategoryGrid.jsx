import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Droplets, Hammer, Paintbrush, Snowflake, Wrench,
  Car, GraduationCap, Sparkles, Camera, Flower2, Flame,
  Smartphone, Monitor, Bug, Shield,
} from 'lucide-react';
import GlassCard from '../common/GlassCard';
import { SkeletonCard } from '../common/Skeleton';
import API from '../../services/api';

const iconMap = {
  Zap, Droplets, Hammer, Paintbrush, Snowflake, Wrench,
  Car, GraduationCap, Sparkles, Camera, Flower2, Flame,
  Smartphone, Monitor, Bug, Shield,
};

const CategoryGrid = () => {
  const [settings, setSettings] = useState({
    categorySectionTitle: 'Popular Services',
    categorySectionSubtitle: 'Find top-rated local experts by their skill',
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [settingsRes, catsRes] = await Promise.all([
        API.get('/site/settings'),
        API.get('/categories'),
      ]);
      if (settingsRes.success && settingsRes.data) setSettings((prev) => ({ ...prev, ...settingsRes.data }));
      if (catsRes.success && catsRes.data) setCategories(catsRes.data.slice(0, 12));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 sm:py-16">
      <div className="container-responsive">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/55 border border-white/80 text-xs font-semibold text-accent-main mb-3">
            Categories
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
            {settings.categorySectionTitle}
          </h2>
          <p className="text-sm text-text-secondary mt-2 font-medium">
            {settings.categorySectionSubtitle}
          </p>
        </div>

        {loading && categories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => {
              const Icon = iconMap[cat.icon] || Wrench;
              return (
                <Link key={cat._id} to={`/search?category=${cat.slug || cat._id}`} className="group block h-full">
                  <GlassCard className="h-full p-5 sm:p-6 flex flex-col items-center text-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-4 group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs">
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                    </div>
                    <h3 className="font-bold text-sm sm:text-base text-text-primary mb-1 group-hover:text-accent-main transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed font-medium line-clamp-2">
                      {cat.description || 'Verified local workers ready to help.'}
                    </p>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryGrid;
