import React from 'react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import GlassCard from '../../components/common/GlassCard';
import ScrollReveal from '../../components/common/ScrollReveal';
import { ShieldCheck, Zap, Heart, Users, Globe, Award, Target, Activity } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col relative overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-16 relative z-10">
        {/* Hero Section */}
        <section className="py-10 sm:py-14">
          <div className="container-responsive text-center">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-4 animate-fade-in">
              Our Story
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary mb-5 tracking-tight">
              We connect <br className="hidden sm:block" /> workers with{' '}
              <span className="text-accent-main">customers</span>
            </h1>
            <p className="text-sm sm:text-base text-text-secondary max-w-2xl mx-auto leading-relaxed font-medium">
              Worklyn is an easy-to-use website built to help people find trusted, verified, and high-quality local workers for any home or office task.
            </p>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="py-8">
          <div className="container-responsive grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <GlassCard goldBorder className="p-7 sm:p-9">
              <h2 className="font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-3 mb-4 tracking-tight">
                <Target className="w-6 h-6 text-accent-main" /> Our Vision
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-medium italic">
                &ldquo;To be the most trusted place for local services, where everyone can find professional help quickly and safely.&rdquo;
              </p>
            </GlassCard>
            <GlassCard goldBorder className="p-7 sm:p-9">
              <h2 className="font-bold text-xl sm:text-2xl text-text-primary flex items-center gap-3 mb-4 tracking-tight">
                <Activity className="w-6 h-6 text-accent-main" /> Our Mission
              </h2>
              <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-medium italic">
                &ldquo;To give local workers better digital tools and provide customers with a simple and reliable way to book services.&rdquo;
              </p>
            </GlassCard>
          </div>
        </section>

        {/* Key Values */}
        <section className="py-12 sm:py-16">
          <div className="container-responsive">
            <ScrollReveal>
              <div className="text-center mb-10 sm:mb-12">
                <h2 className="text-2xl sm:text-4xl font-bold text-text-primary mb-3 tracking-tight">
                  Our Core Values
                </h2>
                <div className="w-16 h-1 bg-accent-main mx-auto rounded-full" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { icon: ShieldCheck, title: 'Safety First', desc: 'Every worker is checked to make sure they are who they say they are.' },
                  { icon: Zap, title: 'Fast Matching', desc: 'Find the right person for your job in just a few seconds.' },
                  { icon: Heart, title: 'Local Support', desc: 'We help local businesses and skilled workers in your neighborhood grow.' },
                  { icon: Award, title: 'High Quality', desc: 'We only keep the best workers on our platform to ensure great service.' },
                  { icon: Users, title: 'Real Help', desc: 'Our team is here to help you if anything goes wrong during a job.' },
                  { icon: Globe, title: 'Easy Access', desc: 'Book and manage your services from anywhere using your phone.' },
                ].map((item, i) => (
                  <GlassCard key={i} className="flex flex-col items-center text-center space-y-3 group">
                    <div className="w-14 h-14 rounded-2xl bg-white/65 text-accent-main flex items-center justify-center group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs border border-white/85">
                      <item.icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-lg text-text-primary tracking-tight">{item.title}</h3>
                    <p className="text-sm text-text-secondary leading-relaxed font-medium">{item.desc}</p>
                  </GlassCard>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
