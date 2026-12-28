import React, { useState, useEffect } from 'react';
import { Users, ShieldCheck, Zap, LayoutGrid } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import ScrollReveal from '../common/ScrollReveal';
import { SkeletonBlock } from '../common/Skeleton';
import API from '../../services/api';

const StatsSection = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalWorkers: 0,
    totalCategories: 0,
    averageRating: 4.8,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await API.get('/search/stats');
      if (res.success) setStats(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const statItems = [
    { label: 'Verified Experts', value: `${stats.totalWorkers}+`, icon: ShieldCheck },
    { label: 'Happy Customers', value: `${stats.totalCustomers}+`, icon: Users },
    { label: 'Service Types', value: `${stats.totalCategories}+`, icon: LayoutGrid },
    { label: 'Platform Rating', value: `${stats.averageRating} / 5`, icon: Zap },
  ];

  return (
    <section className="py-10 sm:py-14">
      <div className="container-responsive">
        <ScrollReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {statItems.map((item, i) => (
              <GlassCard
                key={i}
                className="h-full text-center flex flex-col items-center justify-center p-5 sm:p-6 group"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/65 text-accent-main border border-white/85 flex items-center justify-center mb-4 shadow-xs group-hover:bg-accent-main group-hover:text-white transition-colors">
                  <item.icon className="w-6 h-6" />
                </div>

                <div className="space-y-1 w-full flex flex-col items-center">
                  {loading && stats.totalCustomers === 0 ? (
                    <SkeletonBlock className="h-8 w-20 mx-auto" />
                  ) : (
                    <div className="text-2xl sm:text-3xl font-extrabold text-text-primary tracking-tight">
                      {item.value}
                    </div>
                  )}
                  <div className="text-xs font-semibold text-text-secondary">
                    {item.label}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default StatsSection;
