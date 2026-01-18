import React from 'react';

export const Newsletter: React.FC = () => {
  return (
    <section className="bg-navy-900 text-white py-24 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5" style={{ 
            backgroundImage: 'radial-gradient(#d4af37 1px, transparent 1px)', 
            backgroundSize: '30px 30px' 
        }}></div>

        <div className="relative max-w-4xl mx-auto px-6 text-center space-y-8">
            <h3 className="font-serif text-3xl lg:text-5xl text-gold-400">Join the RAIYNA Society</h3>
            <p className="text-gray-300 font-light text-lg">
                Be the first to receive updates on exclusive collections, private sales, and styling tips.
            </p>

            <form className="max-w-md mx-auto flex flex-col sm:flex-row gap-4 pt-6" onSubmit={(e) => e.preventDefault()}>
                <input 
                    type="email" 
                    placeholder="Enter your email address" 
                    className="flex-1 bg-white/10 border border-white/20 text-white placeholder-gray-400 px-6 py-4 focus:outline-none focus:border-gold-400 focus:bg-white/15 transition-all rounded-sm backdrop-blur-sm"
                />
                <button 
                    className="bg-gold-500 hover:bg-gold-600 text-white px-8 py-4 font-bold uppercase tracking-widest text-xs transition-colors rounded-sm"
                >
                    Subscribe
                </button>
            </form>
            <p className="text-gray-500 text-xs mt-4">By signing up, you agree to our Privacy Policy.</p>
        </div>
    </section>
  );
};