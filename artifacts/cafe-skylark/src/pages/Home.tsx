import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Instagram, Facebook, MapPin, Phone, Mail, Clock, ChevronRight } from 'lucide-react';
import { SiTiktok, SiWhatsapp } from 'react-icons/si';
import { useListMenuCategories, useListMenuItems, useGetSiteSettings } from '@workspace/api-client-react';

import logoPng from '@assets/Cafe_De_Skylark_PNG_1783438066839.png';

export default function Home() {
  const { data: categories = [], isLoading: isLoadingCategories } = useListMenuCategories();
  const { data: items = [], isLoading: isLoadingItems } = useListMenuItems();
  const { data: settings } = useGetSiteSettings();

  const [activeCategory, setActiveCategory] = useState<number | null>(null);

  useEffect(() => {
    if (categories.length > 0 && activeCategory === null) {
      setActiveCategory(categories[0].id);
    }
  }, [categories, activeCategory]);

  const activeItems = items.filter(item => item.categoryId === activeCategory);

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    visible: { transition: { staggerChildren: 0.1 } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-accent selection:text-primary">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-[#0c140f]/90 backdrop-blur-md border-b border-primary/20">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoPng} alt="Cafe De Skylark" className="h-12 w-12 object-cover rounded-full" />
            <span className="font-serif font-bold text-xl tracking-wide text-white">Cafe De Skylark</span>
          </div>
          <div className="hidden md:flex gap-8 font-medium text-sm text-white/80">
            <a href="#menu" className="hover:text-accent transition-colors">Menu</a>
            <a href="#about" className="hover:text-accent transition-colors">About</a>
            <a href="#contact" className="hover:text-accent transition-colors">Contact</a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden flex flex-col items-center text-center bg-[#0c140f] text-white">
        <div className="absolute inset-0 z-0 bg-primary/20 pointer-events-none"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
        <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-black/50 to-transparent pointer-events-none"></div>
        
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="relative z-10 max-w-3xl mx-auto flex flex-col items-center"
        >
          <motion.div variants={fadeIn} className="mb-8 rounded-full overflow-hidden shadow-[0_0_40px_rgba(26,92,58,0.5)] border-2 border-primary/30">
            <img src={logoPng} alt="Cafe De Skylark Logo" className="w-40 h-40 md:w-56 md:h-56 object-cover" />
          </motion.div>
          <motion.h1 variants={fadeIn} className="font-serif text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            A Haven of <br/><span className="text-accent italic">Exceptional</span> Coffee
          </motion.h1>
          <motion.p variants={fadeIn} className="text-lg md:text-xl text-white/80 max-w-2xl font-medium leading-relaxed">
            {settings?.tagline || "Experience the warmth of Colombo's most sophisticated café. Rich blends, crafted pastries, and an atmosphere that invites you to linger."}
          </motion.p>
          <motion.div variants={fadeIn} className="mt-10">
            <a href="#menu" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-full font-semibold hover:bg-primary/90 transition-all hover:gap-4 shadow-lg shadow-primary/20">
              Explore Our Menu <ChevronRight size={18} />
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-20 md:py-32 px-6 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-bold text-primary mb-4">Our Offerings</h2>
            <div className="w-24 h-1 bg-accent mx-auto rounded-full"></div>
          </div>

          {(isLoadingCategories || isLoadingItems) ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-pulse flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                <p className="text-primary/60 font-medium">Preparing the menu...</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-12 items-start">
              {/* Category Sidebar */}
              <div className="w-full md:w-64 flex-shrink-0 flex md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0 scrollbar-hide sticky top-28">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`text-left px-6 py-4 rounded-xl font-medium transition-all whitespace-nowrap md:whitespace-normal
                      ${activeCategory === cat.id 
                        ? 'bg-primary text-primary-foreground shadow-md' 
                        : 'bg-transparent text-primary/70 hover:bg-primary/5 hover:text-primary'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Menu Items Grid */}
              <div className="flex-1 min-w-0 w-full">
                <motion.div 
                  key={activeCategory}
                  initial="hidden"
                  animate="visible"
                  variants={stagger}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                >
                  {activeItems.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-primary/50 italic">
                      No items available in this category yet.
                    </div>
                  ) : (
                    activeItems.map((item) => (
                      <motion.div 
                        variants={fadeIn} 
                        key={item.id} 
                        className={`p-6 rounded-2xl border transition-all hover:shadow-lg ${item.available ? 'bg-white border-border hover:border-accent/50' : 'bg-gray-50 border-gray-100 opacity-60'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center gap-2 flex-wrap pr-4">
                            <h3 className="font-serif text-xl font-bold text-primary">{item.name}</h3>
                            {item.isPopular && (
                              <span className="px-2 py-0.5 bg-accent/10 text-accent border border-accent/20 rounded-full text-xs font-bold uppercase tracking-wider">
                                Popular
                              </span>
                            )}
                          </div>
                          <span className="font-semibold text-lg text-primary whitespace-nowrap">
                            Rs. {item.priceLkr.toLocaleString()}
                          </span>
                        </div>
                        {item.description && (
                          <p className="text-primary/70 text-sm leading-relaxed mb-4">{item.description}</p>
                        )}
                        {!item.available && (
                          <span className="inline-block px-3 py-1 bg-gray-200 text-gray-600 rounded-md text-xs font-bold uppercase">
                            Currently Unavailable
                          </span>
                        )}
                      </motion.div>
                    ))
                  )}
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 px-6 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-8 text-accent">Our Story</h2>
          <p className="text-lg md:text-xl leading-relaxed text-primary-foreground/90 font-light max-w-2xl mx-auto">
            Nestled in the heart of the city, Cafe De Skylark was born from a simple desire: to create a sanctuary where time slows down. We believe that a perfect cup of coffee is more than just a drink—it's an experience, a moment of reflection, a catalyst for conversation. Our beans are ethically sourced, our pastries baked fresh daily, and our space designed to feel like your second home.
          </p>
        </div>
      </section>

      {/* Contact & Footer */}
      <section id="contact" className="py-24 px-6 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
            <div className="flex flex-col items-center text-center p-8 bg-white rounded-3xl shadow-sm border border-border">
              <div className="w-16 h-16 bg-primary/5 text-primary rounded-full flex items-center justify-center mb-6">
                <MapPin size={28} />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-3">Visit Us</h3>
              <p className="text-primary/70">{settings?.address || '123 Skylark Avenue, Colombo 03, Sri Lanka'}</p>
            </div>
            
            <div className="flex flex-col items-center text-center p-8 bg-white rounded-3xl shadow-sm border border-border">
              <div className="w-16 h-16 bg-primary/5 text-primary rounded-full flex items-center justify-center mb-6">
                <Clock size={28} />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-3">Opening Hours</h3>
              <p className="text-primary/70 whitespace-pre-line">{settings?.openingHours || 'Mon-Sun: 7:00 AM - 10:00 PM'}</p>
            </div>

            <div className="flex flex-col items-center text-center p-8 bg-white rounded-3xl shadow-sm border border-border">
              <div className="w-16 h-16 bg-primary/5 text-primary rounded-full flex items-center justify-center mb-6">
                <Phone size={28} />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary mb-3">Contact</h3>
              <p className="text-primary/70 mb-1">{settings?.phone || '+94 11 234 5678'}</p>
              <p className="text-primary/70">{settings?.email || 'hello@cafedeskylark.lk'}</p>
            </div>
          </div>

          <div className="flex flex-col items-center border-t border-border pt-12">
            <img src={logoPng} alt="Cafe De Skylark" className="h-20 w-20 rounded-full object-cover mb-8 opacity-90 border border-primary/10 shadow-sm" />
            
            <div className="flex gap-6 mb-8">
              {settings?.instagramUrl && (
                <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="w-12 h-12 bg-primary/5 text-primary hover:bg-accent hover:text-white rounded-full flex items-center justify-center transition-all">
                  <Instagram size={20} />
                </a>
              )}
              {settings?.facebookUrl && (
                <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="w-12 h-12 bg-primary/5 text-primary hover:bg-accent hover:text-white rounded-full flex items-center justify-center transition-all">
                  <Facebook size={20} />
                </a>
              )}
              {settings?.tiktokUrl && (
                <a href={settings.tiktokUrl} target="_blank" rel="noreferrer" className="w-12 h-12 bg-primary/5 text-primary hover:bg-accent hover:text-white rounded-full flex items-center justify-center transition-all">
                  <SiTiktok size={20} />
                </a>
              )}
              {settings?.whatsappNumber && (
                <a href={`https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="w-12 h-12 bg-primary/5 text-primary hover:bg-accent hover:text-white rounded-full flex items-center justify-center transition-all">
                  <SiWhatsapp size={20} />
                </a>
              )}
            </div>
            
            <p className="text-sm text-primary/50">
              &copy; {new Date().getFullYear()} Cafe De Skylark. All rights reserved.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
