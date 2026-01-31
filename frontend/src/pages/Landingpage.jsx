import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Lock, Unlock, ArrowRight, Camera } from 'lucide-react';
import LoginPage from './login'; 
import HeadRotationVideo from '../assets/HeadRotationVideo.mp4';

// --- 3D IMPORTS ---
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Float, OrbitControls } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm'; // Helper for random points

// --- 3D COMPONENT: RUBIX PARTICLES ---
const RubixParticles = (props) => {
  const ref = useRef();
  // Generate 5000 random points inside a sphere
  const [sphere] = useState(() => random.inSphere(new Float32Array(5000), { radius: 1.5 }));

  useFrame((state, delta) => {
    // Rotate the particle cloud continuously
    ref.current.rotation.x -= delta / 10;
    ref.current.rotation.y -= delta / 15;
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false} {...props}>
        <PointMaterial
          transparent
          color="#4f46e5" // Indigo-600 color to match our theme
          size={0.005}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
};

// --- 3D COMPONENT: BACKGROUND SCENE ---
const Scene3D = ({ showLogin }) => {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 1] }}>
        {/* Lights (Optional for particles, but good for meshes) */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        
        {/* Floating Animation Wrapper */}
        <Float
          speed={2} // Animation speed
          rotationIntensity={1} // XYZ rotation intensity
          floatIntensity={2} // Up/down float intensity
        >
           {/* 3D Model */}
           <RubixParticles /> 
        </Float>

        {/* Orbit Controls: Allows subtle mouse interaction */}
        {/* We disable zoom/pan to keep it looking like a background */}
        <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            autoRotate={true} 
            autoRotateSpeed={0.5} 
        />
      </Canvas>
    </div>
  );
};

// --- EXISTING GLITCH VARIANT ---
const colorGlitchVariant = {
  rest: {
    textShadow: "0px 0px 0px rgba(0,0,0,0)",
    filter: "hue-rotate(0deg) contrast(1)",
    x: 0
  },
  active: { 
    textShadow: [
      "2px 0px #00ffff, -2px 0px #ff00ff",
      "-2px 0px #ff0000, 2px 0px #0000ff",
      "0px 0px 0px rgba(0,0,0,0)",
    ],
    filter: [
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(90deg) contrast(1.2)",
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(180deg) contrast(1.2)",
    ],
    x: [0, -1, 1, 0],
    transition: {
      duration: 0.25,
      repeat: Infinity,
      repeatType: "reverse",
    },
  },
};

// --- EXISTING TILT LOGO ---
const TiltLogo = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseY = useSpring(y, { stiffness: 150, damping: 15 });
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [15, -15]); 
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const relativeX = (e.clientX - rect.left) / width - 0.5;
    const relativeY = (e.clientY - rect.top) / height - 0.5;
    x.set(relativeX);
    y.set(relativeY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d", 
        perspective: 1000 
      }}
      className="inline-block cursor-default mb-6 relative z-20 pointer-events-auto" // Added pointer-events-auto
    >
      <motion.h1 
        initial="rest"
        animate="active" 
        className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.9]"
      >
         <motion.span 
           variants={colorGlitchVariant} 
           className="inline-block relative z-10"
           style={{ transform: "translateZ(50px)" }} 
         >
            Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI</span>
         </motion.span>
      </motion.h1>
    </motion.div>
  );
};

const Landingpage = () => {
  const [loadingStep, setLoadingStep] = useState('locked'); 
  const [showLogin, setShowLogin] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const unlockTimer = setTimeout(() => {
        setLoadingStep('unlocking');
    }, 1500);

    const videoTimer = setTimeout(() => {
        setLoadingStep('video');
    }, 3000);

    return () => { clearTimeout(unlockTimer); clearTimeout(videoTimer); };
  }, []);

  useEffect(() => {
    if (loadingStep === 'video' && videoRef.current) {
        videoRef.current.currentTime = 0;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Auto-play prevented:", error);
                setLoadingStep('complete');
            });
        }
    }
  }, [loadingStep]);

  const handleTimeUpdate = () => {
    if (videoRef.current && loadingStep === 'video') {
        const timeLeft = videoRef.current.duration - videoRef.current.currentTime;
        if (timeLeft < 2.5) {
            setLoadingStep('complete');
        }
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-100 relative overflow-hidden font-sans text-slate-900 selection:bg-blue-200">
      
      {/* --- LAYER 1: 3D CANVAS BACKGROUND --- */}
      {/* This renders the 3D scene behind everything */}
      <Scene3D showLogin={showLogin} />

      {/* --- LAYER 2: FULLSCREEN VIDEO OVERLAY --- */}
      <AnimatePresence>
        {loadingStep === 'video' && (
            <motion.div 
                key="intro-video"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 2.1, ease: "easeInOut" } }} 
                className="fixed inset-0 z-40 bg-black flex items-center justify-center p-4"
            >
                <video
                    ref={videoRef}
                    src={HeadRotationVideo}
                    autoPlay 
                    muted    
                    playsInline
                    onTimeUpdate={handleTimeUpdate}
                    className="max-w-full max-h-full w-auto h-auto object-contain shadow-2xl"
                />
            </motion.div>
        )}
      </AnimatePresence>

      {/* --- LAYER 3: UI CONTENT OVERLAY --- */}
      {/* pointer-events-none ensures clicks pass through to the 3D canvas (for orbit controls), 
          we re-enable pointer-events on specific buttons/inputs */}
      <div className="relative z-10 w-full h-full pointer-events-none">
        
        <AnimatePresence mode='wait'>
            {(loadingStep === 'locked' || loadingStep === 'unlocking') && (
            <motion.div 
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-200/80 backdrop-blur-xl" // Made slightly transparent to see 3D start
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                key="lock-screen"
            >
                <div className="relative flex flex-col items-center">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ 
                    scale: loadingStep === 'unlocking' ? 1.1 : 1, 
                    opacity: 1,
                    rotate: loadingStep === 'unlocking' ? [0, -5, 5, 0] : 0 
                    }}
                    transition={{ duration: 0.5 }}
                >
                    {loadingStep === 'locked' ? (
                    <Lock size={100} className="text-slate-800 drop-shadow-2xl" strokeWidth={1.5} />
                    ) : (
                    <motion.div
                        initial={{ scale: 1 }}
                        animate={{ scale: 1.2, y: -20 }}
                        transition={{ type: "spring", stiffness: 200 }}
                    >
                        <Unlock size={100} className="text-blue-600 drop-shadow-[0_0_40px_rgba(37,99,235,0.6)]" strokeWidth={1.5} />
                    </motion.div>
                    )}
                </motion.div>
                
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-8 text-slate-500 font-bold tracking-[0.3em] text-xs"
                >
                    {loadingStep === 'locked' ? 'AUTHENTICATING ENVIRONMENT...' : 'ACCESS GRANTED'}
                </motion.p>
                </div>
            </motion.div>
            )}

            {loadingStep === 'complete' && (
            <motion.div 
                key="main-content"
                initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
                animate={{ 
                    opacity: showLogin ? 0.3 : 1, 
                    y: 0, 
                    filter: showLogin ? "blur(10px)" : "blur(0px)" 
                }} 
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative flex flex-col items-center justify-center min-h-screen px-4 text-center"
            >
                <div className="max-w-4xl flex flex-col items-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm mb-8 backdrop-blur-md">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-600 tracking-wider">SYSTEM SECURE</span>
                </div>
                
                {/* 3D Tilt Logo (HTML based) */}
                <TiltLogo />
                
                <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
                    Next-generation proctoring powered by <br/>spatial intelligence.
                </p>

                <motion.button
                    layout 
                    initial={{ scale: 1, paddingLeft: "2rem", paddingRight: "2rem" }} 
                    whileHover={{ 
                    scale: 1.05, 
                    paddingLeft: "3.5rem", 
                    paddingRight: "3.5rem" 
                    }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 20 
                    }}
                    onClick={() => setShowLogin(true)}
                    className="pointer-events-auto group relative inline-flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-full text-lg font-bold shadow-2xl shadow-blue-900/20 overflow-hidden cursor-pointer"
                >
                    <span className="relative z-10">Enter Portal</span>
                    <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                    
                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0" />
                </motion.button>
                </div>
            </motion.div>
            )}
        </AnimatePresence>

        <AnimatePresence>
            {showLogin && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm pointer-events-auto"
            >
                <div className="absolute inset-0" onClick={() => setShowLogin(false)} />
                <div className="relative z-10 scale-90 md:scale-100">
                    <LoginPage /> 
                </div>
                <button 
                onClick={() => setShowLogin(false)}
                className="absolute top-8 right-8 text-slate-500 hover:text-slate-900 font-bold tracking-widest text-xs z-20 pointer-events-auto"
                >
                CLOSE
                </button>
            </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Landingpage;import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Lock, Unlock, ArrowRight } from 'lucide-react';
import LoginPage from './login'; 
import FaceTexture from '../assets/istockphoto-1076840934-612x612.jpg';
import HeadRotationVideo from '../assets/HeadRotationVideo.mp4';

// --- GLITCH VARIANT ---
const colorGlitchVariant = {
  rest: {
    textShadow: "0px 0px 0px rgba(0,0,0,0)",
    filter: "hue-rotate(0deg) contrast(1)",
    x: 0
  },
  active: { // Renamed from 'hover' to 'active' for clarity since it runs constantly
    textShadow: [
      "2px 0px #00ffff, -2px 0px #ff00ff",
      "-2px 0px #ff0000, 2px 0px #0000ff",
      "0px 0px 0px rgba(0,0,0,0)",
    ],
    filter: [
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(90deg) contrast(1.2)",
      "hue-rotate(0deg) contrast(1)",
      "hue-rotate(180deg) contrast(1.2)",
    ],
    x: [0, -1, 1, 0],
    transition: {
      duration: 0.25,
      repeat: Infinity,
      repeatType: "reverse",
    },
  },
};

// --- NEW COMPONENT: 3D TILT LOGO ---
const TiltLogo = () => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Smooth out the mouse movement using springs
  const mouseX = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseY = useSpring(y, { stiffness: 150, damping: 15 });

  // Map mouse position to rotation degrees
  // If mouse is on left (-1), rotateY is positive (left side comes up)
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [15, -15]); 
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    
    // Calculate mouse position relative to center of element (-0.5 to 0.5)
    const relativeX = (e.clientX - rect.left) / width - 0.5;
    const relativeY = (e.clientY - rect.top) / height - 0.5;

    x.set(relativeX);
    y.set(relativeY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d", // Essential for 3D effect
        perspective: 1000 // Adds depth perception
      }}
      className="inline-block cursor-default mb-6 relative z-20"
    >
      <motion.h1 
        // Run glitch animation constantly
        initial="rest"
        animate="active" 
        className="text-6xl md:text-8xl font-black text-slate-900 tracking-tighter leading-[0.9]"
      >
         <motion.span 
           variants={colorGlitchVariant} 
           className="inline-block relative z-10"
           // Add a slight translation Z to make text pop off the rotation plane
           style={{ transform: "translateZ(50px)" }} 
         >
            Rubix<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">AI</span>
         </motion.span>
      </motion.h1>
    </motion.div>
  );
};

const Landingpage = () => {
  const [loadingStep, setLoadingStep] = useState('locked'); 
  const [showLogin, setShowLogin] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const unlockTimer = setTimeout(() => {
        setLoadingStep('unlocking');
    }, 1500);

    const videoTimer = setTimeout(() => {
        setLoadingStep('video');
    }, 3000);

    return () => { clearTimeout(unlockTimer); clearTimeout(videoTimer); };
  }, []);

  useEffect(() => {
    if (loadingStep === 'video' && videoRef.current) {
        videoRef.current.currentTime = 0;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log("Auto-play prevented:", error);
                setLoadingStep('complete');
            });
        }
    }
  }, [loadingStep]);

  const handleTimeUpdate = () => {
    if (videoRef.current && loadingStep === 'video') {
        const timeLeft = videoRef.current.duration - videoRef.current.currentTime;
        if (timeLeft < 2.5) {
            setLoadingStep('complete');
        }
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-200 relative overflow-hidden font-sans text-slate-900 selection:bg-blue-200">
      
      {/* LAYER 1: STATIC BACKGROUND */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-blue-400/20 rounded-full blur-[120px] mix-blend-multiply animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[100px] mix-blend-multiply animate-pulse-slow delay-1000" />
        
        <motion.div 
            className="absolute inset-0 w-full h-full z-0 mix-blend-multiply"
            animate={{ 
                opacity: loadingStep === 'complete' ? 0.4 : 0.2 
            }}
            transition={{ duration: 2, ease: "easeInOut" }}
            style={{
                backgroundImage: `url(${FaceTexture})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                filter: 'grayscale(100%) contrast(120%)'
            }}
        />
      </div>

      {/* LAYER 2: FULLSCREEN VIDEO OVERLAY */}
      <AnimatePresence>
        {loadingStep === 'video' && (
            <motion.div 
                key="intro-video"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 2.1, ease: "easeInOut" } }} 
                className="fixed inset-0 z-40 bg-black flex items-center justify-center p-4"
            >
                <video
                    ref={videoRef}
                    src={HeadRotationVideo}
                    autoPlay 
                    muted    
                    playsInline
                    onTimeUpdate={handleTimeUpdate}
                    className="max-w-full max-h-full w-auto h-auto object-contain shadow-2xl"
                />
            </motion.div>
        )}
      </AnimatePresence>

      {/* LAYER 3: UI CONTENT */}
      <AnimatePresence mode='wait'>
        {(loadingStep === 'locked' || loadingStep === 'unlocking') && (
          <motion.div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-200/90 backdrop-blur-3xl"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            key="lock-screen"
          >
            <div className="relative flex flex-col items-center">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ 
                  scale: loadingStep === 'unlocking' ? 1.1 : 1, 
                  opacity: 1,
                  rotate: loadingStep === 'unlocking' ? [0, -5, 5, 0] : 0 
                }}
                transition={{ duration: 0.5 }}
              >
                {loadingStep === 'locked' ? (
                  <Lock size={100} className="text-slate-800 drop-shadow-2xl" strokeWidth={1.5} />
                ) : (
                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{ scale: 1.2, y: -20 }}
                    transition={{ type: "spring", stiffness: 200 }}
                  >
                    <Unlock size={100} className="text-blue-600 drop-shadow-[0_0_40px_rgba(37,99,235,0.6)]" strokeWidth={1.5} />
                  </motion.div>
                )}
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 text-slate-500 font-bold tracking-[0.3em] text-xs"
              >
                {loadingStep === 'locked' ? 'AUTHENTICATING ENVIRONMENT...' : 'ACCESS GRANTED'}
              </motion.p>
            </div>
          </motion.div>
        )}

        {loadingStep === 'complete' && (
          <motion.div 
            key="main-content"
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ 
                opacity: showLogin ? 0.3 : 1, 
                y: 0, 
                filter: showLogin ? "blur(10px)" : "blur(0px)" 
            }} 
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 text-center"
          >
            <div className="max-w-4xl flex flex-col items-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/40 border border-white/60 shadow-sm mb-8 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-600 tracking-wider">SYSTEM SECURE</span>
              </div>
              
              {/* --- 3D TILT LOGO --- */}
              <TiltLogo />
              {/* -------------------- */}
              
              <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
                Next-generation proctoring powered by <br/>spatial intelligence.
              </p>

              <motion.button
                layout 
                initial={{ scale: 1, paddingLeft: "2rem", paddingRight: "2rem" }} 
                whileHover={{ 
                  scale: 1.05, 
                  paddingLeft: "3.5rem", 
                  paddingRight: "3.5rem" 
                }}
                whileTap={{ scale: 0.95 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 300, 
                  damping: 20 
                }}
                onClick={() => setShowLogin(true)}
                className="group relative inline-flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-full text-lg font-bold shadow-2xl shadow-blue-900/20 overflow-hidden"
              >
                <span className="relative z-10">Enter Portal</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
                
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm"
          >
            <div className="absolute inset-0" onClick={() => setShowLogin(false)} />
            <div className="relative z-10 scale-90 md:scale-100">
               <LoginPage /> 
            </div>
            <button 
              onClick={() => setShowLogin(false)}
              className="absolute top-8 right-8 text-slate-500 hover:text-slate-900 font-bold tracking-widest text-xs z-20"
            >
              CLOSE
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Landingpage;