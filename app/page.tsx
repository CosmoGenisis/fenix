"use client";

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import Image from 'next/image'
import { motion, AnimatePresence } from 'motion/react'
import { 
  ArrowRight, Eye, CreditCard, Bell, ArrowUpRight, ArrowDownLeft, 
  CheckCircle, Target, BookOpen, Briefcase, ChevronRight, Facebook, Instagram, Twitter, Linkedin, Activity
} from 'lucide-react'

// Dummy Fenix2 Logo Component
const Logo = () => (
  <div className="flex items-center gap-2 cursor-pointer">
    <div className="relative flex h-8 w-8 items-center justify-center">
      {/* 4 interlocking orange curves forming a circle */}
      <div className="absolute inset-0 rounded-full border-4 border-amber-400 border-b-transparent/0 border-l-transparent/0 rotate-45 opacity-80" />
      <div className="absolute inset-1 rounded-full border-4 border-amber-500 border-t-transparent/0 border-r-transparent/0 -rotate-45 opacity-90" />
    </div>
    <span className="text-xl font-bold tracking-tight text-slate-900">Fenix</span>
  </div>
)

const TESTIMONIALS = [
  { name: 'John Doe', role: 'Business Owner', img: 'https://i.pravatar.cc/100?u=a', text: 'This platform has completely transformed our workflow. Our use user experience improves tremendously and our business is continuously very resourced.' },
  { name: 'Emily Blunt', role: 'Designer', img: 'https://i.pravatar.cc/100?u=b', text: 'We highly value this great platform. We integrate all tools into one single project. We save time while feeling exactly how the future relates towards.' },
  { name: 'Marcus Doe', role: 'Developer', img: 'https://i.pravatar.cc/100?u=c', text: 'The integration capability of this app has driven departmental operations significantly. We’ve seen recommendations skyrocket the impact without overcomplicate.' },
  { name: 'Sarah Lee', role: 'Product Manager', img: 'https://i.pravatar.cc/100?u=d', text: 'I cannot imagine going back to our old system. The dashboard provides insights we never knew we wanted, but now absolutely need.' },
  { name: 'Alex Wong', role: 'Freelancer', img: 'https://i.pravatar.cc/100?u=e', text: 'For a solopreneur, keeping track of everything was a nightmare. This system streamlined my invoicing and expense tracking beautifully.' },
  { name: 'Jessica Chen', role: 'Marketing Lead', img: 'https://i.pravatar.cc/100?u=f', text: 'The AI predictions have essentially gamified how we manage budgets. Our team is more aligned and significantly more efficient.' }
];

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const nextTestimonial = () => setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length)
  const prevTestimonial = () => setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)

  return (
    <div className="min-h-screen font-jakarta bg-[#fcfaf6] text-slate-900 overflow-x-hidden selection:bg-amber-200">

      {/* ── HERO ── */}
      <section id="home" className="relative pt-8 pb-32 overflow-hidden bg-gradient-to-b from-[#fcfaf6] via-[#fcfaf6] to-[#f8f5ed]">
        <nav className="flex justify-center px-4 mb-20 relative z-50">
          <div className="flex items-center justify-between w-full max-w-5xl px-3 py-2 rounded-full border border-slate-200 bg-white shadow-md">
            <div className="pl-3"><Logo /></div>
            <ul className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
              <li><Link href="#home" className="hover:text-black transition-colors text-black">Home</Link></li>
              <li><Link href="#about" className="hover:text-black transition-colors">About Us</Link></li>
              <li><Link href="#features" className="hover:text-black transition-colors">Features</Link></li>
              <li><Link href="#how-it-works" className="hover:text-black transition-colors">How It Works</Link></li>
            </ul>
            <div className="flex items-center gap-3">
              <SignedOut>
                <Link href="/signin" className="hidden md:flex text-sm font-semibold text-slate-600 hover:text-black transition-colors px-3 py-2">
                  Log In
                </Link>
                <Link href="/signup" className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-slate-800 transition-all shadow-sm">
                  Sign Up
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </SignedOut>
              <SignedIn>
                <Link href="/dashboard" className="hidden md:flex text-sm font-semibold text-slate-600 hover:text-black transition-colors px-3 py-2 border border-slate-200 rounded-full bg-white">
                  Dashboard
                </Link>
                <UserButton />
              </SignedIn>
            </div>
          </div>
        </nav>

        {/* Background Gradients & Clouds */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {/* Top Sun Ray Glow */}
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[120%] h-[100%] bg-[radial-gradient(ellipse_at_top,rgba(255,248,220,1)_0%,rgba(247,240,215,0.4)_40%,transparent_70%)]" />
          
          {/* Cloud Overlays at Bottom of Hero */}
          <div className="absolute bottom-[-10%] w-[120%] left-[-10%] h-[500px] bg-gradient-to-t from-[#fcfaf6] via-[#fcfaf6]/80 to-transparent z-20" />
          <Image 
            src="https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&q=80&w=2000" 
            alt="Cloud background" 
            fill
            className="absolute bottom-[-5%] left-0 w-full h-[600px] object-cover mix-blend-multiply opacity-50 filter sepia-[0.4] saturate-150 contrast-125 z-10"
            style={{ maskImage: 'linear-gradient(to top, transparent 10%, black 50%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to top, transparent 10%, black 50%, transparent 100%)' }}
          />
        </div>

        {/* Hero Text Content */}
        <div className="relative z-30 text-center max-w-3xl px-6 mx-auto">
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="text-[3.5rem] md:text-[5rem] font-bold tracking-tight text-slate-900 leading-[1.05] mb-6"
          >
            Your Financial<br />Future Starts Here
          </motion.h1>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-base md:text-lg text-slate-600 mb-8 max-w-xl mx-auto font-medium"
          >
            Manage your finances effectively with our platform<br className="hidden md:block" /> to track spending and set financial goals.
          </motion.p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <Link href="/signup" className="inline-flex items-center gap-2 bg-amber-400 text-slate-900 px-6 py-3 rounded-full font-bold hover:bg-amber-500 transition-colors shadow-lg shadow-amber-400/20">
              Get A Free Trial
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        {/* Hero Glass Cards */}
        <div className="relative z-30 mt-20 w-full max-w-6xl px-4 grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-4 lg:gap-8 justify-items-center mx-auto">
          
          {/* Left Card: Statistic */}
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="w-full max-w-sm mt-12 bg-gradient-to-b from-[#fcfaf7] to-[#f4ecd8] border border-white/60 p-6 rounded-3xl shadow-2xl shadow-amber-900/5 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 blur-2xl rounded-full" />
            <div className="flex items-center gap-3 mb-8">
              <ArrowDownLeft className="w-5 h-5 text-slate-900" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-widest">Statistic</span>
            </div>
            <div className="bg-white/80 rounded-2xl p-4 mb-4 border border-white/40 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 bg-slate-100 rounded-full px-2 py-1">
                  <div className="w-4 h-3 bg-blue-800 rounded-[2px]" />
                  <span className="text-[10px] font-bold text-slate-700">US Dollar</span>
                </div>
                <span className="text-[10px] font-black italic text-blue-900">VISA</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium mb-1">Your balance</p>
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-black text-slate-900">$40,500.80</h3>
                <Eye className="w-4 h-4 text-slate-400" />
              </div>
              <div className="flex justify-between items-center text-[9px] text-slate-500 mt-4 border-t border-slate-100 pt-3">
                <div><p>Account number</p><p className="font-bold text-slate-800">**** 9934</p></div>
                <div className="text-right"><p>Valid Thru</p><p className="font-bold text-slate-800">05/28</p></div>
              </div>
            </div>
            <div className="flex gap-2">
              {['Dec', 'Jan', 'Feb', 'Mar'].map((m, i) => (
                <div key={m} className={`flex-1 flex items-center justify-center py-2 text-[10px] font-bold rounded-lg ${i === 1 ? 'bg-amber-400 text-slate-900 shadow-sm' : 'bg-white/60 text-slate-400 hover:bg-white transition-colors cursor-pointer'}`}>
                  {m}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Center Card: Main Account */}
          <motion.div
            initial={{ y: 120, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="w-full max-w-sm z-10 -mt-4 bg-gradient-to-b from-[#fcfaf7] to-[#e8ddc0] border border-white/60 p-6 rounded-[2rem] shadow-2xl shadow-amber-900/10 scale-105 relative overflow-hidden"
          >
            <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.7)_0%,transparent_50%)] pointer-events-none" />
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shadow-sm bg-amber-200">
                  <Image src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="Amina Rahman" width={40} height={40} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-500">Welcome back,</p>
                  <p className="text-sm font-bold text-slate-900">Amina Rahman</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center hover:bg-white cursor-pointer transition-colors">
                <div className="relative">
                  <Bell className="w-4 h-4 text-slate-700" />
                  <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-red-500 rounded-full border border-white" />
                </div>
              </div>
            </div>
            
            <h4 className="text-lg font-black text-slate-900 mb-4 relative z-10">Account</h4>
            
            <div className="bg-white/90 rounded-2xl p-5 mb-4 shadow-sm border border-white/50 backdrop-blur-md relative z-10">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 bg-slate-100 rounded-full px-3 py-1">
                  <div className="w-4 h-3 bg-blue-800 rounded-[2px]" />
                  <span className="text-[10px] font-bold text-slate-700">US Dollar</span>
                </div>
                <span className="text-xs font-black italic text-blue-900">VISA</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium mb-1">Your balance</p>
              <div className="flex items-center justify-between">
                <h3 className="text-[28px] font-black text-slate-900 leading-none">$40,500.80</h3>
                <Eye className="w-5 h-5 text-slate-400 cursor-pointer hover:text-slate-600 transition-colors" />
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-4 border-t border-slate-100 pt-3">
                <div><p>Account number</p><p className="font-bold text-slate-800 text-xs">**** 9934</p></div>
                <div className="text-right"><p>Valid Thru</p><p className="font-bold text-slate-800 text-xs">05/28</p></div>
              </div>
            </div>

            <div className="flex gap-3 mb-6 relative z-10">
              <button className="flex-1 bg-white/80 hover:bg-white rounded-xl py-3 text-xs font-bold flex items-center justify-center gap-2 text-slate-800 transition-colors border border-white/40 shadow-sm">
                <ArrowDownLeft className="w-4 h-4" /> Request
              </button>
              <button className="flex-1 bg-white/80 hover:bg-white rounded-xl py-3 text-xs font-bold flex items-center justify-center gap-2 text-slate-800 transition-colors border border-white/40 shadow-sm">
                <ArrowUpRight className="w-4 h-4" /> Transfer
              </button>
            </div>

            <div className="relative z-10 bg-white/40 rounded-2xl p-4 border border-white/40 backdrop-blur-sm -mx-2">
              <p className="text-sm font-bold text-slate-900 mb-3 px-2">Transactions</p>
              <div className="space-y-3 px-2">
                 {/* Fenix2 blurred out some elements, imitating that soft UI */}
                 <div className="flex items-center justify-between opacity-50 blur-[1px]">
                   <div className="flex items-center gap-2">
                     <div className="w-6 h-6 rounded-full bg-slate-200" />
                     <div className="w-20 h-2 rounded-full bg-slate-300" />
                   </div>
                   <div className="w-12 h-2 rounded-full bg-slate-300" />
                 </div>
                 <div className="flex items-center justify-between opacity-30 blur-[2px]">
                   <div className="flex items-center gap-2">
                     <div className="w-6 h-6 rounded-full bg-slate-200" />
                     <div className="w-24 h-2 rounded-full bg-slate-300" />
                   </div>
                   <div className="w-10 h-2 rounded-full bg-slate-300" />
                 </div>
              </div>
            </div>
          </motion.div>

          {/* Right Card: Confirm Transfer */}
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="w-full max-w-sm mt-12 bg-gradient-to-b from-[#fcfaf7] to-[#e3d7bb] border border-white/60 p-6 rounded-[2rem] shadow-2xl relative overflow-hidden"
          >
             <div className="flex items-center gap-3 mb-8 text-slate-900 hover:text-amber-600 transition-colors cursor-pointer">
              <ArrowRight className="w-5 h-5 rotate-180" />
              <span className="text-sm font-bold">Confirm</span>
            </div>
            
            <div className="space-y-6">
              <div>
                <p className="text-xs font-bold text-slate-800 mb-3">Transfer from</p>
                <div className="bg-white/70 rounded-2xl p-4 border border-white/50 flex flex-col justify-between hover:bg-white transition-colors cursor-pointer shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                        <CreditCard className="w-5 h-5 text-slate-700" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">**** 9934</p>
                        <p className="text-[10px] text-slate-500 font-medium">Balance $40,500.80</p>
                      </div>
                    </div>
                     <span className="text-[10px] font-black italic text-blue-900">VISA</span>
                  </div>
                </div>
              </div>
              
              <div>
                <p className="text-xs font-bold text-slate-800 mb-3">Transfer to</p>
                <div className="bg-white/70 rounded-2xl p-4 border border-white/50 flex flex-col justify-between hover:bg-white transition-colors cursor-pointer shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#eef1ff] rounded-full flex items-center justify-center font-bold text-[#4e67f0] text-sm shadow-sm ring-2 ring-white">
                        LS
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">Lanaya Sehrina</p>
                        <p className="text-[10px] text-slate-500 font-medium">BCA - 8009665142887</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[120%] h-32 bg-white/40 blur-2xl rounded-t-[100%]" />
          </motion.div>

        </div>
      </section>

      {/* ── TRUSTED BY MARQUEE ── */}
      <section className="py-12 border-y border-slate-100 bg-white relative z-20 overflow-hidden text-center">
        <div className="max-w-6xl mx-auto px-6 mb-6">
          <p className="text-center text-xs font-bold tracking-widest text-slate-400 uppercase">Trusted by forward-thinking companies</p>
        </div>
        <div className="flex w-max opacity-60 hover:opacity-100 transition-opacity">
          <motion.div animate={{ x: ["0%", "-50%"] }} transition={{ repeat: Infinity, duration: 40, ease: "linear" }} className="flex gap-16 items-center px-8">
            {[...Array(4)].map((_, i) => (
               <div key={i} className="flex gap-16 items-center">
                  {/* Simulated Company Logos */}
                  <h3 className="text-xl font-black text-slate-800 tracking-tighter">acme<span className="text-amber-500">corp</span></h3>
                  <h3 className="text-2xl font-black text-slate-900 tracking-widest uppercase">Global</h3>
                  <h3 className="text-xl font-bold text-slate-700 italic">fin<span className="font-light">tech</span></h3>
                  <div className="flex items-center gap-1"><div className="w-6 h-6 bg-slate-800 rounded-lg"/><span className="text-lg font-bold text-slate-800">Nexus</span></div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-1">VORTEX<div className="w-2 h-2 bg-amber-500 rounded-full"/></h3>
               </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── SEAMLESS INTEGRATIONS ORBIT ── */}
      <section className="py-24 px-6 bg-[#fcfaf6] relative z-20 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 text-left relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold mb-6">
                 <Target className="w-4 h-4" /> Seamless Connectivity
              </div>
              <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-6">Connects with everything you <span className="text-amber-500">already use</span></h2>
              <p className="text-slate-600 font-medium mb-8 max-w-md text-lg leading-relaxed">Fenix links instantly to over 11,000+ banks, wallets, and systems. Stop switching tabs and start seeing your entire financial ecosystem in one beautiful place.</p>
              <ul className="space-y-4 mb-10">
                <li className="flex items-center gap-3 text-sm font-semibold text-slate-800"><CheckCircle className="w-5 h-5 text-emerald-500" /> Automated nightly ledger syncing</li>
                <li className="flex items-center gap-3 text-sm font-semibold text-slate-800"><CheckCircle className="w-5 h-5 text-emerald-500" /> 256-bit bank-level encryption standard</li>
                <li className="flex items-center gap-3 text-sm font-semibold text-slate-800"><CheckCircle className="w-5 h-5 text-emerald-500" /> Compatible with international banks</li>
              </ul>
              <Link href="/signup" className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full font-bold hover:bg-amber-400 hover:text-slate-900 transition-colors shadow-xl">
                 Explore Integrations <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex-1 relative flex items-center justify-center min-h-[400px] w-full">
               {/* Center Logo */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white rounded-full shadow-[0_0_40px_rgba(251,191,36,0.2)] border border-slate-100 flex items-center justify-center z-20">
                 <div className="scale-150"><Logo /></div>
               </div>

               {/* Orbital Rings */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] border border-slate-200 rounded-full" />
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] border border-slate-200 border-dashed rounded-full opacity-50 block md:hidden lg:block animate-[spin_40s_linear_infinite]" />

               {/* Orbiting Entities */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] animate-[spin_20s_linear_infinite] z-10">
                 <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-2xl shadow-lg border border-slate-100 flex items-center justify-center animate-[spin_20s_linear_infinite_reverse]">
                   <span className="font-black text-blue-600 text-xl tracking-tighter italic">P</span>
                 </div>
                 <div className="absolute top-1/2 -right-6 -translate-y-1/2 w-12 h-12 bg-white rounded-2xl shadow-lg border border-slate-100 flex items-center justify-center animate-[spin_20s_linear_infinite_reverse]">
                   <Briefcase className="w-6 h-6 text-slate-800" />
                 </div>
                 <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-2xl shadow-lg border border-slate-100 flex items-center justify-center animate-[spin_20s_linear_infinite_reverse]">
                   <CreditCard className="w-6 h-6 text-amber-500" />
                 </div>
                 <div className="absolute top-1/2 -left-6 -translate-y-1/2 w-12 h-12 bg-white rounded-2xl shadow-lg border border-slate-100 flex items-center justify-center animate-[spin_20s_linear_infinite_reverse]">
                   <span className="font-black text-emerald-600 text-lg">Stripe</span>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SHOWCASE / FEATURES ── */}
      <motion.section id="about" className="pb-24 pt-16 px-6 max-w-6xl mx-auto bg-[#fcfaf6]" initial={{opacity:0, y:30}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{duration:0.6}}>
        {/* Row 1 */}
        <div className="flex flex-col md:flex-row gap-20 md:gap-28 items-center mb-32">
          <div className="flex-1 w-full relative">
            <div className="bg-gradient-to-br from-[#f8f5ed] to-[#f0e6d2] rounded-[2.5rem] p-8 pb-0 aspect-square md:aspect-[4/3] w-full max-w-lg mr-auto relative overflow-hidden flex items-end justify-center shadow-lg">
               {/* Cloud decoration */}
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.8),transparent)]" />
               <div className="relative bg-white/90 rounded-t-[2rem] w-[90%] h-[80%] border border-white shadow-xl p-6 backdrop-blur-sm -mb-4">
                 <div className="flex gap-3 mb-6 items-center">
                   <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">JD</div>
                   <div className="space-y-0.5">
                     <p className="text-sm font-bold text-slate-900">John Doe</p>
                     <p className="text-[10px] font-medium text-slate-500">Premium Member</p>
                   </div>
                 </div>
                 <p className="text-[10px] text-slate-500 font-medium mb-1">Total Savings Tracking</p>
                 <h4 className="text-2xl font-black text-slate-900 mb-1">$40,500.80</h4>
                 <div className="flex items-center gap-2 mb-6">
                   <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="w-[70%] h-full bg-amber-400 rounded-full" /></div>
                   <span className="text-[10px] font-bold text-amber-500">70%</span>
                 </div>
                 <div className="flex space-x-2 items-end h-24 border-b border-slate-100 pb-2">
                   {[40, 70, 45, 90, 65, 80].map((h, i) => (
                     <div key={i} className="flex-1 bg-amber-100 rounded-t-md hover:bg-amber-300 transition-colors cursor-pointer" style={{ height: `${h}%` }} />
                   ))}
                 </div>
                 <div className="flex justify-between text-[8px] text-slate-400 font-bold mt-2">
                   <span>JAN</span><span>FEB</span><span>MAR</span><span>APR</span><span>MAY</span><span>JUN</span>
                 </div>
               </div>
            </div>
          </div>
          <div className="flex-1 text-left relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold mb-6">
                 <Activity className="w-4 h-4" /> Live Tracking
            </div>
            <h3 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-6 pr-10">Live Financial System <span className="text-blue-600">Monitoring</span></h3>
            <p className="text-slate-600 font-medium mb-8 text-lg leading-relaxed max-w-sm">The update is real-time as well, so rest assured, the platform provides real-time updates without delays.</p>
            <ul className="space-y-4 mb-10">
              {['Get real-time up to the point notification from our app.', 'Track Income and Expenses instantly.', 'Unlock detailed currency description.'].map((text, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <Link href="/signup" className="inline-flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-600 transition-colors shadow-xl text-sm">
               Start Monitoring <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col md:flex-row gap-20 md:gap-28 items-center">
          <div className="order-2 md:order-1 flex-1 text-left relative z-10 w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold mb-6">
                 <Target className="w-4 h-4" /> Smart Planning
            </div>
            <h3 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 mb-6">Flexible Financial <span className="text-amber-500">Plan Builder</span></h3>
            <p className="text-slate-600 font-medium mb-8 text-lg leading-relaxed">It makes it much easier for both individuals and family to monitor their accounts and design budgets perfectly.</p>
            <ul className="space-y-4 mb-10">
              {['Set parameters for living expenses.', 'Tailor budgets with a single click.', 'Automate giving suggestions.'].map((text, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-semibold text-slate-800">
                  <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <Link href="/signup" className="inline-flex items-center gap-2 bg-white border-2 border-slate-200 text-slate-900 px-6 py-3 rounded-full font-bold hover:border-amber-400 hover:bg-amber-50 transition-all shadow-sm text-sm">
               Build Your Plan <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="order-1 md:order-2 flex-1 w-full relative">
             <div className="bg-gradient-to-tr from-[#f8f5ed] to-[#ede3cb] rounded-[2.5rem] p-8 pb-0 aspect-square md:aspect-[4/3] w-full max-w-lg ml-auto relative overflow-hidden flex items-end justify-center shadow-lg">
               {/* Cloud decoration */}
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.8),transparent)]" />
               <div className="relative bg-white/90 rounded-xl w-[100%] h-[85%] border border-white shadow-xl p-6 backdrop-blur-sm transform rotate-[-3deg] mt-10">
                 <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                    <div className="flex gap-3 items-center">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center"><Activity className="w-4 h-4 text-amber-600"/></div>
                      <div>
                        <p className="font-bold text-sm text-slate-900">Monthly Plan</p>
                        <p className="text-[10px] text-slate-500">Auto-budgeting active</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black bg-blue-50 text-blue-600 px-2 py-1 rounded">ACTIVE</span>
                 </div>
                 <div className="space-y-4">
                   <div>
                     <div className="flex justify-between items-end mb-1">
                       <p className="text-[10px] text-slate-500 font-medium pt-2">Housing & Rent</p>
                       <p className="text-[10px] font-bold text-slate-900">$1,200 / $1,500</p>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full"><div className="w-[80%] h-full bg-amber-400 rounded-full" /></div>
                   </div>
                   <div>
                     <div className="flex justify-between items-end mb-1">
                       <p className="text-[10px] text-slate-500 font-medium">Groceries</p>
                       <p className="text-[10px] font-bold text-slate-900">$350 / $400</p>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full"><div className="w-[87%] h-full bg-blue-400 rounded-full" /></div>
                   </div>
                   <div>
                     <div className="flex justify-between items-end mb-1">
                       <p className="text-[10px] text-slate-500 font-medium">Entertainment</p>
                       <p className="text-[10px] font-bold text-slate-900">$80 / $200</p>
                     </div>
                     <div className="w-full h-1.5 bg-slate-100 rounded-full"><div className="w-[40%] h-full bg-emerald-400 rounded-full" /></div>
                   </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── BUDGET YOUR WAY ── */}
      <section id="features" className="py-20 px-6 max-w-6xl mx-auto text-center relative z-20 bg-[#fcfaf6]">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">Budget Your Way</h2>
        <p className="text-slate-600 font-medium mb-16 max-w-lg mx-auto">Set budgets for each category and track how you do over the month.</p>
        
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Target, title: 'Financial Tracking', desc: 'Track income and expenses. This feature helps you understand your finances.' },
            { icon: Briefcase, title: 'Budget Planning', desc: 'Create and manage your budget effectively. You can easily strategy your money.' },
            { icon: BookOpen, title: 'Investment Analysis', desc: 'Analyze investments to match with the future. Better viewing overall processes.' }
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-3xl p-8 border border-amber-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.03)] flex flex-col items-center hover:-translate-y-1 transition-transform cursor-pointer relative mt-4">
              {/* Floating icon badge */}
              <div className="absolute -top-6 w-12 h-12 rounded-full bg-amber-100 text-amber-500 border-[6px] border-[#fcfaf6] flex items-center justify-center shadow-sm">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-3 mt-4">{item.title}</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-[200px]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <motion.section id="how-it-works" className="py-24 px-6 bg-[#fcfaf6]" initial={{opacity:0, y:30}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{duration:0.6}}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">How It Works</h2>
            <p className="text-slate-600 font-medium max-w-md mx-auto">See how easy it is to track your financial data across accounts directly from one straightforward dashboard.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left Dynamic Images */}
            <div className="relative max-w-md mx-auto w-full h-[400px]">
              {activeStep === 0 && (
                <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="bg-gradient-to-b from-[#f5eee0] to-[#e4d8bc] rounded-[2.5rem] p-12 relative overflow-hidden shadow-xl h-full flex items-center">
                   <div className="bg-white/70 rounded-3xl p-6 border border-white/80 shadow-md backdrop-blur-sm relative z-10 space-y-4 w-full">
                     <div className="flex gap-2">
                       <Link href="/signup" className="flex-1 bg-amber-400 py-3 rounded-full text-center text-xs font-bold text-white shadow-inner block">Sign Up</Link>
                       <Link href="/signin" className="flex-1 bg-white hover:bg-slate-50 cursor-pointer py-3 rounded-full text-center text-xs font-bold text-slate-900 shadow-sm border border-slate-100 block">Log In</Link>
                     </div>
                     <div className="space-y-3">
                       <div className="h-12 bg-white rounded-xl border border-slate-200 px-4 flex items-center shadow-sm">
                         <span className="text-xs text-slate-400">Email</span>
                       </div>
                       <div className="h-12 bg-white rounded-xl border border-slate-200 px-4 flex items-center shadow-sm">
                         <span className="text-xs text-slate-400">Password</span>
                       </div>
                     </div>
                     <Link href="/signup" className="w-full bg-white border border-slate-200 rounded-xl py-3 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 shadow-sm hover:bg-slate-50 transition-colors block text-center mt-2">
                       Or Continue With Google
                     </Link>
                   </div>
                </motion.div>
              )}
              {activeStep === 1 && (
                <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="bg-gradient-to-tr from-blue-100 to-indigo-50 rounded-[2.5rem] p-8 relative overflow-hidden shadow-xl h-full flex flex-col justify-center gap-4">
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white"><Briefcase className="w-5 h-5"/></div>
                    <div><p className="text-sm font-bold">Chase Bank</p><p className="text-xs text-slate-500">Connected</p></div>
                    <CheckCircle className="w-5 h-5 text-green-500 ml-auto"/>
                  </div>
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center gap-4 opacity-50 relative">
                    <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-white"><CreditCard className="w-5 h-5"/></div>
                    <div><p className="text-sm font-bold">Bank of America</p><p className="text-xs text-slate-500">Syncing...</p></div>
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-800 rounded-full animate-spin ml-auto" />
                  </div>
                </motion.div>
              )}
              {activeStep === 2 && (
                <motion.div initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} className="bg-gradient-to-br from-emerald-100 to-teal-50 rounded-[2.5rem] p-8 relative overflow-hidden shadow-xl h-full flex flex-col justify-center gap-4">
                  <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-sm border border-white">
                    <p className="text-xs text-slate-500 mb-1">Monthly Goal Progress</p>
                    <p className="text-3xl font-black text-slate-900 mb-4">85%</p>
                    <div className="w-full h-2 bg-slate-100 rounded-full mb-4"><div className="w-[85%] h-full bg-emerald-500 rounded-full"/></div>
                    <p className="text-xs font-bold text-emerald-600 flex items-center gap-1"><ArrowUpRight className="w-3 h-3"/> +12% vs last month</p>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Right Steps */}
            <div className="space-y-12 relative">
               <div className="absolute left-6 top-8 bottom-8 w-[2px] bg-slate-200 z-0" />
               
               {[
                 { title: 'Sign Up In Seconds', desc: 'Find your account easily right fast from your phone right out to your browser desktop application.' },
                 { title: 'Connect Your Accounts', desc: 'Securely connect to your bank, credit cards & loan accounts so we can provide overall snapshot.' },
                 { title: 'Track and Succeed!', desc: 'Manage finances as well as set goals right from the interface in real time.' }
               ].map((step, i) => (
                 <div key={i} className="flex gap-6 relative z-10 cursor-pointer group" onClick={() => setActiveStep(i)}>
                   <div className={`mt-1 flex-shrink-0 w-3 h-3 rounded-full outline outline-4 outline-[#fcfaf6] transition-all duration-300 ${activeStep === i ? 'bg-amber-400 shadow-[0_0_0_4px_rgba(251,191,36,0.2)]' : 'bg-slate-300 group-hover:bg-amber-300'} ml-[21px]`} />
                   <div>
                     <h3 className={`text-xl font-bold mb-2 tracking-tight transition-colors ${activeStep === i ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'}`}>{step.title}</h3>
                     <p className="text-sm font-medium text-slate-500 leading-relaxed max-w-sm">{step.desc}</p>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </motion.section>

      {/* ── ADVANCED FEATURES SHOWCASE ── */}
      <motion.section className="py-24 px-6 bg-[#fcfaf6]" initial={{opacity:0, y:30}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{duration:0.6}}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">Everything You Need</h2>
            <p className="text-slate-600 font-medium max-w-xl mx-auto">From AI-driven insights to seamless multi-currency support, we&apos;ve thought of everything to help you conquer your finances.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Target, title: 'OCR Receipt Scanning', desc: 'Instantly scan and extract data from receipts with our machine learning core.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex items-center justify-center p-4">
                  <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-slate-100 p-4 w-3/4 max-w-[180px]">
                    <div className="w-16 h-3 bg-slate-200 rounded mb-4" />
                    <div className="flex justify-between mb-3"><div className="w-12 h-2 bg-slate-200 rounded"/><div className="w-8 h-2 bg-slate-300 rounded"/></div>
                    <div className="flex justify-between mb-3"><div className="w-16 h-2 bg-slate-200 rounded"/><div className="w-10 h-2 bg-slate-300 rounded"/></div>
                    <div className="flex justify-between mb-4"><div className="w-10 h-2 bg-slate-200 rounded"/><div className="w-6 h-2 bg-slate-300 rounded"/></div>
                    <div className="flex justify-between pt-3 border-t border-slate-100"><div className="w-12 h-2.5 bg-slate-300 rounded"/><div className="w-12 h-3 bg-amber-400 rounded"/></div>
                  </div>
                </div>
              )},
              { icon: Activity, title: 'AI Predictions', desc: 'Forecast your next three months of spending based on historical algorithm models.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex items-end justify-center p-4 pb-0 gap-2 overflow-hidden">
                  {[40, 55, 45, 75, 60, 90].map((h, j) => (
                    <div key={j} className={`w-8 rounded-t-xl ${j > 3 ? 'bg-amber-300' : 'bg-amber-100'}`} style={{ height: `${h}%` }} />
                  ))}
                </div>
              )},
              { icon: BookOpen, title: 'Multi-Currency', desc: 'Seamlessly transition between global currencies with live real-time conversion rates.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex flex-col items-center justify-center gap-2 p-4">
                  <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 w-4/5 flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">US</div><div className="w-10 h-2.5 bg-slate-200 rounded"/></div>
                    <div className="text-sm font-bold">$100</div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center -my-2 relative z-20"><ArrowDownLeft className="w-4 h-4 text-emerald-500 rotate-180"/></div>
                  <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 w-4/5 flex justify-between items-center relative z-10">
                    <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-600">EU</div><div className="w-10 h-2.5 bg-slate-200 rounded"/></div>
                    <div className="text-sm font-bold">€92.5</div>
                  </div>
                </div>
              )},
              { icon: Bell, title: 'Smart Alerts', desc: 'Get pinged before you overdraw or when a subscription unexpectedly renews.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex flex-col items-center justify-center p-4 pb-8 relative">
                   <div className="absolute top-4 left-1/2 -translate-x-1/2 w-4/5 bg-white/50 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-100/50 p-4 opacity-50 scale-95" />
                   <div className="bg-white rounded-2xl shadow-lg border border-red-50 p-4 w-4/5 flex gap-4 items-start transform z-10">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 relative">
                       <Bell className="w-5 h-5 text-red-500" />
                       <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 mb-1.5">Overdraft Warning!</p>
                      <p className="text-[10px] text-slate-500 leading-tight">Balance fell below $50 in primary checking.</p>
                    </div>
                  </div>
                </div>
              )},
              { icon: CheckCircle, title: 'Automated Budgets', desc: 'Rules-based budgeting categorizes transactions so you do not have to touch a thing.', mockup: (
                 <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex flex-col items-center justify-center p-4 gap-4">
                   <div className="w-4/5 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                      <div className="flex justify-between mb-2"><div className="w-16 h-2.5 bg-slate-300 rounded"/><div className="w-10 h-2.5 bg-slate-800 rounded"/></div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="w-[85%] h-full bg-amber-400 rounded-full"/></div>
                   </div>
                   <div className="w-4/5 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                      <div className="flex justify-between mb-2"><div className="w-20 h-2.5 bg-slate-300 rounded"/><div className="w-10 h-2.5 bg-slate-800 rounded"/></div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="w-[45%] h-full bg-blue-400 rounded-full"/></div>
                   </div>
                 </div>
              )},
              { icon: CreditCard, title: 'Bank Syncing', desc: 'Secure connection via Plaid interfaces with over 11,000 global financial institutions.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex items-center justify-center relative p-6">
                  <div className="relative w-4/5 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 flex justify-between items-center z-10 -ml-6">
                     <div className="flex gap-3 items-center">
                       <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center"><Briefcase className="w-5 h-5 text-blue-600" /></div>
                       <div className="space-y-1.5"><div className="w-16 h-2 bg-slate-800 rounded"/><div className="w-10 h-2 bg-slate-300 rounded"/></div>
                     </div>
                  </div>
                  <div className="absolute right-6 w-4/5 bg-white rounded-2xl shadow-lg border border-amber-100 p-4 flex justify-end items-center z-0 opacity-80 translate-x-4 h-[74px]">
                     <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <div className="absolute bg-white p-2 rounded-full shadow-lg border border-slate-100 z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                     <div className="text-amber-500 rounded-full bg-amber-50 p-1.5"><ArrowRight className="w-3 h-3" /></div>
                  </div>
                </div>
              )},
              { icon: ArrowUpRight, title: 'Live Transactions', desc: 'Watch your money flow seamlessly with real-time categorizations and dynamic tracking.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex flex-col items-center justify-center relative overflow-hidden p-6">
                  <motion.div animate={{ y: [0, -60] }} transition={{ repeat: Infinity, duration: 3, ease: 'linear' }} className="flex flex-col gap-3 w-4/5">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center"><ArrowDownLeft className="w-4 h-4 text-red-500"/></div><div className="w-12 h-2.5 bg-slate-200 rounded"/></div>
                      <div className="text-sm font-bold text-red-500">-$45.00</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center"><ArrowUpRight className="w-4 h-4 text-emerald-500"/></div><div className="w-12 h-2.5 bg-slate-200 rounded"/></div>
                      <div className="text-sm font-bold text-emerald-500">+$120.00</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center"><ArrowDownLeft className="w-4 h-4 text-red-500"/></div><div className="w-12 h-2.5 bg-slate-200 rounded"/></div>
                      <div className="text-sm font-bold text-red-500">-$12.99</div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-3 flex justify-between items-center">
                      <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center"><ArrowUpRight className="w-4 h-4 text-emerald-500"/></div><div className="w-12 h-2.5 bg-slate-200 rounded"/></div>
                      <div className="text-sm font-bold text-emerald-500">+$850.00</div>
                    </div>
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-b from-[#fcfaf6] via-transparent to-[#fcfaf6] pointer-events-none" />
                </div>
              )},
              { icon: Eye, title: 'Bank-Grade Security', desc: 'Your financial data is encrypted and protected with industry-leading safety protocols.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex items-center justify-center relative p-6">
                  <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }} transition={{ repeat: Infinity, duration: 2.5 }} className="absolute w-24 h-24 bg-emerald-300 rounded-full blur-xl" />
                  <div className="w-16 h-12 bg-slate-800 rounded-b-xl rounded-t-sm relative flex items-center justify-center z-10 shadow-xl border-b-4 border-slate-900 mt-6">
                    <div className="w-8 h-10 border-[5px] border-slate-800 rounded-t-full absolute -top-10 left-1/2 -translate-x-1/2" />
                    <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="w-2.5 h-2.5 bg-emerald-400 rounded-full shadow-[0_0_12px_rgba(52,211,153,1)]" />
                  </div>
                </div>
              )},
              { icon: Target, title: 'Cashback Insights', desc: 'Discover exactly where you could be earning money back on your daily spendings.', mockup: (
                <div className="w-full h-full bg-gradient-to-br from-[#f8f5ed] to-[#fcfaf6] flex flex-col items-center justify-center relative p-6 gap-2">
                  <motion.div animate={{ y: [-10, 30], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: 'easeIn' }} className="w-12 h-12 bg-amber-400 rounded-full shadow-[0_8px_16px_rgba(251,191,36,0.4)] border-4 border-amber-300 flex items-center justify-center text-amber-900 font-black text-lg z-20">
                    $
                  </motion.div>
                  <div className="w-3/4 h-16 bg-white rounded-2xl shadow-lg border border-slate-200 relative overflow-hidden z-10 flex items-center justify-center pb-2">
                     <span className="text-xl font-bold tracking-tight text-slate-800 pb-1">+3.0%</span>
                  </div>
                </div>
              )}
            ].map((f, i) => (
              <div key={i} className="group rounded-[2.5rem] bg-white shadow-sm border border-slate-100 hover:-translate-y-1 hover:shadow-xl transition-all overflow-hidden flex flex-col">
                <div className="h-56 w-full relative bg-[#fcfaf6] border-b border-slate-50 overflow-hidden">
                  {f.mockup}
                  <div className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-md text-slate-400 rounded-full flex items-center justify-center shadow-sm border border-slate-100 group-hover:text-amber-500 group-hover:bg-amber-50 transition-colors">
                    <f.icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{f.title}</h3>
                  <p className="text-sm font-medium text-slate-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── TESTIMONIALS ── */}
      <motion.section className="py-24 px-6 bg-[#fcfaf6]" initial={{opacity:0, y:30}} whileInView={{opacity:1, y:0}} viewport={{once:true}} transition={{duration:0.6}}>
        <div className="max-w-6xl mx-auto text-center">
           <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">Community Feedback</h2>
           <p className="text-slate-600 font-medium mb-16 max-w-md mx-auto">See how other professionals and individuals are scaling their workflow gracefully using our systems.</p>
           
           <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto text-left relative min-h-[300px]">
             <AnimatePresence mode="popLayout">
               {[0, 1, 2].map((offset) => {
                 const t = TESTIMONIALS[(activeTestimonial + offset) % TESTIMONIALS.length]
                 return (
                   <motion.div 
                     key={t.name + activeTestimonial + offset}
                     initial={{ opacity: 0, scale: 0.95 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     transition={{ duration: 0.4 }}
                     className="bg-gradient-to-b from-white to-[#fff9f0] p-8 rounded-3xl border border-[#faeccc] hover:-translate-y-1 transition-transform relative hover:shadow-xl shadow-sm h-full"
                   >
                     <div className="flex items-center gap-3 mb-6">
                       <Image src={t.img} alt={t.name} width={40} height={40} className="rounded-full border-2 border-white shadow-sm" />
                       <div>
                         <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                         <p className="text-[10px] uppercase tracking-wider font-bold text-amber-500">{t.role}</p>
                       </div>
                     </div>
                     <p className="text-sm font-medium text-slate-600 leading-relaxed mb-6">&quot;{t.text}&quot;</p>
                     <div className="flex gap-1 text-amber-400 text-sm">★★★★★</div>
                   </motion.div>
                 )
               })}
             </AnimatePresence>
           </div>

           <div className="flex justify-center gap-2 mt-12 relative z-10">
             <button onClick={prevTestimonial} className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm text-slate-400 outline-none">
               <ChevronRight className="w-5 h-5 rotate-180" />
             </button>
             <button onClick={nextTestimonial} className="w-10 h-10 rounded-full bg-amber-400 flex items-center justify-center hover:bg-amber-500 transition-colors shadow-sm text-slate-900 outline-none">
               <ChevronRight className="w-5 h-5" />
             </button>
           </div>
        </div>
      </motion.section>

      {/* ── CTA MANAGE YOUR MONEY ── */}
      <section className="py-24 px-6 bg-[#fcfaf6]">
        <div className="max-w-5xl mx-auto rounded-[3rem] overflow-hidden relative drop-shadow-2xl">
          {/* Cloud imagery replacing the background */}
          <div className="absolute inset-0 z-0">
             <Image 
               src="https://images.unsplash.com/photo-1513002749550-c59d786b8e6c?auto=format&fit=crop&q=80&w=2000" 
               alt="Clouds" 
               fill
               className="w-full h-full object-cover transform scale-110 filter saturate-150 sepia-[0.3]"
             />
             <div className="absolute inset-0 bg-gradient-to-b from-[#f2e2c4]/80 to-[#fdfaf5]/60 mix-blend-overlay" />
          </div>
          <div className="relative z-10 py-24 px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-6 drop-shadow-md">Manage Your Money</h2>
            <p className="text-slate-800 font-bold mb-10 max-w-md mx-auto text-sm md:text-base drop-shadow-sm leading-relaxed">
              We participate in your financial journey with Fenix, budget and grow your money constantly.
            </p>
            <div className="max-w-md mx-auto relative group">
               <div className="absolute inset-0 bg-white/20 blur-xl rounded-full transition-opacity group-hover:opacity-100 opacity-0" />
               <div className="relative flex items-center bg-white/40 backdrop-blur-md p-1.5 rounded-full border border-white/60 shadow-xl overflow-hidden">
                 <input 
                   type="email" 
                   placeholder="Enter your email" 
                   className="flex-grow bg-transparent px-6 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-600 focus:outline-none placeholder:font-semibold"
                 />
                 <button className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-3 rounded-full text-sm font-bold shadow-md transition-colors flex items-center gap-2">
                   Send <ArrowRight className="w-4 h-4" />
                 </button>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-[#fcfaf6] pt-16 pb-10 px-6 border-t border-slate-200/60 mt-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-12 mb-16">
          <div className="max-w-xs">
            <Logo />
            <p className="text-xs text-slate-500 font-medium leading-relaxed mt-6 mb-6">
              Connect with us easily directly and access top updates on financial tools, product updates, and industry insights.
            </p>
          </div>
          
          <div className="grid grid-cols-3 gap-8 md:gap-16">
            <div>
              <h4 className="font-bold text-slate-900 mb-6 text-sm">Quick Links</h4>
              <ul className="space-y-4 text-xs font-semibold text-slate-500">
                <li><Link href="#home" className="hover:text-amber-500 transition-colors">Home</Link></li>
                <li><Link href="#about" className="hover:text-amber-500 transition-colors">About Us</Link></li>
                <li><Link href="#how-it-works" className="hover:text-amber-500 transition-colors">How It Works</Link></li>
                <li><Link href="#features" className="hover:text-amber-500 transition-colors">Features</Link></li>
              </ul>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6 text-sm">Other Links</h4>
               <ul className="space-y-4 text-xs font-semibold text-slate-500">
                 <li><Link href="#" className="hover:text-amber-500 transition-colors">Blog</Link></li>
                 <li><Link href="#" className="hover:text-amber-500 transition-colors">Case Study</Link></li>
                 <li><Link href="#" className="hover:text-amber-500 transition-colors">FAQ</Link></li>
               </ul>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6 text-sm">Info</h4>
               <ul className="space-y-4 text-xs font-semibold text-slate-500">
                 <li><Link href="/terms" className="hover:text-amber-500 transition-colors">Terms and Condition</Link></li>
                 <li><Link href="/privacy" className="hover:text-amber-500 transition-colors">Privacy Policy</Link></li>
                 <li><Link href="/contact" className="hover:text-amber-500 transition-colors">Support</Link></li>
               </ul>
            </div>
          </div>
        </div>
        
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center pt-8 border-t border-slate-200/60 gap-4">
          <p className="text-xs font-medium text-slate-500">Copyright © 2024 Fenix Inc. All rights reserved.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <Link href="#" className="hover:text-amber-500 transition-colors"><Instagram className="w-4 h-4" /></Link>
            <Link href="#" className="hover:text-amber-500 transition-colors"><Linkedin className="w-4 h-4" /></Link>
            <Link href="#" className="hover:text-amber-500 transition-colors"><Facebook className="w-4 h-4" /></Link>
            <Link href="#" className="hover:text-amber-500 transition-colors"><Twitter className="w-4 h-4" /></Link>
          </div>
        </div>
      </footer>

    </div>
  )
}
