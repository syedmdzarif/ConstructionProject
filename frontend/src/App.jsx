import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function App() {
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const currentIndexRef = useRef(0);

  // Dynamic references mapped to each fullscreen section below the fold
  const sectionRefs = {
    0: useRef(null),
    1: useRef(null),
    2: useRef(null),
  };

  // Fetch API Data
  useEffect(() => {
    fetch('http://localhost:5000/api/projects')
      .then((res) => res.json())
      .then((data) => {
        setCards(data);
      })
      .catch((err) => console.error("Error communicating with API:", err));
  }, []);

  // Sync ref value whenever the index changes
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  // Robust auto-rotation logic (Runs continuously every 5 seconds)
  useEffect(() => {
    if (cards.length === 0) return;

    const rotationTimer = setInterval(() => {
      const nextIndex = (currentIndexRef.current + 1) % cards.length;
      triggerSlideChange(nextIndex);
    }, 5000);

    return () => clearInterval(rotationTimer);
  }, [cards]);

  const triggerSlideChange = (nextIndex) => {
    if (nextIndex === currentIndexRef.current || isTransitioning) return;
    setPrevIndex(currentIndexRef.current);
    setCurrentIndex(nextIndex);
    setIsTransitioning(true);
  };

  // Smooth Anchor Scroll Trigger Engine
  const handleScrollToSection = () => {
    const targetRef = sectionRefs[currentIndex]?.current;
    if (targetRef) {
      targetRef.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  if (cards.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-950">
        <p className="text-sm font-mono tracking-widest text-slate-500 uppercase animate-pulse">
          Initializing Canvas Layer...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-950 text-white selection:bg-amber-500 selection:text-slate-950 overflow-x-hidden">
      
      {/* ================= HERO BACKDROP FRAME ================= */}
      <div className="relative h-screen w-screen overflow-hidden flex flex-col justify-between p-6 sm:p-12">
        
        {/* HOVER INTERACTIVE DUAL-LAYER BACKGROUND CONTAINER */}
        <div 
          onClick={handleScrollToSection}
          className="absolute inset-0 z-0 w-full h-full cursor-pointer group overflow-hidden"
          title="Click anywhere to explore this section in depth"
        >
          {/* LAYER 1: THE OLD BACKGROUND */}
          <div
            style={{ backgroundImage: `url(${cards[prevIndex]?.image})` }}
            className="absolute inset-0 w-full h-full bg-cover bg-center scale-[1.01]"
          />

          {/* LAYER 2: THE NEW BACKGROUND */}
          <motion.div
            key={currentIndex}
            style={{ backgroundImage: `url(${cards[currentIndex].image})` }}
            initial={{ opacity: 0, filter: "blur(20px) scale(1.05)" }}
            animate={{ opacity: 1, filter: "blur(0px) scale(1)" }}
            whileHover={{ scale: 1.02 }}
            onAnimationComplete={() => setIsTransitioning(false)}
            transition={{ 
              opacity: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
              filter: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
              scale: { type: "spring", stiffness: 90, damping: 22 }
            }}
            className="absolute inset-0 w-full h-full bg-cover bg-center will-change-[opacity,filter,transform]"
          />
          
          {/* Dark dimming overlay & subtle blur */}
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[0.5px] group-hover:bg-slate-950/70 transition-colors duration-700 z-10" />
        </div>

        {/* MINIMAL HEADER NAVBAR */}
        <header className="relative z-20 w-full max-w-7xl mx-auto flex justify-between items-end py-6 border-b border-white/5">
          <div>
            <h1 className="text-base font-black tracking-[0.25em] text-white uppercase cursor-default">
              NEXUS <span className="text-slate-500 font-light">BUILD</span>
            </h1>
          </div>
          
          <nav className="flex items-center gap-8 text-[11px] tracking-[0.2em] uppercase font-bold text-slate-400">
            <a href="/dashboard" onClick={(e) => e.stopPropagation()} className="hover:text-white transition-colors duration-300">Dashboard</a>
            <a href="/services" onClick={(e) => e.stopPropagation()} className="hover:text-white transition-colors duration-300">Services</a>
            <a href="/contact" onClick={(e) => e.stopPropagation()} className="hover:text-white transition-colors duration-300">Contact</a>
          </nav>
        </header>

        {/* ONE COLOSSAL WORD TAKING UP THE SCREEN */}
        <main className="relative z-20 max-w-7xl mx-auto w-full my-auto pt-8 pb-12 flex flex-col justify-center select-none overflow-hidden">
          <div className="h-fit overflow-hidden py-4">
            <AnimatePresence mode="wait">
              <motion.h2
                key={currentIndex}
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                exit={{ y: "-100%", opacity: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-6xl sm:text-8xl lg:text-[13rem] font-black tracking-[-0.05em] uppercase text-white leading-none drop-shadow-[0_10px_50px_rgba(0,0,0,0.5)] will-change-transform"
              >
                {cards[currentIndex].title}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="text-[10px] font-mono tracking-[0.3em] text-slate-400 uppercase animate-bounce pt-6">
            ↓ Click canvas to read full specification
          </div>
        </main>

        {/* Pinned Status Indicator */}
        <div className="relative z-20 max-w-7xl mx-auto w-full flex justify-end text-[10px] font-mono tracking-wider text-slate-500 uppercase">
          <div className="flex items-center gap-2 bg-slate-950/40 backdrop-blur-sm px-3 py-1.5 rounded-md border border-white/5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
            <span className="text-slate-400">Core Engine Live</span>
          </div>
        </div>
      </div>

      {/* ================= FULL-SCREEN IN-DEPTH RE-ENGINEERED CONTENT SECTIONS ================= */}
      <section className="relative z-20 w-screen flex flex-col">
        
        {cards.map((item, index) => {
          const isLeftLayout = index % 2 === 0;

          return (
            <div 
              key={item.id || index}
              ref={sectionRefs[index]} 
              className="relative w-screen h-screen overflow-hidden group border-b border-white/5 flex items-center justify-center"
            >
              {/* Full-bleed absolute background image */}
              <img 
                src={item.image} 
                alt={item.title} 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1500ms] group-hover:scale-102 will-change-transform"
              />
              
              {/* Dynamic, directional gradients based on where text lives */}
              <div className={`absolute inset-0 z-10 opacity-95 mix-blend-multiply transition-opacity duration-700 ${
                isLeftLayout 
                  ? 'bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent' 
                  : 'bg-gradient-to-l from-slate-950 via-slate-950/70 to-transparent'
              }`} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10 opacity-60" />

              {/* Viewport-bounded content platform */}
              <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-12 h-full flex items-center">
                
                {/* Scroll-triggered motion container with infinite re-trigger configuration */}
                <motion.div
                  initial={{ 
                    opacity: 0, 
                    x: isLeftLayout ? -120 : 120 
                  }}
                  whileInView={{ 
                    opacity: 1, 
                    x: 0 
                  }}
                  viewport={{ 
                    once: false, 
                    amount: 0.25 
                  }}
                  transition={{ 
                    duration: 0.9, 
                    ease: [0.16, 1, 0.3, 1] 
                  }}
                  className={`w-full max-w-4xl flex flex-col space-y-6 will-change-transform ${
                    isLeftLayout ? 'items-start text-left mr-auto' : 'items-start text-left ml-auto'
                  }`}
                >
                  <span className="text-xs font-mono font-bold tracking-[0.25em] text-slate-400 uppercase">
                    Specification Engine // 0{index + 1}
                  </span>
                  
                  <h3 className="text-5xl sm:text-7xl font-black tracking-tighter text-white uppercase drop-shadow-2xl leading-[0.9]">
                    {item.title}
                  </h3>
                  
                  <p className="text-lg sm:text-xl text-slate-300/90 leading-relaxed font-light drop-shadow-md max-w-2xl">
                    {item.description} This dedicated department framework executes high-velocity structural distribution pipelines directly into active development phases. Engineered for industrial resilience and pristine deployment metrics.
                  </p>
                  
                  <div className="pt-6 flex gap-8 text-[11px] font-mono tracking-wider text-slate-400 uppercase border-t border-white/10 w-full max-w-xl">
                    <div>
                      <span className="block text-white font-bold text-xs tracking-normal mb-1">PHASE</span>
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] bg-gradient-to-r ${item.color} text-white font-black`}>
                        {item.phase || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-white font-bold text-xs tracking-normal mb-1">ROUTING ENDPOINT</span>
                      <span className="text-slate-300 font-medium">{item.redirectUrl}</span>
                    </div>
                  </div>
                </motion.div>

              </div>
            </div>
          );
        })}

      </section>

      {/* GLOBAL MASTER FOOTER */}
      <footer className="w-screen bg-slate-950 border-t border-white/5 py-12 px-6 sm:px-12 relative z-30">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-xs font-mono text-slate-600 uppercase tracking-widest gap-4">
          <p>© Nexus Build Studios. Global Network Stack.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-500">v2.4.0 // Production Tier</span>
          </div>
        </div>
      </footer>

    </div>
  );
}