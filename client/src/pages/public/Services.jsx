import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import {
  Zap, Droplets, Hammer, Paintbrush, Snowflake, Wrench,
  Car, GraduationCap, Sparkles, Camera, Flower2, Flame,
  Smartphone, Monitor, Bug, Shield, Search, ArrowRight,
  ShieldCheck, Clock, CheckCircle2, Star, MessageSquare,
} from 'lucide-react';
import API from '../../services/api';

const iconMap = {
  Zap, Droplets, Hammer, Paintbrush, Snowflake, Wrench,
  Car, GraduationCap, Sparkles, Camera, Flower2, Flame,
  Smartphone, Monitor, Bug, Shield,
};

const Services = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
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
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col relative overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-16 relative z-10">
        {/* Header Section */}
        <section className="py-8 sm:py-12">
          <div className="container-responsive text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-4 animate-fade-in">
              Our Services
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary mb-5 leading-tight tracking-tight">
              Find help for <br className="hidden sm:block" />
              <span className="text-accent-main">every task</span>
            </h1>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-8 px-2 font-medium">
              Explore our wide range of home and office services. From repairs to cleaning, Worklyn connects you with verified local workers.
            </p>

            {/* In-page Search */}
            <div className="max-w-xl mx-auto relative group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-accent-main transition-colors pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="What service do you need? (e.g. Plumber...)"
                className="w-full min-h-[50px] rounded-full py-3.5 pl-13 pr-6 text-sm font-medium shadow-xs"
              />
            </div>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="py-8">
          <div className="container-responsive">
            {loading ? (
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : filteredCategories.length > 0 ? (
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {filteredCategories.map((cat) => {
                  const Icon = iconMap[cat.icon] || Wrench;
                  return (
                    <Link key={cat._id} to={`/search?category=${cat.slug}`} className="group block h-full">
                      <GlassCard orangeBorder className="p-5 sm:p-6 h-full flex flex-col items-center text-center">
                        <div className="w-14 h-14 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center mb-4 group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs">
                          <Icon className="w-7 h-7" />
                        </div>
                        <h3 className="font-bold text-base text-text-primary mb-1.5 tracking-tight truncate w-full group-hover:text-accent-main transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-text-secondary mb-5 line-clamp-2 leading-relaxed font-medium">
                          {cat.description || 'Verified local professionals ready to help.'}
                        </p>
                        <span className="text-xs font-semibold text-accent-main bg-white/65 px-3.5 py-1.5 rounded-full border border-white/85 inline-flex items-center gap-1.5 mt-auto group-hover:bg-accent-main group-hover:text-white transition-colors">
                          {cat.workerCount || 0} Workers <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </GlassCard>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                icon={Sparkles}
                title="No categories found"
                description="Try searching for a different service."
                action={
                  <PremiumButton variant="outline" size="md" onClick={() => setSearchQuery('')}>
                    Clear Search
                  </PremiumButton>
                }
              />
            )}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-12 sm:py-16">
          <div className="container-responsive grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold text-text-primary mb-4 tracking-tight">
                Why book through <span className="text-accent-main">Worklyn?</span>
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed mb-8 font-medium">
                We make it easy to find good workers while keeping you safe and your data private.
              </p>

              <div className="space-y-4">
                {[
                  { icon: ShieldCheck, title: 'Safe & Verified', desc: 'Every worker on our app has their identity checked before they can join.' },
                  { icon: Clock, title: 'Fast Booking', desc: 'Find the right person for your job in under 30 seconds.' },
                  { icon: Star, title: 'Good Ratings', desc: 'We only keep workers who do a great job and have high ratings.' },
                  { icon: MessageSquare, title: 'Direct Chat', desc: 'Talk to your worker inside the app to coordinate and get updates.' },
                ].map((item, i) => (
                  <GlassCard key={i} className="p-5 flex gap-4 group">
                    <div className="w-11 h-11 rounded-2xl bg-white/65 border border-white/85 text-accent-main flex items-center justify-center shrink-0 group-hover:bg-accent-main group-hover:text-white transition-colors">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-base text-text-primary group-hover:text-accent-main transition-colors">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-text-secondary font-medium leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square max-w-md mx-auto wl-glass p-2 relative overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1581578731522-a2049a4571ff?w=800"
                  alt="Service professional"
                  className="w-full h-full object-cover rounded-[22px]"
                />
                <div className="absolute bottom-5 left-5 right-5 p-4 wl-glass-elevated !rounded-[20px]">
                  <p className="text-xs font-bold mb-1 flex items-center gap-2 text-accent-main">
                    <CheckCircle2 className="w-4 h-4" /> Thousands Happy
                  </p>
                  <p className="text-xs font-medium leading-relaxed text-text-primary">
                    Over 50,000 jobs successfully finished this year on Worklyn.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-8">
          <div className="container-responsive">
            <GlassCard goldBorder className="p-8 sm:p-14 text-center">
              <h2 className="text-2xl sm:text-4xl font-bold text-text-primary mb-3 tracking-tight">
                Ready to start?
              </h2>
              <p className="text-sm sm:text-base font-medium text-text-secondary mb-8 max-w-xl mx-auto">
                Join thousands of people who use Worklyn for all their home and office tasks.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-3.5">
                <PremiumButton variant="gold" size="lg" onClick={() => navigate('/register/customer')}>
                  Book a Worker
                </PremiumButton>
                <PremiumButton variant="outline" size="lg" onClick={() => navigate('/register/worker')}>
                  Join as Worker
                </PremiumButton>
              </div>
            </GlassCard>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Services;
