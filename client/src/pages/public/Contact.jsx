import React, { useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import GlassCard from '../../components/common/GlassCard';
import PremiumButton from '../../components/common/PremiumButton';
import { Mail, Phone, MessageSquare, Send, Clock, Globe } from 'lucide-react';

const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      alert('Message sent! Our support team will get back to you soon.');
      setFormData({ name: '', email: '', subject: '', message: '' });
    }, 1500);
  };

  return (
    <div className="min-h-screen min-h-dvh bg-transparent flex flex-col relative overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-28 sm:pt-36 pb-16 relative z-10">
        <div className="container-responsive">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/60 border border-white/85 text-xs font-semibold text-accent-main mb-4">
              Support
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-text-primary mb-4 tracking-tight">
              Contact <span className="text-accent-main">Worklyn</span>
            </h1>
            <p className="text-sm sm:text-base text-text-secondary leading-relaxed font-medium">
              Need help? Our team is available 24/7 to answer your questions.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
            {/* Contact Cards */}
            <div className="space-y-4">
              {[
                { icon: Phone, label: 'Call Us', val: '1800-000-0000' },
                { icon: Mail, label: 'Email Us', val: 'support@worklynai.com' },
                { icon: Clock, label: 'Response Time', val: 'Fast (under 15 mins)' },
                { icon: Globe, label: 'Headquarters', val: 'Tiruchendur, India' },
              ].map((item, i) => (
                <GlassCard key={i} className="p-5 flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-white/65 flex items-center justify-center shrink-0 border border-white/85 text-accent-main group-hover:bg-accent-main group-hover:text-white transition-colors shadow-xs">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-text-muted">{item.label}</p>
                    <p className="text-sm font-bold text-text-primary truncate">{item.val}</p>
                  </div>
                </GlassCard>
              ))}
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <GlassCard orangeBorder className="p-6 sm:p-8">
                <h2 className="text-xl font-bold text-text-primary mb-6 flex items-center gap-3 tracking-tight">
                  <MessageSquare className="w-6 h-6 text-accent-main" /> Send a Message
                </h2>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary block">Your Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary block">Your Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary block">Subject</label>
                    <input
                      type="text"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary block">Message</label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 text-sm font-medium resize-none"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 pt-2">
                    <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={sending} icon={Send}>
                      Send Message
                    </PremiumButton>
                  </div>
                </form>
              </GlassCard>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
