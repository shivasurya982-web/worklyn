import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import GlassCard from '../common/GlassCard';
import ScrollReveal from '../common/ScrollReveal';

const faqs = [
  {
    q: 'How does Worklyn match me with nearby workers?',
    a: 'Worklyn uses a smart score-based system taking into account your GPS location, worker distance, skills, rating, completed jobs, and real-time availability to provide instant recommendations.',
  },
  {
    q: 'Are workers on Worklyn background-verified?',
    a: 'Yes! Every worker submits identity proof (Aadhaar/PAN/Govt ID), address proof, and skill certificates during registration. Admin approval is mandatory before any worker can accept bookings.',
  },
  {
    q: 'How do payments work for booked services?',
    a: 'Payment is settled directly between you and the worker after service completion. Pricing varies depending on the specific job requirements. You can chat directly with professionals to get a suitable quote for your work.',
  },
  {
    q: 'Can I cancel or reschedule a service booking?',
    a: 'Yes, you can manage or cancel your bookings anytime directly from your Customer Dashboard. Cancellation details and timelines are recorded transparently.',
  },
  {
    q: 'How do I register as a worker on Worklyn?',
    a: 'Click "Register" or go to Worker Registration, complete the form with your profession, experience, portfolio, and identity documents. Once admin verifies your application, your profile becomes active.',
  },
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="py-12 sm:py-16">
      <div className="container-responsive max-w-4xl">
        <ScrollReveal>
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white/55 border border-white/80 text-xs font-semibold text-accent-main mb-3">
              Help Center
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-text-primary tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <GlassCard
                  key={faq.q}
                  hover={false}
                  className="p-0"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="w-full min-h-[56px] p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <h3 className="font-bold text-sm sm:text-base text-text-primary">
                      {faq.q}
                    </h3>
                    <span className="min-w-[36px] min-h-[36px] rounded-full bg-white/60 border border-white/80 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 text-accent-main transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-white/55 animate-fade-in">
                      <p className="text-sm text-text-secondary leading-relaxed font-medium">
                        {faq.a}
                      </p>
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default FAQSection;
