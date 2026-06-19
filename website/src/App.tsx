import React, { useState } from 'react';

const App: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: 'AI Digital Employee',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const response = await fetch('/api/leads/capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientSlug: 'jj-agency',
          name: formData.name,
          email: formData.email,
          service_interest: formData.service,
          needs: formData.message
        }),
      });
      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', service: 'AI Digital Employee', message: '' });
      } else {
        setStatus('error');
      }
    } catch (error) {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary">J&J Agency</span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#services" className="text-gray-600 hover:text-primary font-medium">Services</a>
              <a href="#pricing" className="text-gray-600 hover:text-primary font-medium">Pricing</a>
              <a href="#why-us" className="text-gray-600 hover:text-primary font-medium">Why Us</a>
              <a href="#contact" className="bg-primary text-white px-4 py-2 rounded-md font-medium hover:bg-opacity-90 transition">Book a Consultation</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="bg-gradient-to-b from-white to-gray-50 pt-20 pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
            Your 24/7 Digital Employee <br />
            <span className="text-primary text-4xl md:text-5xl">Built in a Single Day.</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-10">
            J&J Agency builds AI agents that answer customer questions, qualify leads, and book appointments instantly—plus professional websites to showcase your business.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a href="#contact" className="bg-primary text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-opacity-90 transition shadow-lg shadow-primary/20">
              Get Your Same-Day Preview
            </a>
            <a href="#services" className="bg-white text-gray-700 border border-gray-200 px-8 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 transition">
              Explore Our Services
            </a>
          </div>
        </div>
      </header>

      {/* Services Section */}
      <section id="services" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How We Help You Grow</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">We combine advanced AI automation with professional web presence to give you an unfair advantage.</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* AI Agents */}
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:shadow-xl transition group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4">AI Digital Employees</h3>
              <p className="text-gray-600 mb-6">
                Never miss a lead again. Our AI agents handle customer service, qualify prospects, and book appointments directly into your calendar, 24/7.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Instant response time
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Lead qualification & booking
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Same-day preview available
                </li>
              </ul>
            </div>

            {/* Websites */}
            <div className="bg-gray-50 p-8 rounded-2xl border border-gray-100 hover:shadow-xl transition group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold mb-4">Professional Websites</h3>
              <p className="text-gray-600 mb-6">
                Your digital storefront matters. We build high-converting, professional websites tailored to your brand and business goals.
              </p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Modern, responsive design
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  SEO & Performance optimized
                </li>
                <li className="flex items-center text-gray-700">
                  <svg className="h-5 w-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  Free homepage preview
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-gray-600">Invest in automation that pays for itself.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* AI Agent Pricing */}
            <div className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm flex flex-col h-full">
              <h3 className="text-xl font-bold mb-2">AI Digital Employee</h3>
              <div className="mb-6">
                <span className="text-4xl font-extrabold">$2,000</span>
                <span className="text-gray-500 ml-2">one-time setup</span>
              </div>
              <div className="text-lg font-semibold mb-6">
                + $50/month
              </div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Custom AI Training
                </li>
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Calendar Integration
                </li>
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  CRM / Lead Sync
                </li>
              </ul>
              <a href="#contact" className="block text-center bg-primary text-white py-3 rounded-lg font-bold hover:bg-opacity-90 transition">Get Started</a>
            </div>

            {/* Website Pricing */}
            <div className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm flex flex-col h-full">
              <h3 className="text-xl font-bold mb-2">Professional Website</h3>
              <div className="mb-6">
                <span className="text-gray-500 mr-2 text-lg">Starts at</span>
                <span className="text-4xl font-extrabold">$500</span>
              </div>
              <div className="text-lg font-semibold mb-6">
                + $25/month hosting
              </div>
              <ul className="space-y-4 mb-10 flex-grow">
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Custom UI/UX Design
                </li>
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Responsive Layout
                </li>
                <li className="flex items-start text-gray-600">
                  <svg className="h-5 w-5 text-primary mr-3 mt-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                  Free Homepage Preview
                </li>
              </ul>
              <a href="#contact" className="block text-center bg-secondary text-white py-3 rounded-lg font-bold hover:bg-opacity-90 transition">See a Preview</a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section id="why-us" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-16">Why U.S. Businesses Choose J&J Agency</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-primary font-bold text-4xl mb-4">30+</div>
              <h4 className="text-xl font-bold mb-2 text-secondary">Appointments Booked</h4>
              <p className="text-gray-600 text-sm">Average appointments per month for our AI agent clients.</p>
            </div>
            <div>
              <div className="text-primary font-bold text-4xl mb-4">Instant</div>
              <h4 className="text-xl font-bold mb-2 text-secondary">Response Time</h4>
              <p className="text-gray-600 text-sm">Reduced from hours or days to less than 1 second.</p>
            </div>
            <div>
              <div className="text-primary font-bold text-4xl mb-4">Same Day</div>
              <h4 className="text-xl font-bold mb-2 text-secondary">AI Preview</h4>
              <p className="text-gray-600 text-sm">See exactly how your agent works before you commit.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6 text-white">Ready to Automate Your Growth?</h2>
          <p className="text-xl mb-10 opacity-90">Book a free consultation and get a same-day preview of your custom AI agent.</p>
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-2xl text-gray-800 text-left">
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary focus:outline-none" 
                  placeholder="John Doe" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary focus:outline-none" 
                  placeholder="john@example.com" 
                />
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">What service are you interested in?</label>
              <select 
                value={formData.service}
                onChange={(e) => setFormData({...formData, service: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary focus:outline-none"
              >
                <option>AI Digital Employee</option>
                <option>Professional Website</option>
                <option>Both Services</option>
              </select>
            </div>
            <div className="mb-8">
              <label className="block text-sm font-medium mb-2">Message (Optional)</label>
              <textarea 
                value={formData.message}
                onChange={(e) => setFormData({...formData, message: e.target.value})}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary focus:outline-none h-32" 
                placeholder="Tell us about your business..."
              ></textarea>
            </div>
            
            {status === 'success' ? (
              <div className="bg-green-50 text-green-700 p-4 rounded-lg text-center font-medium mb-4">
                Thanks! We've received your request and will be in touch soon.
              </div>
            ) : status === 'error' ? (
              <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center font-medium mb-4">
                Something went wrong. Please try again or email us directly.
              </div>
            ) : null}

            <button 
              type="submit" 
              disabled={status === 'loading'}
              className="w-full bg-primary text-white py-4 rounded-lg font-bold text-lg hover:bg-opacity-90 transition shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              {status === 'loading' ? 'Sending...' : 'Request Your Free Preview'}
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:row justify-between items-center space-y-4 md:space-y-0">
          <div className="text-xl font-bold text-primary">J&J Agency</div>
          <div className="text-gray-500 text-sm">© 2026 J&J Agency. All rights reserved.</div>
          <div className="flex space-x-6">
            <a href="#" className="text-gray-400 hover:text-primary transition">Twitter</a>
            <a href="#" className="text-gray-400 hover:text-primary transition">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
