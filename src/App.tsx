/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { 
  Music, 
  Mic2, 
  GlassWater, 
  Utensils, 
  Calendar, 
  CreditCard, 
  MessageSquare, 
  Phone, 
  MapPin, 
  Instagram, 
  Facebook, 
  Twitter, 
  ChevronRight, 
  Star, 
  Volume2, 
  VolumeX, 
  Send, 
  X,
  Menu,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
interface Room {
  id: string;
  name: string;
  price: string;
  capacity: string;
  image: string;
  features: string[];
}

interface MenuItem {
  name: string;
  price: string;
  description: string;
  image: string;
}

interface Package {
  name: string;
  price: string;
  benefits: string[];
  popular?: boolean;
  color: 'green' | 'blue' | 'purple';
}

// --- Data ---
const ROOMS: Room[] = [
  {
    id: 'regular',
    name: 'Regular Room',
    price: 'Rp 150.000 / hr',
    capacity: '4-6 People',
    image: 'https://picsum.photos/seed/ktv1/800/600',
    features: ['4K LED Screen', 'Standard Sound System', 'Touchscreen Controller']
  },
  {
    id: 'vip',
    name: 'VIP Room',
    price: 'Rp 350.000 / hr',
    capacity: '10-15 People',
    image: 'https://picsum.photos/seed/ktv2/800/600',
    features: ['Dual 4K Screens', 'Premium JBL Sound', 'Private Restroom', 'Dedicated Server']
  },
  {
    id: 'vvip',
    name: 'VVIP Room',
    price: 'Rp 750.000 / hr',
    capacity: '20-30 People',
    image: 'https://picsum.photos/seed/ktv3/800/600',
    features: ['Wall-to-Wall LED', 'Concert Grade Audio', 'Mini Bar', 'Private Entrance', 'Butler Service']
  }
];

const MENU = {
  drinks: [
    { name: 'Macallan 12Y', price: 'Rp 2.800.000', description: 'Single malt scotch whiskey', image: 'https://picsum.photos/seed/whiskey/400/400' },
    { name: 'Grey Goose', price: 'Rp 1.500.000', description: 'Premium French vodka', image: 'https://picsum.photos/seed/vodka/400/400' },
    { name: 'Krypton Special', price: 'Rp 185.000', description: 'Signature neon blue cocktail', image: 'https://picsum.photos/seed/cocktail/400/400' },
    { name: 'Heineken Tower', price: 'Rp 450.000', description: '3L Draught beer', image: 'https://picsum.photos/seed/beer/400/400' },
  ],
  food: [
    { name: 'Wagyu Ribeye', price: 'Rp 650.000', description: 'MB7+ Wagyu with truffle butter', image: 'https://picsum.photos/seed/steak/400/400' },
    { name: 'Lobster Pasta', price: 'Rp 320.000', description: 'Fresh lobster in spicy marinara', image: 'https://picsum.photos/seed/pasta/400/400' },
    { name: 'Krypton Fried Rice', price: 'Rp 95.000', description: 'Special seafood fried rice', image: 'https://picsum.photos/seed/friedrice/400/400' },
    { name: 'Truffle Fries', price: 'Rp 65.000', description: 'Golden fries with parmesan', image: 'https://picsum.photos/seed/fries/400/400' },
  ]
};

const PACKAGES: Package[] = [
  {
    name: 'Silver Package',
    price: 'Rp 1.200.000',
    benefits: ['3 Hours Regular Room', '1 Beer Tower', '2 Snacks Selection', 'Standard Sound'],
    color: 'blue'
  },
  {
    name: 'Gold Package',
    price: 'Rp 2.500.000',
    benefits: ['4 Hours VIP Room', '1 Bottle Vodka/Whiskey', '4 Food Selection', 'Premium Sound System'],
    popular: true,
    color: 'purple'
  },
  {
    name: 'Platinum Package',
    price: 'Rp 5.000.000',
    benefits: ['Unlimited VVIP Room', '2 Premium Bottles', 'Full Course Dinner', 'Private Butler Service', 'VIP Entrance'],
    color: 'green'
  }
];

// --- Components ---

const NeonButton = ({ children, color = 'purple', className = '', onClick }: any) => {
  const colorMap = {
    green: 'border-neon-green text-neon-green hover:bg-neon-green/10 neon-glow-green',
    blue: 'border-neon-blue text-neon-blue hover:bg-neon-blue/10 neon-glow-blue',
    purple: 'border-neon-purple text-neon-purple hover:bg-neon-purple/10 neon-glow-purple',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-8 py-3 border-2 font-orbitron text-sm font-bold uppercase tracking-widest transition-all duration-300 rounded-sm ${colorMap[color as keyof typeof colorMap]} ${className}`}
    >
      {children}
    </motion.button>
  );
};

const GlassCard = ({ children, className = '' }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className={`glass rounded-2xl overflow-hidden ${className}`}
  >
    {children}
  </motion.div>
);

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Welcome to KRYPTON KTV. How can I assist your luxury experience today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are the AI concierge for KRYPTON KTV, a luxury nightclub and KTV in Medan. 
        Be professional, futuristic, and helpful. 
        User says: ${userMsg}`,
      });
      
      setMessages(prev => [...prev, { role: 'ai', text: response.text || "I'm sorry, I couldn't process that. Please try again." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "System error. Please contact our WhatsApp for direct booking." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-50 w-14 h-14 bg-neon-purple rounded-full flex items-center justify-center neon-glow-purple"
      >
        <MessageSquare className="text-white" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 100 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 100 }}
            className="fixed bottom-24 right-6 z-[60] w-80 md:w-96 glass rounded-2xl overflow-hidden flex flex-col h-[500px]"
          >
            <div className="bg-neon-purple/20 p-4 flex justify-between items-center border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-neon-green rounded-full animate-pulse" />
                <span className="font-orbitron text-xs font-bold">KRYPTON AI CONCIERGE</span>
              </div>
              <button onClick={() => setIsOpen(false)}><X size={20} /></button>
            </div>
            
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-xl text-sm ${m.role === 'user' ? 'bg-neon-purple/40 rounded-tr-none' : 'bg-white/10 rounded-tl-none'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/10 p-3 rounded-xl rounded-tl-none animate-pulse">...</div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-white/10 flex gap-2">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask anything..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-neon-purple"
              />
              <button onClick={handleSend} className="p-2 bg-neon-purple rounded-lg"><Send size={18} /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.05], [1, 0]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-dark-bg flex flex-col items-center justify-center z-[100]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
          className="relative"
        >
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-neon-purple to-neon-green tracking-[0.2em]">
            KRYPTON
          </h1>
          <div className="absolute -inset-4 border border-neon-purple/30 rounded-lg animate-ping" />
        </motion.div>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 font-orbitron text-xs tracking-widest text-neon-blue/60"
        >
          INITIALIZING LUXURY EXPERIENCE...
        </motion.p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen cyber-grid">
      {/* Background Orbs */}
      <div className="glow-orb w-[500px] h-[500px] bg-neon-purple top-0 -left-64" />
      <div className="glow-orb w-[400px] h-[400px] bg-neon-blue bottom-0 -right-48" />
      <div className="glow-orb w-[300px] h-[300px] bg-neon-green top-1/2 left-1/2 -translate-x-1/2" />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 w-full z-50 glass border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="text-neon-purple" fill="currentColor" />
            <span className="text-2xl font-black tracking-tighter font-orbitron">KRYPTON</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-xs font-orbitron tracking-widest text-white/70">
            <a href="#rooms" className="hover:text-neon-blue transition-colors">ROOMS</a>
            <a href="#menu" className="hover:text-neon-purple transition-colors">MENU</a>
            <a href="#packages" className="hover:text-neon-green transition-colors">PACKAGES</a>
            <a href="#booking" className="hover:text-white transition-colors">BOOKING</a>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-full border border-white/10 hover:bg-white/5 transition-colors"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <NeonButton color="purple" className="hidden sm:block !px-4 !py-2 !text-[10px]">
              VIP ACCESS
            </NeonButton>
            <button className="md:hidden"><Menu /></button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://picsum.photos/seed/nightclub/1920/1080" 
            className="w-full h-full object-cover opacity-40 grayscale"
            alt="Nightclub background"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-dark-bg/80 via-transparent to-dark-bg" />
        </div>

        <motion.div 
          style={{ opacity }}
          className="relative z-10 text-center px-6"
        >
          <motion.h2
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-neon-blue font-orbitron text-sm tracking-[0.5em] mb-4"
          >
            EST. 2026 • MEDAN, INDONESIA
          </motion.h2>
          <motion.h1
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
            className="text-7xl md:text-9xl font-black mb-6 tracking-tighter"
          >
            KRYPTON <span className="text-transparent border-text-neon">KTV</span>
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-xl md:text-2xl text-white/60 max-w-2xl mx-auto mb-12 font-light"
          >
            Where Luxury Meets the Future. Experience the ultimate Web3-inspired nightlife destination.
          </motion.p>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <NeonButton color="purple" onClick={() => document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' })}>
              Book VIP Room
            </NeonButton>
            <NeonButton color="blue" onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}>
              Explore Menu
            </NeonButton>
          </motion.div>
        </motion.div>

        {/* Floating Particles Simulation */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -100, 0],
                x: [0, Math.random() * 50 - 25, 0],
                opacity: [0, 0.5, 0],
              }}
              transition={{
                duration: Math.random() * 5 + 5,
                repeat: Infinity,
                delay: Math.random() * 5,
              }}
              className="absolute w-1 h-1 bg-neon-blue rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
            />
          ))}
        </div>
      </section>

      {/* Rooms Section */}
      <section id="rooms" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black mb-4">PREMIUM ROOMS</h2>
          <div className="w-24 h-1 bg-neon-purple mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {ROOMS.map((room) => (
            <GlassCard key={room.id} className="group cursor-pointer hover:border-neon-purple/50 transition-all duration-500">
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={room.image} 
                  alt={room.name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4 bg-dark-bg/80 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                  <span className="text-xs font-orbitron text-neon-green">{room.capacity}</span>
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-bold mb-2">{room.name}</h3>
                <p className="text-neon-blue font-orbitron text-sm mb-6">{room.price}</p>
                <ul className="space-y-3 mb-8">
                  {room.features.map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-white/60">
                      <CheckCircle2 size={16} className="text-neon-purple" />
                      {f}
                    </li>
                  ))}
                </ul>
                <NeonButton color="purple" className="w-full">Book Now</NeonButton>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-24 bg-white/5 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl font-black mb-4">LUXURY SELECTION</h2>
              <p className="text-white/50 max-w-md">Curated premium spirits and gourmet cuisine for the elite.</p>
            </div>
            <div className="flex gap-4">
              <button className="px-6 py-2 glass rounded-full text-xs font-orbitron hover:bg-neon-purple/20 transition-colors">DRINKS</button>
              <button className="px-6 py-2 glass rounded-full text-xs font-orbitron hover:bg-neon-purple/20 transition-colors">FOOD</button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h3 className="flex items-center gap-3 text-xl font-bold mb-8 text-neon-blue">
                <GlassWater /> EXCLUSIVE DRINKS
              </h3>
              <div className="space-y-6">
                {MENU.drinks.map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ x: 10 }}
                    className="flex items-center gap-6 p-4 glass rounded-xl border-white/5 hover:border-neon-blue/30 transition-all"
                  >
                    <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold">{item.name}</h4>
                        <span className="text-neon-blue font-orbitron text-xs">{item.price}</span>
                      </div>
                      <p className="text-xs text-white/40">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="flex items-center gap-3 text-xl font-bold mb-8 text-neon-green">
                <Utensils /> GOURMET FOOD
              </h3>
              <div className="space-y-6">
                {MENU.food.map((item, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ x: -10 }}
                    className="flex items-center gap-6 p-4 glass rounded-xl border-white/5 hover:border-neon-green/30 transition-all"
                  >
                    <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold">{item.name}</h4>
                        <span className="text-neon-green font-orbitron text-xs">{item.price}</span>
                      </div>
                      <p className="text-xs text-white/40">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section id="packages" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black mb-4">EXCLUSIVE PACKAGES</h2>
          <p className="text-white/50">The best value for your ultimate nightlife experience.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {PACKAGES.map((pkg, i) => (
            <GlassCard 
              key={i} 
              className={`relative p-8 flex flex-col ${pkg.popular ? 'border-neon-purple scale-105 z-10' : 'border-white/5'}`}
            >
              {pkg.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-neon-purple px-4 py-1 rounded-full text-[10px] font-orbitron font-bold">
                  MOST POPULAR
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{pkg.name}</h3>
              <p className={`text-3xl font-black mb-8 ${pkg.color === 'green' ? 'text-neon-green' : pkg.color === 'blue' ? 'text-neon-blue' : 'text-neon-purple'}`}>
                {pkg.price}
              </p>
              <ul className="space-y-4 mb-12 flex-1">
                {pkg.benefits.map((b, j) => (
                  <li key={j} className="flex items-start gap-3 text-sm text-white/70">
                    <CheckCircle2 size={18} className={`shrink-0 ${pkg.color === 'green' ? 'text-neon-green' : pkg.color === 'blue' ? 'text-neon-blue' : 'text-neon-purple'}`} />
                    {b}
                  </li>
                ))}
              </ul>
              <NeonButton color={pkg.color} className="w-full">Select Package</NeonButton>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Booking Section */}
      <section id="booking" className="py-24 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <GlassCard className="p-8 md:p-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black mb-4">RESERVE YOUR EXPERIENCE</h2>
              <p className="text-white/50">Fill the form below and our concierge will contact you instantly.</p>
            </div>

            <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-orbitron text-white/50">FULL NAME</label>
                <input type="text" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-neon-purple" placeholder="Enter your name" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-orbitron text-white/50">WHATSAPP NUMBER</label>
                <input type="tel" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-neon-purple" placeholder="+62 ..." />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-orbitron text-white/50">DATE & TIME</label>
                <input type="datetime-local" className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-neon-purple" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-orbitron text-white/50">ROOM TYPE</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-neon-purple">
                  <option className="bg-dark-bg">Regular Room</option>
                  <option className="bg-dark-bg">VIP Room</option>
                  <option className="bg-dark-bg">VVIP Room</option>
                </select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-orbitron text-white/50">SELECT PACKAGE</label>
                <select className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-neon-purple">
                  <option className="bg-dark-bg">None (Room Only)</option>
                  <option className="bg-dark-bg">Silver Package</option>
                  <option className="bg-dark-bg">Gold Package</option>
                  <option className="bg-dark-bg">Platinum Package</option>
                </select>
              </div>
              <div className="md:col-span-2 mt-4 flex flex-col sm:flex-row gap-4">
                <NeonButton color="purple" className="flex-1">Reserve Now</NeonButton>
                <button className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 transition-colors py-3 rounded-sm font-orbitron text-sm font-bold">
                  <Phone size={18} /> Chat via WhatsApp
                </button>
              </div>
            </form>
          </GlassCard>
        </div>
      </section>

      {/* Payment Gateway Section */}
      <section className="py-24 bg-white/5">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-black mb-12 tracking-widest">SECURE PAYMENT GATEWAY</h2>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex flex-col items-center gap-2">
              <CreditCard className="text-neon-blue" size={40} />
              <span className="text-[10px] font-orbitron">BANK TRANSFER</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Zap className="text-neon-purple" size={40} />
              <span className="text-[10px] font-orbitron">E-WALLET</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border-2 border-neon-green rounded flex items-center justify-center font-bold text-neon-green">QR</div>
              <span className="text-[10px] font-orbitron">QRIS</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 border-2 border-white rounded flex items-center justify-center font-bold text-white">₿</div>
              <span className="text-[10px] font-orbitron">CRYPTO (USDT/ETH)</span>
            </div>
          </div>
          <p className="mt-12 text-white/40 text-xs font-orbitron tracking-widest">SECURE & INSTANT PAYMENT SYSTEM • WEB3 READY</p>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black mb-4">KRYPTON MOMENTS</h2>
          <div className="w-24 h-1 bg-neon-blue mx-auto" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <motion.div 
              key={i}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              className="relative aspect-square overflow-hidden rounded-xl glass group cursor-pointer"
            >
              <img 
                src={`https://picsum.photos/seed/ktv_moment_${i}/600/600`} 
                alt="Gallery" 
                className="w-full h-full object-cover transition-all duration-500 group-hover:blur-sm group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-neon-purple/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Instagram className="text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-4xl font-black mb-16 text-center">ELITE REVIEWS</h2>
          <div className="flex gap-8 overflow-x-auto pb-8 custom-scrollbar">
            {[1, 2, 3, 4].map((i) => (
              <GlassCard key={i} className="min-w-[300px] md:min-w-[400px] p-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} size={16} fill="#bc13fe" className="text-neon-purple" />)}
                </div>
                <p className="text-white/70 italic mb-8">
                  "The most futuristic KTV experience I've ever had. The sound system in the VVIP room is absolutely mind-blowing. Truly a million-dollar vibe!"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-neon-purple/20 border border-neon-purple flex items-center justify-center font-bold">
                    JD
                  </div>
                  <div>
                    <h4 className="font-bold">John Doe</h4>
                    <p className="text-xs text-white/40 font-orbitron">VIP MEMBER</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h2 className="text-4xl font-black mb-8">GET IN TOUCH</h2>
            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 glass rounded-lg flex items-center justify-center shrink-0">
                  <MapPin className="text-neon-blue" />
                </div>
                <div>
                  <h4 className="font-orbitron text-sm font-bold mb-2">LOCATION</h4>
                  <p className="text-white/60">Jl. Imam Bonjol No. 123, Medan, North Sumatra, Indonesia</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 glass rounded-lg flex items-center justify-center shrink-0">
                  <Phone className="text-neon-green" />
                </div>
                <div>
                  <h4 className="font-orbitron text-sm font-bold mb-2">WHATSAPP</h4>
                  <p className="text-white/60">+62 812 3456 7890</p>
                </div>
              </div>
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 glass rounded-lg flex items-center justify-center shrink-0">
                  <Mic2 className="text-neon-purple" />
                </div>
                <div>
                  <h4 className="font-orbitron text-sm font-bold mb-2">OPERATING HOURS</h4>
                  <p className="text-white/60">Mon - Sun: 12:00 PM - 04:00 AM</p>
                </div>
              </div>
            </div>
            
            <div className="mt-12 flex gap-4">
              <button className="w-12 h-12 glass rounded-full flex items-center justify-center hover:bg-neon-purple/20 transition-all"><Instagram size={20} /></button>
              <button className="w-12 h-12 glass rounded-full flex items-center justify-center hover:bg-neon-blue/20 transition-all"><Twitter size={20} /></button>
              <button className="w-12 h-12 glass rounded-full flex items-center justify-center hover:bg-neon-green/20 transition-all"><Facebook size={20} /></button>
            </div>
          </div>

          <div className="h-[400px] rounded-2xl overflow-hidden glass border-white/10">
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3981.99650428352!2d98.6719!3d3.5852!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x303131c3c3c3c3c3%3A0x3c3c3c3c3c3c3c3c!2sMedan!5e0!3m2!1sen!2sid!4v1620000000000!5m2!1sen!2sid" 
              className="w-full h-full grayscale invert opacity-70"
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 glass">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Zap className="text-neon-purple" fill="currentColor" />
            <span className="text-2xl font-black tracking-tighter font-orbitron">KRYPTON</span>
          </div>
          
          <p className="text-white/40 text-xs font-orbitron tracking-widest">
            © 2026 KRYPTON KTV LUXURY NIGHTLIFE. ALL RIGHTS RESERVED.
          </p>

          <div className="flex gap-8 text-[10px] font-orbitron tracking-widest text-white/40">
            <a href="#" className="hover:text-white">PRIVACY POLICY</a>
            <a href="#" className="hover:text-white">TERMS OF SERVICE</a>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <motion.a
        href="https://wa.me/6281234567890"
        target="_blank"
        rel="noopener noreferrer"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/20"
      >
        <Phone className="text-white" />
      </motion.a>

      {/* AI Chatbot Component */}
      <ChatBot />
    </div>
  );
}
