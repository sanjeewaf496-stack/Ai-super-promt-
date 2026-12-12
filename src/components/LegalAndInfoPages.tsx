import React, { useState } from 'react';
import { Mail, MessageCircle, Phone, Send, User } from 'lucide-react';
import { OWNER_DETAILS, PageTab } from '../types/prompt';

interface PageProps {
  onNavigate?: (tab: PageTab) => void;
}

export const AboutUsPage: React.FC<PageProps> = ({ onNavigate }) => (
  <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">About Us</p>
    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
      About AI Super Master Prompt Free
    </h1>
    <div className="mt-6 space-y-5 text-base leading-relaxed text-zinc-300">
      <p>
        <strong>AI Super Master Prompt Free</strong> is an independent, free-to-access prompt
        engineering library founded and maintained by <strong>{OWNER_DETAILS.name}</strong>. Our
        mission is to help creators, students, marketers, developers, and business owners get
        consistent, studio-grade results from modern AI tools without paying for overpriced prompt
        bundles.
      </p>
      <p>
        Every prompt published on this platform is tested for clarity, structure, and practical
        usefulness across major text, image, and video models—including ChatGPT, Gemini, Claude,
        Midjourney, Flux, Runway, Sora, and Veo.
      </p>

      <h2 className="pt-4 text-xl font-bold text-white">What We Publish</h2>
      <ul className="list-disc space-y-2 pl-5 text-zinc-300">
        <li>
          <strong>Text & Workflow Prompts:</strong> Structured frameworks for SEO writing, business
          strategy, YouTube retention scripting, Facebook page marketing, and active-recall study.
        </li>
        <li>
          <strong>Photo Prompts:</strong> Photographic lighting, lens, composition, and texture
          directions paired with clean visual examples.
        </li>
        <li>
          <strong>Video Prompts:</strong> Camera movement, framing, frame rate, and atmospheric cues
          tailored for AI cinema generators.
        </li>
      </ul>

      <h2 className="pt-4 text-xl font-bold text-white">Editorial & Copyright Standards</h2>
      <p>
        We publish original prompt templates and original AI visual examples. We do not host
        copyrighted third-party prompt packs, pirated software, or misleading claims. If you have
        questions, partnership inquiries, or advertising requests, please reach out anytime.
      </p>

      {onNavigate && (
        <div className="flex flex-wrap gap-3 pt-4">
          <button
            type="button"
            onClick={() => onNavigate('prompts')}
            className="min-h-[44px] cursor-pointer rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Browse All Prompts
          </button>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="min-h-[44px] cursor-pointer rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
          >
            Contact Owner
          </button>
        </div>
      )}
    </div>
  </article>
);

export const ContactUsPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please fill in your name, email address, and message.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
          Get In Touch
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-zinc-300">
          Have a prompt suggestion, technical question, or paid advertising inquiry? Reach{' '}
          {OWNER_DETAILS.name} directly using the details below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Owner Details */}
        <aside className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 sm:p-8 lg:col-span-5">
          <h2 className="text-xl font-bold text-white">Owner Details</h2>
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
        </aside>

        {/* Contact Form */}
        <section className="rounded-xl border border-zinc-800 bg-[#0E0E14] p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-xl font-bold text-white">Send a Message</h2>

          {sent ? (
            <div className="mt-6 rounded-xl border border-emerald-700/50 bg-emerald-950/30 p-6">
              <h3 className="text-base font-semibold text-emerald-300">Message Ready to Send</h3>
              <p className="mt-2 text-sm text-zinc-300">
                Thank you, {name}. Click below to deliver your message directly to{' '}
                {OWNER_DETAILS.email} or via WhatsApp.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={`mailto:${OWNER_DETAILS.email}?subject=${encodeURIComponent(
                    subject || `Message from ${name}`,
                  )}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
                >
                  <Mail className="h-4 w-4" />
                  <span>Open Email Client</span>
                </a>
                <a
                  href={`${OWNER_DETAILS.whatsappUrl}?text=${encodeURIComponent(
                    `Hello ${OWNER_DETAILS.name}, I am ${name} (${email}). ${message}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:border-zinc-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Send on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setSubject('');
                    setMessage('');
                  }}
                  className="min-h-[44px] cursor-pointer px-3 text-sm text-zinc-400 hover:text-white"
                >
                  Reset Form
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
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-zinc-300">
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-zinc-300">
                    Your Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-semibold text-zinc-300">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Prompt request, feedback, or support"
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-zinc-300">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message..."
                  className="mt-1.5 w-full rounded-lg border border-zinc-800 bg-[#08080C] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                <Send className="h-4 w-4" />
                <span>Send Message</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
      Legal & Compliance
    </p>
    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
      Privacy Policy
    </h1>
    <p className="mt-2 text-xs text-zinc-500">Effective Date: January 1, 2026</p>

    <div className="mt-6 space-y-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
      <p>
        At <strong>AI Super Master Prompt Free</strong>, accessible from our website, one of our
        main priorities is the privacy of our visitors. This Privacy Policy document contains types
        of information that is collected and recorded by AI Super Master Prompt Free and how we use
        it.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">1. Consent</h2>
      <p>
        By using our website, you hereby consent to our Privacy Policy and agree to its terms.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">2. Information We Collect</h2>
      <p>
        We do not require account registration to browse or copy prompts. If you contact us
        directly via our contact or advertising inquiry forms, we may receive additional
        information about you such as your name, email address, phone/WhatsApp number, website or
        Facebook Page link, and the contents of the message you send us. Local preferences (such as
        your liked prompts, cookie consent choice, and admin-created prompts) are stored locally in
        your browser via LocalStorage.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">3. Log Files</h2>
      <p>
        AI Super Master Prompt Free follows a standard procedure of using log files. These files
        log visitors when they visit websites. The information collected by log files includes
        internet protocol (IP) addresses, browser type, Internet Service Provider (ISP), date and
        time stamp, referring/exit pages, and possibly the number of clicks. These are not linked
        to any information that is personally identifiable. The purpose of the information is for
        analyzing trends, administering the site, tracking users&apos; movement on the website, and
        gathering demographic information.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">
        4. Cookies and Google DoubleClick DART Cookie
      </h2>
      <p>
        Like any other website, AI Super Master Prompt Free uses cookies to store information
        including visitors&apos; preferences and the pages on the website that the visitor accessed
        or visited. Google is one of the third-party vendors on our site. It also uses cookies,
        known as DART cookies, to serve ads to our site visitors based upon their visit to our
        website and other sites on the internet. However, visitors may choose to decline the use of
        DART cookies by visiting the Google ad and content network Privacy Policy at{' '}
        <a
          href="https://policies.google.com/technologies/ads"
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 underline hover:text-violet-300"
        >
          https://policies.google.com/technologies/ads
        </a>
        .
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">5. Advertising Partners Privacy Policies</h2>
      <p>
        Third-party ad servers or ad networks such as Google AdSense use technologies like cookies,
        JavaScript, or Web Beacons that are used in their respective advertisements and links that
        appear on AI Super Master Prompt Free, which are sent directly to users&apos; browsers. They
        automatically receive your IP address when this occurs. These technologies are used to
        measure the effectiveness of their advertising campaigns and/or to personalize the
        advertising content that you see on websites that you visit.
      </p>
      <p>
        Note that AI Super Master Prompt Free has no access to or control over these cookies that
        are used by third-party advertisers. You may opt out of personalized advertising by visiting{' '}
        <a
          href="https://adssettings.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 underline hover:text-violet-300"
        >
          Google Ads Settings
        </a>{' '}
        or{' '}
        <a
          href="https://www.aboutads.info/choices/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-violet-400 underline hover:text-violet-300"
        >
          www.aboutads.info
        </a>
        .
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">6. CCPA & GDPR Data Protection Rights</h2>
      <p>
        Every user is entitled to the right to access, rectify, erase, restrict processing, object
        to processing, and request data portability regarding personal data, as well as the right
        to request that a business not sell personal data. If you would like to exercise any of
        these rights, please contact us at{' '}
        <a href={`mailto:${OWNER_DETAILS.email}`} className="text-violet-400 underline">
          {OWNER_DETAILS.email}
        </a>
        .
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">7. Children&apos;s Information</h2>
      <p>
        AI Super Master Prompt Free does not knowingly collect any Personal Identifiable Information
        from children under the age of 13. If you think that your child provided this kind of
        information on our website, please contact us immediately and we will do our best efforts
        to promptly remove such information.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">8. Contact Information</h2>
      <p>
        If you have additional questions or require more information about our Privacy Policy, do
        not hesitate to contact {OWNER_DETAILS.name} at{' '}
        <a href={`mailto:${OWNER_DETAILS.email}`} className="text-violet-400 underline">
          {OWNER_DETAILS.email}
        </a>{' '}
        or phone/WhatsApp {OWNER_DETAILS.phone}.
      </p>
    </div>
  </article>
);

export const TermsConditionsPage: React.FC = () => (
  <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
      Legal & Compliance
    </p>
    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
      Terms & Conditions
    </h1>
    <p className="mt-2 text-xs text-zinc-500">Last Updated: January 1, 2026</p>

    <div className="mt-6 space-y-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
      <p>
        Welcome to <strong>AI Super Master Prompt Free</strong>. By accessing this website, you
        agree to comply with and be bound by the following Terms and Conditions of use. If you
        disagree with any part of these terms, please discontinue using our website.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">1. License to Use Prompts</h2>
      <p>
        All AI prompts published on AI Super Master Prompt Free are provided free of charge for
        personal, educational, and commercial creative workflows with AI models. You may copy,
        adapt, and run these prompts in third-party AI tools. Republishing or scraping the entire
        site database as a competing directory without written permission from{' '}
        {OWNER_DETAILS.name} is prohibited.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">2. Acceptable Use</h2>
      <p>
        You agree not to use this website or any prompt contained herein for unlawful purposes,
        harassment, copyright infringement, spam generation, or any activity that violates the
        acceptable-use policies of the underlying AI platforms you use.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">3. Paid Advertising & Sponsorships</h2>
      <p>
        Banner advertisements and sponsored posts featured on this website are paid placements.
        Advertisers are solely responsible for the accuracy, legality, and fulfillment of their
        advertised products, services, or Facebook Pages. Payment for advertising packages is
        agreed in advance via direct contact with {OWNER_DETAILS.name}.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">4. Limitation of Liability</h2>
      <p>
        AI Super Master Prompt Free is provided on an &ldquo;as is&rdquo; and &ldquo;as
        available&rdquo; basis. In no event shall AI Super Master Prompt Free or its owner be
        liable for any indirect, incidental, or consequential damages arising from the use of AI
        prompts or third-party AI outputs.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">5. Changes to Terms</h2>
      <p>
        We reserve the right to update these Terms & Conditions at any time. Continued use of the
        website constitutes acceptance of the revised terms.
      </p>
    </div>
  </article>
);

export const DisclaimerPage: React.FC = () => (
  <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
    <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">
      Legal & Compliance
    </p>
    <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
      Disclaimer
    </h1>
    <p className="mt-2 text-xs text-zinc-500">Last Updated: January 1, 2026</p>

    <div className="mt-6 space-y-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
      <p>
        All information and AI prompts on <strong>AI Super Master Prompt Free</strong> are
        published in good faith and for general educational, creative, and informational purposes
        only. AI Super Master Prompt Free makes no warranties regarding the completeness,
        reliability, or exact output accuracy produced by external AI systems.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">1. AI Output Variability</h2>
      <p>
        Artificial intelligence platforms (such as ChatGPT, Midjourney, Gemini, Runway, and Sora)
        are probabilistic systems operated by independent third parties. Results will vary depending
        on model versions, parameters, and user inputs. Always review and verify AI-generated text,
        code, business plans, or study material before relying on them.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">2. No Professional Advice</h2>
      <p>
        Nothing on this website constitutes legal, medical, financial, tax, or certified academic
        advice. Any action you take upon the information or prompts you find on this website is
        strictly at your own risk.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">3. External Links & Advertisements</h2>
      <p>
        Our website displays third-party Google AdSense advertisements and direct paid sponsor
        links. While we aim to feature reputable sponsors, we do not control the content, privacy
        practices, or business conduct of external websites or Facebook Pages linked from ads.
      </p>

      <h2 className="pt-3 text-xl font-bold text-white">4. Trademarks</h2>
      <p>
        Product names such as ChatGPT, Midjourney, YouTube, Facebook, and Google AdSense are the
        trademarks of their respective owners. AI Super Master Prompt Free is an independent
        resource and is not affiliated with or endorsed by those companies.
      </p>
    </div>
  </article>
);
