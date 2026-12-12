import React, { useState } from 'react';
import { Check, Mail, MessageCircle, Phone, Send, User } from 'lucide-react';
import { OWNER_DETAILS } from '../types/prompt';

interface PricingTier {
  id: string;
  name: string;
  price: string;
  billing: string;
  placement: string;
  details: string[];
  featured?: boolean;
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'Small Banner - Rs. 1000/month',
    name: 'Small Banner',
    price: 'Rs. 1000',
    billing: '/month',
    placement: 'Sidebar or Between-Posts Slot',
    details: [
      '300 × 250 responsive display unit',
      'Direct clickable link to your website or Facebook Page',
      'Visible across prompt category pages',
    ],
  },
  {
    id: 'Big Banner - Rs. 2500/month',
    name: 'Big Banner',
    price: 'Rs. 2500',
    billing: '/month',
    placement: 'Header & Footer High-Visibility Slot',
    featured: true,
    details: [
      '728 × 90 desktop & mobile leaderboard banner',
      'Top-of-page visibility on Home and Galleries',
      'Priority placement with custom tracking link',
    ],
  },
  {
    id: 'Sponsored Post - Rs. 1500',
    name: 'Sponsored Post',
    price: 'Rs. 1500',
    billing: 'one-time',
    placement: 'Featured Feed Highlight',
    details: [
      'Dedicated promotional post featuring your product or page',
      'Custom headline, description, image & direct CTA button',
      'Pinned in the latest feed for maximum click-through',
    ],
  },
];

export const AdvertisePage: React.FC = () => {
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState<string>('Big Banner - Rs. 2500/month');
  const [targetUrl, setTargetUrl] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !businessName.trim() || !phone.trim() || !budget.trim()) {
      setError('Please enter your Name, Business Name, Phone number, and Budget.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const whatsappAdText = encodeURIComponent(
    `Hello ${OWNER_DETAILS.name}, I want to advertise on AI Super Master Prompt Free.\nName: ${name}\nBusiness Name: ${businessName}\nPhone: ${phone}\nBudget / Package: ${budget}\nLink: ${targetUrl || 'N/A'}\nDetails: ${message || 'Please send payment details.'}`,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
          Paid Advertising Only
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Advertise On This Website
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
          Do you want to promote your business, product or Facebook Page on our website? Contact us
          to place your Ad / Banner / Sponsored Post. Paid Advertising Only.
        </p>
      </div>

      {/* Pricing Table */}
      <section aria-labelledby="pricing-heading" className="mt-10">
        <h2 id="pricing-heading" className="text-xl font-bold text-white">
          Advertising Pricing Table
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => {
            const isSelected = budget === tier.id;
            return (
              <div
                key={tier.id}
                className={`flex flex-col justify-between rounded-xl border p-6 transition-colors ${
                  isSelected
                    ? 'border-violet-500 bg-[#13111C]'
                    : tier.featured
                    ? 'border-violet-700/60 bg-[#101016]'
                    : 'border-zinc-800 bg-[#0E0E13]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                    {tier.featured && (
                      <span className="rounded-md bg-violet-600/20 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
                        Best Value
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">{tier.placement}</p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-sm text-zinc-400">{tier.billing}</span>
                  </div>

                  <ul className="mt-6 space-y-2.5 text-sm text-zinc-300">
                    {tier.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBudget(tier.id);
                    document.getElementById('ad-inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`mt-6 min-h-[44px] w-full cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                    isSelected
                      ? 'bg-violet-600 text-white hover:bg-violet-500'
                      : 'border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-violet-500 hover:text-white'
                  }`}
                >
                  {isSelected ? 'Selected Plan' : `Choose ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Form + Owner Details Split */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Ad Inquiry Form: Name, Business Name, Phone, Budget */}
        <section
          id="ad-inquiry-form"
          className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 sm:p-8 lg:col-span-7"
        >
          <h2 className="text-xl font-bold text-white">Advertising Contact Form</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Enter your Name, Business Name, Phone, and Budget below to book your ad space.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-6">
              <h3 className="text-base font-semibold text-emerald-300">
                Advertising Request Ready
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                Thank you, <strong>{name}</strong> ({businessName}). Your request for{' '}
                <strong>{budget}</strong> is ready to send directly to {OWNER_DETAILS.name} on
                WhatsApp or email for immediate activation.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={`${OWNER_DETAILS.whatsappUrl}?text=${whatsappAdText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send on WhatsApp ({OWNER_DETAILS.phone})</span>
                </a>
                <a
                  href={`mailto:${OWNER_DETAILS.email}?subject=${encodeURIComponent(
                    `Ad Inquiry from ${businessName} (${budget})`,
                  )}&body=${whatsappAdText}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
                >
                  <Mail className="h-4 w-4" />
                  <span>Send via Email</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setBusinessName('');
                    setPhone('');
                    setTargetUrl('');
                    setMessage('');
                  }}
                  className="min-h-[44px] cursor-pointer px-3 text-sm font-medium text-zinc-400 hover:text-white"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-lg border border-red-700/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ad-name" className="block text-xs font-semibold text-zinc-300">
                    Name *
                  </label>
                  <input
                    id="ad-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ad-business" className="block text-xs font-semibold text-zinc-300">
                    Business Name *
                  </label>
                  <input
                    id="ad-business"
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Lanka Tech Store / Page Name"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ad-phone" className="block text-xs font-semibold text-zinc-300">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="ad-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 077xxxxxxx"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ad-budget" className="block text-xs font-semibold text-zinc-300">
                    Budget / Ad Package *
                  </label>
                  <select
                    id="ad-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white focus:border-violet-500 focus:outline-none"
                  >
                    {PRICING_TIERS.map((tier) => (
                      <option key={tier.id} value={tier.id}>
                        {tier.id}
                      </option>
                    ))}
                    <option value="Custom Campaign (Rs. 5000+)">
                      Custom Campaign (Rs. 5000+)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ad-url" className="block text-xs font-semibold text-zinc-300">
                  Website or Facebook Page Link (Optional)
                </label>
                <input
                  id="ad-url"
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://facebook.com/yourpage"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="ad-message" className="block text-xs font-semibold text-zinc-300">
                  Ad Details (Optional)
                </label>
                <textarea
                  id="ad-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your banner, product, or sponsored post details..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                <Send className="h-4 w-4" />
                <span>Submit Ad Request</span>
              </button>
            </form>
          )}
        </section>

        {/* Owner Details Card */}
        <aside className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-xl font-bold text-white">Owner Contact Details</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Reach the website owner directly for banner availability, bank transfer details, and
            custom sponsorships.
          </p>

          <dl className="mt-6 space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
              <div>
                <dt className="text-xs font-medium text-zinc-500">Name</dt>
                <dd className="mt-0.5 font-semibold text-white">{OWNER_DETAILS.name}</dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
              <div>
                <dt className="text-xs font-medium text-zinc-500">Phone / WhatsApp</dt>
                <dd className="mt-0.5 font-semibold text-white tabular-nums">
                  <a
                    href={OWNER_DETAILS.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-violet-300"
                  >
                    {OWNER_DETAILS.phone}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
              <div>
                <dt className="text-xs font-medium text-zinc-500">Email</dt>
                <dd className="mt-0.5 break-all font-semibold text-white">
                  <a href={`mailto:${OWNER_DETAILS.email}`} className="hover:text-violet-300">
                    {OWNER_DETAILS.email}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
              <div>
                <dt className="text-xs font-medium text-zinc-500">Facebook</dt>
                <dd className="mt-0.5 font-semibold text-white">
                  <a
                    href={OWNER_DETAILS.facebookSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-violet-300"
                  >
                    {OWNER_DETAILS.facebookName}
                  </a>
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-8 border-t border-zinc-800 pt-5">
            <a
              href={OWNER_DETAILS.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-violet-500/60 bg-violet-600/15 px-4 py-2.5 text-sm font-semibold text-violet-200 transition-colors hover:bg-violet-600 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp ({OWNER_DETAILS.phone})</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
