import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, useReducedMotion, useInView } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUp, Bell, BookOpen, Brain, Check, ChevronRight, CircleHelp, CloudSun,
  Compass, Heart, Leaf, LockKeyhole, Menu, MessageCircle, Moon, Play, Plus,
  Sparkles, Star, Sun, Target, Trophy, UserRound, X, Zap, Search, Filter,
  Settings, Volume2, VolumeX, Award, Clock, TrendingUp, Smile, ThumbsUp,
  Coffee, Sunrise, Sunset, CloudMoon, Mail
} from "lucide-react";
import "./styles.css";
import ActivityRunner from "./components/activities/ActivityRunner.jsx";
import GameLibrary from "./components/games/GameLibrary.jsx";
import { findChatQuestion } from "./data/chatQuestionBank.js";
import { bookletActivities } from "./data/bookletActivities.js";

const heroImage = "/assets/calm-bear-hero.png";
const activityImage = "/assets/breathing-bubble.png";

const activities = [
  { id: "breathing", title: "Breathing Bubble", hindi: "Saans ka bubble", tag: "Stress reset", icon: "◌", accent: "mint", minutes: 2, description: "Follow the bubble and let your exhale get a little longer.", focus: "slower breathing and arousal regulation", image: activityImage, category: "Stress" },
  { id: "traffic", title: "Calm Traffic Light", hindi: "Gusse ka pause", tag: "Anger", icon: "◉", accent: "coral", minutes: 3, description: "Stop, breathe, then choose what you want to say.", focus: "pause and response control", category: "Feelings" },
  { id: "senses", title: "5-4-3-2-1 Quest", hindi: "Grounding hunt", tag: "Overthinking", icon: "✦", accent: "sky", minutes: 3, description: "Bring attention back to what is around you right now.", focus: "present-moment grounding", category: "Stress" },
  { id: "mood", title: "Mood Mirror", hindi: "Mann ka aaina", tag: "Feelings", icon: "☻", accent: "yellow", minutes: 2, description: "Name the feeling before you try to change it.", focus: "emotional awareness", category: "Feelings" },
  { id: "thoughts", title: "Thought Detective", hindi: "Soch ki jaanch", tag: "Anxiety", icon: "⌕", accent: "lavender", minutes: 4, description: "Sort a thought into fact, fear, assumption, or help.", focus: "cognitive reframing", category: "Focus" },
  { id: "body", title: "Body Scan Journey", hindi: "Body reset", tag: "Tension", icon: "✧", accent: "peach", minutes: 5, description: "Find where your body is holding on and soften one place.", focus: "body awareness", category: "Stress" },
  { id: "sleep", title: "Sleep Reset Lab", hindi: "Neend ki taiyari", tag: "Sleep", icon: "☾", accent: "night", minutes: 4, description: "Build a gentle wind-down ritual for tonight.", focus: "sleep rhythm support", category: "Sleep" },
  { id: "nature", title: "Mindful Nature Hunt", hindi: "Nature walk", tag: "Energy", icon: "❋", accent: "green", minutes: 10, description: "Find five small details that make the world feel real.", focus: "gentle movement and attention", category: "Energy" },
  { id: "connection", title: "Connection Quest", hindi: "Kisi ko yaad karo", tag: "Loneliness", icon: "♡", accent: "rose", minutes: 5, description: "Choose one safe, low-pressure way to reach out.", focus: "social support", category: "Connection" },
  { id: "focus", title: "Focus Forest", hindi: "Dhyaan ka jungle", tag: "Focus", icon: "⌁", accent: "teal", minutes: 10, description: "Grow a tiny forest with one focused work session.", focus: "attention and task completion", category: "Focus" },
  { id: "kindness", title: "Kindness Chain", hindi: "Achchai ki chain", tag: "Connection", icon: "✿", accent: "pink", minutes: 3, description: "Turn one kind act into a small ripple.", focus: "positive social behaviour", category: "Connection" },
  { id: "problem", title: "Problem-Solving Path", hindi: "Agla chhota step", tag: "Pressure", icon: "↗", accent: "orange", minutes: 5, description: "Move from a big worry to one doable next step.", focus: "coping and planning", category: "Focus" },
  ...bookletActivities
];

const filterCategories = ["All", "Stress", "Sleep", "Focus", "Connection", "Feelings", "Energy", "Active Games"];

const chatCopy = {
  english: {
    welcome: "Hi there. I'm here to listen. What's been taking up space in your mind today?",
    here: "here with you",
    suggestions: ["I feel stressed", "I cannot sleep", "I am overthinking", "I cannot focus"],
    placeholder: "Tell Innervelle what's going on...",
    tryActivity: "Try this activity",
    typing: "Innervelle is thinking...",
    generic: () => "I hear you. Let's slow this down for a moment. What part feels hardest right now?",
    optionalActivity: "Optional activity",
    disclaimer: "Innervelle offers general wellness support, not diagnosis or medical care."
  },
  hindi: {
    welcome: "नमस्ते। मैं आपकी बात सुनने के लिए यहाँ हूँ। आज आपके मन में क्या चल रहा है?",
    here: "आपके साथ",
    suggestions: ["मैं तनाव में हूँ", "मुझे नींद नहीं आ रही", "मैं बहुत सोच रहा हूँ", "मेरा ध्यान नहीं लग रहा"],
    placeholder: "Innervelle को बताइए कि आप कैसा महसूस कर रहे हैं...",
    tryActivity: "यह गतिविधि आज़माएँ",
    typing: "Innervelle सोच रहा है...",
    generic: () => "मैं आपकी बात समझ रहा हूँ। आइए इस पल को थोड़ा धीमा करें। अभी सबसे मुश्किल हिस्सा आपको क्या लग रहा है?",
    optionalActivity: "वैकल्पिक गतिविधि",
    disclaimer: "Innervelle सामान्य wellness सहायता देता है, diagnosis या medical care नहीं।"
  },
  hinglish: {
    welcome: "Hi yaar. Main yahan sunne ke liye hoon. Aaj tumhare mind mein kya chal raha hai?",
    here: "here with you",
    suggestions: ["Mujhe stress hai", "Neend nahi aa rahi", "Main overthink kar raha hoon", "Mera focus nahi ban raha"],
    placeholder: "Innervelle ko batao kya chal raha hai...",
    tryActivity: "Try this activity",
    typing: "Innervelle soch raha hai...",
    generic: () => "Main samajh raha hoon. Is moment ko thoda slow karte hain. Abhi sabse difficult part kya lag raha hai?",
    optionalActivity: "Optional activity",
    disclaimer: "Innervelle general wellness support deta hai, diagnosis ya medical care nahi."
  }
};

const questionResponse = (question, language) => {
  const lines = {
    dopamine: {
      english: "A tiny, playful action can give your brain a sense of momentum.",
      hindi: "एक छोटा और मज़ेदार कदम आपके दिमाग को आगे बढ़ने का एहसास दे सकता है।",
      hinglish: "Ek chhota, playful action tumhare brain ko momentum ka feeling de sakta hai।"
    },
    serotonin: {
      english: "A gentle way to explore that is to notice what brings you steadiness, comfort, or a small lift.",
      hindi: "इसे समझने का एक आसान तरीका है कि आप देखें कौन-सी चीज़ आपको स्थिरता, आराम या थोड़ी खुशी देती है।",
      hinglish: "Isse explore karne ka gentle way hai notice karna ki kya tumhe steadiness, comfort ya thodi khushi deta hai।"
    },
    oxytocin: {
      english: "Connection can feel different for everyone, so your sense of safety and consent comes first.",
      hindi: "हर व्यक्ति के लिए जुड़ाव अलग महसूस हो सकता है, इसलिए आपकी सुरक्षा और सहमति सबसे पहले आती है।",
      hinglish: "Connection sabke liye different feel ho sakta hai, isliye safety aur consent sabse pehle aate hain।"
    }
  };
  const copy = chatCopy[language] || chatCopy.hinglish;
  const line = lines[question.category]?.[language] || lines[question.category]?.hinglish || lines.serotonin.hinglish;
  const context = {
    english: "That is a reflection question from your wellbeing set. Think of one recent, real example instead of searching for a perfect yes-or-no answer.",
    hindi: "यह आपके wellbeing set का एक आत्म-चिंतन वाला सवाल है। सही हाँ या ना ढूँढने के बजाय अपने हाल के किसी वास्तविक अनुभव के बारे में सोचें।",
    hinglish: "Yeh tumhare wellbeing set ka reflection question hai. Perfect yes-or-no answer dhoondhne ke bajay apne recent real experience ke baare mein socho।"
  };
  const ending = {
    english: "There is no perfect answer here. Take a breath, answer in your own words, and choose one small next step that feels safe and doable.",
    hindi: "यहाँ कोई सही या गलत जवाब नहीं है। एक गहरी साँस लें, अपने शब्दों में जवाब दें और एक छोटा, सुरक्षित अगला कदम चुनें।",
    hinglish: "Iska koi perfect answer nahi hai. Ek slow breath lo, apne words mein jawab do, aur ek chhota, safe next step choose karo।"
  };
  return `${context[language] || context.hinglish} ${line} ${ending[language] || ending.hinglish}`;
};

const concerns = [
  ["Stress", "Mujhe stress hai", "breathing"], ["Sleep", "Neend nahi aa rahi", "sleep"],
  ["Anxiety", "Main overthink kar raha hoon", "senses"], ["Anger", "Mujhe gussa aa raha hai", "traffic"],
  ["Low mood", "Aaj low feel ho raha hai", "mood"], ["Focus", "Mera focus nahi ban raha", "focus"]
];

const challengeDays = [
  ["Three slow breaths", "Breathe with the bubble for one minute.", "breathing"],
  ["Mindful walk", "Notice three things you usually walk past.", "nature"],
  ["Gratitude note", "Write one small thing that held you today.", "kindness"],
  ["Outdoor meal", "Take one meal outside or near a window.", "nature"],
  ["Name the feeling", "Choose a word for how you feel right now.", "mood"],
  ["Screen-free pause", "Put your phone down for five minutes.", "focus"],
  ["Kindness action", "Do one thoughtful thing without announcing it.", "kindness"]
];

const quizQuestions = [
  { q: "Which colour is Innervelle's little leaf?", options: ["Sage green", "Sky blue", "Coral"], answer: "Sage green" },
  { q: "When a friend is sad, what is a kind first step?", options: ["Listen", "Laugh", "Ignore"], answer: "Listen" },
  { q: "If your mind is racing, what can you try first?", options: ["Pause and breathe", "Shout", "Skip every feeling"], answer: "Pause and breathe" },
  { q: "What does the 5-4-3-2-1 technique help with?", options: ["Grounding in the present", "Running faster", "Counting sheep"], answer: "Grounding in the present" },
  { q: "How long is the Breathing Bubble activity?", options: ["2 minutes", "10 minutes", "30 minutes"], answer: "2 minutes" },
  { q: "What is one good habit before sleep?", options: ["Dim the lights", "Drink coffee", "Watch action movies"], answer: "Dim the lights" },
  { q: "What does 'connection' mean in wellness?", options: ["Reaching out to others", "WiFi signal", "Phone battery"], answer: "Reaching out to others" },
  { q: "Which is a sign you might need a pause?", options: ["Feeling overwhelmed", "Feeling bored", "Feeling hungry"], answer: "Feeling overwhelmed" }
];

const wellnessTips = [
  "Take three slow breaths before checking your phone in the morning.",
  "Drink a glass of water when you first feel tired.",
  "Step outside for two minutes — sunlight helps reset your mood.",
  "Name one thing you are grateful for right now.",
  "Stretch your shoulders up, back, and down. Release.",
  "Put your hand on your chest. You are here. That's enough.",
  "Write down one worry — getting it out of your head helps.",
  "Call or text someone you haven't spoken to in a while."
];

const testimonials = [
  { name: "Riya", text: "Innervelle helped me build a breathing habit I actually stick to. It feels like a tiny pause for my brain.", avatar: "R" },
  { name: "Arjun", text: "The Hinglish chat feels so natural. Like talking to a thoughtful companion who gets it.", avatar: "A" },
  { name: "Maya", text: "I sleep better since I started the 30-day challenge. The experience feels beautifully calm.", avatar: "M" },
  { name: "Sam", text: "The activities are short enough that I never feel overwhelmed. Perfect for busy days.", avatar: "S" }
];

/* ─── Particle Background ─── */
function ParticleBackground() {
  const particles = useMemo(() =>
    Array.from({ length: 35 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 1.5,
      duration: Math.random() * 12 + 8,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.5 + 0.15,
    })), []);

  return (
    <div className="particle-background" aria-hidden="true">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -30, 0, 20, 0],
            x: [0, 15, -10, 5, 0],
            opacity: [p.opacity, p.opacity * 1.8, p.opacity, p.opacity * 0.6, p.opacity],
            scale: [1, 1.3, 0.9, 1.1, 1],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Animated Counter ─── */
function AnimatedCounter({ target, suffix = "", duration = 2 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

/* ─── Animated SVG Progress Ring ─── */
function ProgressRing({ progress, size = 140, strokeWidth = 10 }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="svg-progress-ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--border)" strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none" stroke="var(--accent)" strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-label">
        <strong>{progress}%</strong>
        <span>complete</span>
      </div>
    </div>
  );
}

/* ─── Confetti Effect ─── */
function ConfettiEffect({ active }) {
  const confetti = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      color: ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#DDA0DD", "#F7DC6F"][i % 7],
      delay: Math.random() * 0.5,
      rotation: Math.random() * 360,
    })), []);

  if (!active) return null;

  return (
    <div className="confetti-container" aria-hidden="true">
      {confetti.map((c) => (
        <motion.div
          key={c.id}
          className="confetti-piece"
          style={{ left: `${c.x}%`, background: c.color }}
          initial={{ y: -20, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ y: 400, opacity: 0, rotate: c.rotation + 720, scale: 0.3 }}
          transition={{ duration: 2.5, delay: c.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

/* ─── Scroll-triggered Section Wrapper ─── */
function ScrollSection({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.6, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Typing Indicator ─── */
function TypingIndicator({ label = "Innervelle is thinking..." }) {
  return (
    <div className="typing-indicator">
      <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0 }} />
      <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.2 }} />
      <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }} />
      <small>{label}</small>
    </div>
  );
}

/* ─── Scroll To Top Button ─── */
function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          className="scroll-to-top"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
        >
          <ArrowUp size={20} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ─── Notification Bell ─── */
function NotificationBell({ count = 0 }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="notification-bell">
      <button onClick={() => setOpen(!open)} aria-label="Notifications">
        <Bell size={18} />
        {count > 0 && <span className="bell-badge">{count}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="notification-dropdown"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
          >
            <p className="notif-title">Notifications</p>
            {count > 0 ? (
              <>
                <div className="notif-item"><Sparkles size={14} /> New activity unlocked!</div>
                <div className="notif-item"><Heart size={14} /> Your calm streak is growing</div>
              </>
            ) : (
              <div className="notif-item empty">All caught up ✦</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function App() {
  const reduceMotion = useReducedMotion();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("calmbear-user") || "null"));
  const [page, setPage] = useState(user ? "dashboard" : "home");
  const [previousPage, setPreviousPage] = useState(null);
  const [authMode, setAuthMode] = useState("signup");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeActivity, setActiveActivity] = useState(null);
  const [completed, setCompleted] = useState(() => JSON.parse(localStorage.getItem("calmbear-completed") || "[]"));
  const [chat, setChat] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [language, setLanguage] = useState(() => localStorage.getItem("innervelle-language") || "hinglish");
  const [mood, setMood] = useState(3);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [toast, setToast] = useState("");
  const [quizScore, setQuizScore] = useState(0);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    localStorage.setItem("innervelle-language", language);
  }, [language]);

  const motionProps = reduceMotion ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45 } };
  const displayName = user?.name || "friend";
  const progress = Math.min(100, Math.round((completed.length / activities.length) * 100));
  const selectedActivity = activities.find((a) => a.id === activeActivity);

  const notify = (message) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };

  const navigate = (next) => { if (next !== page) setPreviousPage(page); setPage(next); setMobileOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const goBack = () => { const target = previousPage || (user ? "dashboard" : "home"); setPreviousPage(null); setPage(target); setMobileOpen(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const handleAuth = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const profile = { name: form.get("name") || "Calm Explorer", email: form.get("email"), language: "hinglish", ageGroup: "adult", goals: ["stress", "sleep"], mood: 3, stress: 4 };
    localStorage.setItem("calmbear-user", JSON.stringify(profile));
    setUser(profile); setPage("onboarding"); notify("Welcome to your calm space");
  };

  const logout = () => { localStorage.removeItem("calmbear-user"); setUser(null); setChat([]); setPage("home"); notify("You've been signed out"); };

  const completeActivity = (id) => {
    const activityId = typeof id === "object" ? id.activityId : id;
    if (!completed.includes(activityId)) {
      const next = [...completed, activityId]; setCompleted(next); localStorage.setItem("calmbear-completed", JSON.stringify(next));
    }
    setActiveActivity(null); notify("Activity saved. You showed up for yourself.");
  };

  const sendChat = (text = chatInput) => {
    const value = text.trim(); if (!value) return;
    const lower = value.toLowerCase();
    const matchedQuestion = findChatQuestion(value);
    let activity = activities[0];
    if (lower.includes("sleep") || lower.includes("neend") || lower.includes("tired")) activity = activities.find((a) => a.id === "sleep");
    else if (lower.includes("anger") || lower.includes("gussa")) activity = activities.find((a) => a.id === "traffic");
    else if (lower.includes("focus") || lower.includes("padh")) activity = activities.find((a) => a.id === "focus");
    else if (lower.includes("lonely") || lower.includes("akela")) activity = activities.find((a) => a.id === "connection");
    else if (lower.includes("anx") || lower.includes("overthink")) activity = activities.find((a) => a.id === "senses");
    const copy = chatCopy[language] || chatCopy.hinglish;
    const reply = matchedQuestion ? questionResponse(matchedQuestion, language) : copy.generic(activity);
    setChat((items) => [...items, { role: "user", text: value }]);
    setChatInput("");
    setIsTyping(true);
    window.setTimeout(() => {
      setChat((items) => [...items, { role: "bear", text: reply, activity: activity.id }]);
      setIsTyping(false);
    }, 1200);
  };

  /* Smooth scroll behavior */
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
  }, []);

  const pageTransition = reduceMotion ? {} : {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -30 },
    transition: { duration: 0.35, ease: "easeInOut" }
  };

  return <div className="app-shell">
    <Header user={user} page={page} navigate={navigate} goBack={goBack} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} logout={logout} completed={completed} />
    <main>
      <AnimatePresence mode="wait">
        {page === "home" && <motion.div key="home" {...pageTransition}><Home navigate={navigate} motionProps={motionProps} /></motion.div>}
        {page === "auth" && <motion.div key="auth" {...pageTransition}><Auth mode={authMode} setMode={setAuthMode} handleAuth={handleAuth} motionProps={motionProps} /></motion.div>}
        {page === "onboarding" && <motion.div key="onboarding" {...pageTransition}><Onboarding user={user} setUser={setUser} navigate={navigate} motionProps={motionProps} /></motion.div>}
        {page === "dashboard" && <motion.div key="dashboard" {...pageTransition}><Dashboard user={user} navigate={navigate} completed={completed} progress={progress} motionProps={motionProps} setActiveActivity={setActiveActivity} mood={mood} setMood={setMood} /></motion.div>}
        {page === "chat" && <motion.div key="chat" {...pageTransition}><Chat language={language} setLanguage={setLanguage} chat={chat} chatInput={chatInput} setChatInput={setChatInput} sendChat={sendChat} setActiveActivity={setActiveActivity} motionProps={motionProps} isTyping={isTyping} /></motion.div>}
        {page === "activities" && <motion.div key="activities" {...pageTransition}><Activities completed={completed} setActiveActivity={setActiveActivity} motionProps={motionProps} /></motion.div>}
        {page === "games" && <motion.div key="games" {...pageTransition}><Games motionProps={motionProps} reduceMotion={reduceMotion} /></motion.div>}
        {page === "challenge" && <motion.div key="challenge" {...pageTransition}><Challenge completed={completed} setActiveActivity={setActiveActivity} motionProps={motionProps} /></motion.div>}
        {page === "progress" && <motion.div key="progress" {...pageTransition}><Progress completed={completed} progress={progress} navigate={navigate} motionProps={motionProps} /></motion.div>}
        {page === "profile" && <motion.div key="profile" {...pageTransition}><Profile user={user} language={language} setLanguage={setLanguage} logout={logout} motionProps={motionProps} completed={completed} /></motion.div>}
        {page === "quiz" && <motion.div key="quiz" {...pageTransition}><Quiz index={quizIndex} setIndex={setQuizIndex} answer={quizAnswer} setAnswer={setQuizAnswer} motionProps={motionProps} score={quizScore} setScore={setQuizScore} /></motion.div>}
      </AnimatePresence>
    </main>
    <AnimatePresence>{selectedActivity && <ActivityRunner activity={selectedActivity} complete={completeActivity} close={() => setActiveActivity(null)} reduceMotion={reduceMotion} language={language} />}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 }}>{toast}</motion.div>}</AnimatePresence>
    <ScrollToTopButton />
    <Footer navigate={navigate} user={user} />
  </div>;
}

/* ─── HEADER ─── */
function Header({ user, page, navigate, goBack, mobileOpen, setMobileOpen, logout, completed }) {
  const links = user ? [["dashboard", "Home"], ["chat", "Chat"], ["activities", "Activities"], ["games", "Games"], ["challenge", "Challenge"], ["progress", "Progress"]] : [];

  return <header className="site-header">
    <button className="brand" onClick={() => navigate(user ? "dashboard" : "home")}>
      <motion.span className="brand-mark" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>✦</motion.span>
      <span>innervelle</span>
    </button>
    <div className="header-page-actions" aria-label="Page navigation">
      {page !== "home" && <button className="header-page-button" onClick={goBack}><ArrowLeft size={15} /> <span>Back</span></button>}
      <button className={page === "home" ? "header-page-button active" : "header-page-button"} onClick={() => navigate("home")}>Home</button>
    </div>
    {user && <>
      <nav className={mobileOpen ? "nav-links open" : "nav-links"}>
        {links.map(([id, label]) => <button key={id} className={page === id ? "active" : ""} onClick={() => navigate(id)}>{label}</button>)}
        <button onClick={() => navigate("quiz")}>Learn</button>
        <button onClick={() => navigate("profile")}>Profile</button>
      </nav>
      <NotificationBell count={completed.length > 0 ? 2 : 0} />
      <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
        <AnimatePresence mode="wait">
          {mobileOpen
            ? <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X /></motion.div>
            : <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Menu /></motion.div>
          }
        </AnimatePresence>
      </button>
      <div className="header-profile" onClick={() => navigate("profile")}>
        <span className="avatar">{user.name?.[0] || "C"}</span>
        <span>{user.name?.split(" ")[0] || "You"}</span>
      </div>
    </>}
    {!user && <button className="header-login" onClick={() => navigate("auth")}>Sign in <ArrowRight size={16} /></button>}
  </header>;
}

/* ─── HOME PAGE ─── */
function Home({ navigate, motionProps }) {
  const [testimonialIndex, setTestimonialIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return <div className="page home-page" {...motionProps}>
    {/* Hero Section with Particles */}
    <section className="hero" style={{ position: "relative", overflow: "hidden" }}>
      <ParticleBackground />
      <div className="hero-copy">
        <motion.p className="eyebrow" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <span className="eyebrow-dot" /> A softer way to feel better
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
          Make room for <em>calm.</em>
        </motion.h1>
        <motion.p className="hero-lede" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          Meet Innervelle, your calm wellness companion for stress, sleep, focus and the moments when life feels like a lot.
        </motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
          <button className="button primary" onClick={() => navigate("auth")}>Find your calm <ArrowRight size={17} /></button>
          <button className="button text-button" onClick={() => navigate("activities")}>Explore activities <ChevronRight size={17} /></button>
        </motion.div>
        <div className="hero-note"><span className="mini-avatars"><i>R</i><i>A</i><i>M</i></span><span>Small steps, made personal.</span></div>
      </div>
      <div className="hero-art">
        <motion.div className="sun-orb" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} />
        <div className="hero-image-wrap"><img src={heroImage} alt="Innervelle wellness companion sitting beside a plant" /></div>
        <motion.div className="floating-note note-one" animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <span className="note-icon">☼</span><div><strong>Take a breath</strong><small>2 min reset</small></div>
        </motion.div>
        <motion.div className="floating-note note-two" animate={{ y: [0, 8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}>
          <span className="note-icon">✓</span><div><strong>Today's win</strong><small>Showing up</small></div>
        </motion.div>
      </div>
    </section>

    {/* Animated Proof Numbers */}
    <ScrollSection className="home-proof">
      <div><span className="proof-number"><AnimatedCounter target={12} /></span><span>gentle ways to reset</span></div>
      <div><span className="proof-number"><AnimatedCounter target={3} duration={1} /></span><span>languages, one warm voice</span></div>
      <div><span className="proof-number"><AnimatedCounter target={30} /></span><span>days of tiny calm moments</span></div>
    </ScrollSection>

    {/* How it Works */}
    <ScrollSection className="home-intro">
      <div><p className="eyebrow">HOW IT WORKS</p><h2>Feel it. Name it. <em>Shift it.</em></h2></div>
      <p>Start with whatever is on your mind. Innervelle listens without judgement, then gives you one small, doable next step.</p>
    </ScrollSection>

    <div className="feature-row">
      {[
        { icon: <MessageCircle />, title: "Tell Innervelle", body: "Chat in English, Hindi or Hinglish. Say it exactly how it feels." },
        { icon: <Sparkles />, title: "Get a tiny plan", body: "A personalised activity appears, matched to your mood and your time." },
        { icon: <Trophy />, title: "See your progress", body: "Collect calm moments, build a streak and keep the wins that matter." },
      ].map((f, i) => (
        <ScrollSection key={f.title} delay={i * 0.15}>
          <Feature icon={f.icon} title={f.title} body={f.body} />
        </ScrollSection>
      ))}
    </div>

    {/* Why Innervelle Section */}
    <ScrollSection className="why-calmbear-section">
      <p className="eyebrow">WHY INNERVELLE?</p>
      <h2>Built with <em>care</em>, not pressure.</h2>
      <div className="why-grid">
        {[
          { icon: <Heart size={28} />, title: "Judgement-free", body: "No scores, no streaks that shame. Just gentle invitations." },
          { icon: <Sparkles size={28} />, title: "Personalised", body: "Activities matched to your feelings, your time, and your language." },
          { icon: <LockKeyhole size={28} />, title: "Private", body: "Everything stays in your browser. Your calm space is yours alone." },
          { icon: <Zap size={28} />, title: "Instant", body: "Two-minute activities for the moments you need them most." },
        ].map((item, i) => (
          <motion.div
            key={item.title}
            className="why-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
          >
            <span className="why-icon">{item.icon}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </motion.div>
        ))}
      </div>
    </ScrollSection>

    {/* Testimonials Carousel */}
    <ScrollSection className="testimonials-section">
      <p className="eyebrow">WHAT PEOPLE SAY</p>
      <h2>Little stories of <em>calm.</em></h2>
      <div className="testimonial-carousel">
        <AnimatePresence mode="wait">
          <motion.div
            key={testimonialIndex}
            className="testimonial-card"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.4 }}
          >
            <div className="testimonial-avatar">{testimonials[testimonialIndex].avatar}</div>
            <p className="testimonial-text">"{testimonials[testimonialIndex].text}"</p>
            <span className="testimonial-name">— {testimonials[testimonialIndex].name}</span>
          </motion.div>
        </AnimatePresence>
        <div className="carousel-dots">
          {testimonials.map((_, i) => (
            <button
              key={i}
              className={`carousel-dot ${i === testimonialIndex ? "active" : ""}`}
              onClick={() => setTestimonialIndex(i)}
              aria-label={`Testimonial ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </ScrollSection>

    {/* Footer */}
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <span className="brand-mark">✦</span>
          <span>calm<strong>bear</strong></span>
          <p>A softer way to feel better.</p>
        </div>
        <div className="footer-links">
          <div className="footer-column">
            <h4>Explore</h4>
            <button onClick={() => navigate("activities")}>Activities</button>
            <button onClick={() => navigate("auth")}>Sign Up</button>
          </div>
          <div className="footer-column">
            <h4>Resources</h4>
            <button>About</button>
            <button>Privacy</button>
          </div>
          <div className="footer-column">
            <h4>Stay connected</h4>
            <div className="footer-social">
              <button aria-label="Twitter">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
              </button>
              <button aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </button>
              <button aria-label="Github">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
              </button>
            </div>
          </div>
        </div>
        <div className="footer-newsletter">
          <h4>Get gentle reminders</h4>
          <p>One calm tip, once a week. No spam.</p>
          <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="your@email.com" />
            <button className="button primary"><Mail size={16} /></button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Innervelle. Made with care.</span>
      </div>
    </footer>
  </div>;
}

function Feature({ icon, title, body }) { return <div className="feature"><span className="feature-icon">{icon}</span><h3>{title}</h3><p>{body}</p></div> }

/* ─── AUTH ─── */
function Auth({ mode, setMode, handleAuth, motionProps }) { return <div className="page centered-page" {...motionProps}><div className="auth-panel"><div className="auth-aside"><span className="aside-symbol">✦</span><h1>A little more room to breathe.</h1><p>Set up your Innervelle space and let your preferences guide a more personal wellness experience.</p><div className="aside-quote">"You don't have to solve everything today."</div></div><div className="auth-form"><div className="form-top"><span className="eyebrow">YOUR INNERVELLE SPACE</span><h2>{mode === "signup" ? "Welcome in." : "Good to see you."}</h2><p>{mode === "signup" ? "Create a profile in under a minute." : "Pick up where you left off."}</p></div><form onSubmit={handleAuth}>{mode === "signup" && <label>Name<input name="name" placeholder="What should we call you?" required /></label>}<label>Email<input type="email" name="email" placeholder="you@example.com" required /></label><label>Password<input type="password" name="password" placeholder="At least 6 characters" minLength="6" required /></label><label className="consent"><input type="checkbox" required /><span>I agree to the wellness and privacy guidelines.</span></label><button className="button primary full">{mode === "signup" ? "Create my space" : "Sign in"}<ArrowRight size={17} /></button></form><button className="switch-auth" onClick={() => setMode(mode === "signup" ? "login" : "signup")}>{mode === "signup" ? "Already have a space? Sign in" : "New here? Create an account"}</button><p className="legal-note"><LockKeyhole size={13} /> Your demo profile stays in this browser.</p></div></div></div> }

/* ─── ONBOARDING ─── */
function Onboarding({ user, setUser, navigate, motionProps }) { const [step, setStep] = useState(0); const [goal, setGoal] = useState("stress"); const steps = [{ title: `Nice to meet you, ${user?.name?.split(" ")[0] || "friend"}.`, body: "Let's make your calm space feel like yours.", content: <div className="onboard-options"><span className="soft-chip selected">✦ Warm, private and personal</span><span className="soft-chip">No diagnosis</span><span className="soft-chip">No pressure</span></div> }, { title: "What would you like support with?", body: "Pick one to start. You can change this anytime.", content: <div className="goal-grid">{[["stress", "Feeling stressed", "〰"], ["sleep", "Better sleep", "☾"], ["focus", "More focus", "⌁"], ["confidence", "Confidence", "↗"]].map(([id, label, icon]) => <button className={goal === id ? "goal-card selected" : "goal-card"} onClick={() => setGoal(id)} key={id}><span>{icon}</span>{label}</button>)}</div> }, { title: "How are you feeling today?", body: "There is no right answer. This is just a starting point.", content: <div className="mood-scale">{[1, 2, 3, 4, 5].map((n) => <button className={n === 3 ? "mood-choice selected" : "mood-choice"} key={n}><span>{["low", "a little low", "okay", "good", "bright"][n - 1]}</span><b>{n}</b></button>)}</div> }]; const current = steps[step]; const next = () => { if (step < steps.length - 1) setStep(step + 1); else { const nextUser = { ...user, goals: [goal], mood: 3, stress: 4 }; localStorage.setItem("calmbear-user", JSON.stringify(nextUser)); setUser(nextUser); navigate("dashboard"); } }; return <div className="page centered-page" {...motionProps}><div className="onboarding-card"><div className="onboard-progress"><span className="onboard-logo">✦</span><div>{steps.map((_, i) => <i className={i <= step ? "filled" : ""} key={i} />)}</div><span>{step + 1}/{steps.length}</span></div><div className="onboard-content"><span className="bear-greeting">◡̈</span><h1>{current.title}</h1><p>{current.body}</p>{current.content}</div><button className="button primary full" onClick={next}>{step === steps.length - 1 ? "Enter my calm space" : "Continue"}<ArrowRight size={17} /></button></div></div> }

/* ─── DASHBOARD ─── */
function Dashboard({ user, navigate, completed, progress, motionProps, setActiveActivity, mood, setMood }) {
  const recs = [activities.find((a) => a.id === "breathing"), activities.find((a) => a.id === "sleep"), activities.find((a) => a.id === "focus")];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return { text: "Good night", icon: <Moon size={22} />, period: "night" };
    if (hour < 12) return { text: "Good morning", icon: <Sunrise size={22} />, period: "morning" };
    if (hour < 17) return { text: "Good afternoon", icon: <Sun size={22} />, period: "afternoon" };
    if (hour < 21) return { text: "Good evening", icon: <Sunset size={22} />, period: "evening" };
    return { text: "Good night", icon: <CloudMoon size={22} />, period: "night" };
  };
  const greeting = getGreeting();

  const [tipIndex, setTipIndex] = useState(() => Math.floor(Math.random() * wellnessTips.length));
  useEffect(() => {
    const timer = setInterval(() => setTipIndex((prev) => (prev + 1) % wellnessTips.length), 8000);
    return () => clearInterval(timer);
  }, []);

  const moodEmojis = ["😔", "😐", "🙂", "😊", "🌟"];
  const [moodAnimKey, setMoodAnimKey] = useState(0);

  return <div className="page app-page" {...motionProps}>
    <section className="dashboard-greeting">
      <div>
        <p className="eyebrow">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</p>
        <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          {greeting.text}, {user?.name?.split(" ")[0] || "friend"} <motion.span animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }}>{greeting.icon}</motion.span>
        </motion.h1>
        <p className="subtle">A small check-in before you get on with your day.</p>
      </div>
      <div className="mood-check">
        <span>How are you feeling?</span>
        <div>
          {moodEmojis.map((face, i) => (
            <motion.button
              className={mood === i + 1 ? "selected" : ""}
              key={i}
              onClick={() => { setMood(i + 1); setMoodAnimKey((k) => k + 1); }}
              whileHover={{ scale: 1.3 }}
              whileTap={{ scale: 0.9 }}
            >
              <motion.span
                key={`${i}-${moodAnimKey}`}
                animate={mood === i + 1 ? { scale: [1, 1.4, 1] } : {}}
                transition={{ duration: 0.3 }}
                style={{ fontSize: "1.5rem" }}
              >
                {face}
              </motion.span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>

    <section className="dashboard-grid">
      <div className="main-column">
        {/* Daily Tip Card */}
        <ScrollSection>
          <div className="daily-tip-card">
            <div className="tip-header">
              <Sparkles size={16} />
              <span className="eyebrow">DAILY TIP</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.p
                key={tipIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
              >
                {wellnessTips[tipIndex]}
              </motion.p>
            </AnimatePresence>
          </div>
        </ScrollSection>

        <div className="recommendation-card">
          <div className="rec-copy"><span className="eyebrow">FOR THIS MOMENT</span><h2>Let's make things a little <em>lighter.</em></h2><p>Based on your check-in, a two-minute breath could be a lovely place to start.</p><button className="button primary" onClick={() => setActiveActivity("breathing")}>Start a reset <Play size={15} fill="currentColor" /></button></div>
          <div className="rec-visual"><div className="rec-orbit orbit-one" /><div className="rec-orbit orbit-two" /><span className="rec-bear">◡̈</span><span className="rec-leaf">✦</span></div>
        </div>

        <div className="section-head"><div><p className="eyebrow">YOUR NEXT STEPS</p><h2>Choose what feels right</h2></div><button className="link-button" onClick={() => navigate("activities")}>See all <ArrowRight size={14} /></button></div>
        <div className="mini-activity-grid">
          {recs.map((a, i) => (
            <ScrollSection key={a.id} delay={i * 0.1}>
              <ActivityCard activity={a} completed={completed.includes(a.id)} onClick={() => setActiveActivity(a.id)} compact />
            </ScrollSection>
          ))}
        </div>
      </div>
      <aside className="side-column">
        <div className="progress-card">
          <div className="progress-card-top"><span className="eyebrow">YOUR CALM STREAK</span><span className="streak-icon">✦</span></div>
          <ProgressRing progress={progress} size={100} strokeWidth={8} />
          <p>Every small step counts. You've completed {completed.length} of {activities.length} activities.</p>
          <button className="button pale full" onClick={() => navigate("progress")}>View progress <ChevronRight size={15} /></button>
        </div>
        <div className="journal-card"><div className="journal-icon"><BookOpen size={18} /></div><p className="eyebrow">REFLECTION JOURNAL</p><h3>What is one thing you need less of today?</h3><button className="link-button" onClick={() => navigate("chat")}>Write a note <ArrowRight size={14} /></button></div>
      </aside>
    </section>
  </div>;
}

/* ─── ACTIVITIES PAGE ─── */
function Activities({ completed, setActiveActivity, motionProps }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const filtered = useMemo(() => {
    let result = activities;
    if (activeFilter !== "All") result = result.filter((a) => a.category === activeFilter);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((a) =>
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.tag.toLowerCase().includes(q)
      );
    }
    return result;
  }, [activeFilter, searchQuery]);

  const featuredActivity = activities.find((a) => a.id === "breathing");

  return <div className="page app-page" {...motionProps}>
    <PageIntro eyebrow="ACTIVITY LIBRARY" title={<>Small games for <em>real moments.</em></>} body="Pick the feeling that feels closest, or browse the full library. There is no perfect way to do an activity."/>

    {/* Featured Activity Banner */}
    <ScrollSection>
      <motion.div
        className="featured-activity-banner"
        whileHover={{ scale: 1.01 }}
        onClick={() => setActiveActivity(featuredActivity.id)}
        style={{ cursor: "pointer" }}
      >
        <div className="featured-badge"><Star size={14} /> Featured</div>
        <div className="featured-content">
          <h3>{featuredActivity.title}</h3>
          <p>{featuredActivity.description}</p>
          <span className="featured-cta">Try it now <ArrowRight size={14} /></span>
        </div>
        <div className="featured-visual">
          <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }}>{featuredActivity.icon}</motion.span>
        </div>
      </motion.div>
    </ScrollSection>

    {/* Search Bar */}
    <motion.div
      className={`search-bar ${searchFocused ? "focused" : ""}`}
      animate={{ width: searchFocused ? "100%" : "100%" }}
    >
      <Search size={18} />
      <input
        type="text"
        placeholder="Search activities..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
      />
      <AnimatePresence>
        {searchQuery && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setSearchQuery("")}
            aria-label="Clear search"
          >
            <X size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>

    {/* Filter Row */}
    <div className="filter-row">
      {filterCategories.map((cat) => (
        <motion.button
          key={cat}
          className={`filter ${activeFilter === cat ? "active" : ""}`}
          onClick={() => setActiveFilter(cat)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {cat === "All" ? "All activities" : cat}
        </motion.button>
      ))}
    </div>

    {/* Activity Grid with Stagger */}
    <div className="activity-grid">
      <AnimatePresence mode="popLayout">
        {filtered.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.35, delay: i * 0.06 }}
            layout
          >
            <ActivityCard activity={a} completed={completed.includes(a.id)} onClick={() => setActiveActivity(a.id)} />
          </motion.div>
        ))}
      </AnimatePresence>
      {filtered.length === 0 && (
        <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Search size={40} />
          <p>No activities match your search. Try a different keyword.</p>
        </motion.div>
      )}
    </div>
  </div>;
}

function ActivityCard({ activity, completed, onClick, compact }) { return <motion.button className={`activity-card ${activity.accent} ${compact ? "compact" : ""}`} whileHover={{ y: -5 }} whileTap={{ scale: 0.98 }} onClick={onClick}><div className="activity-card-top"><span className="activity-icon">{activity.icon}</span><span className="duration">{activity.minutes} min</span></div>{activity.image ? <img className="activity-image" src={activity.image} alt="" /> : <div className="activity-illustration"><span>{activity.icon}</span><i /></div>}<div className="activity-content"><span className="activity-tag">{activity.tag}</span><h3>{activity.title}</h3><p>{activity.description}</p><span className="activity-action">{completed ? <><Check size={14} /> Completed</> : <>Try it <ArrowRight size={14} /></>}</span></div></motion.button> }

function Challenge({ completed, setActiveActivity, motionProps }) { return <div className="page app-page" {...motionProps}><PageIntro eyebrow="30 DAYS OF CALM" title={<>A tiny ritual, <em>every day.</em></>} body="No streak pressure. Just one small invitation to pause, notice and come back to yourself."/><section className="challenge-hero"><div><span className="day-pill">DAY 1 / 30</span><h2>Today, take three slow breaths.</h2><p>Let the bubble lead. You only need two minutes.</p><button className="button primary" onClick={() => setActiveActivity("breathing")}>Begin today <Play size={14} fill="currentColor" /></button></div><div className="challenge-orbit"><span>✦</span><i /><i /><i /></div></section><div className="section-head challenge-heading"><div><p className="eyebrow">THE JOURNEY</p><h2>30 gentle invitations</h2></div><span className="challenge-count">0 / 30 complete</span></div><div className="challenge-list">{challengeDays.map(([title, body, id], index) => <button className={`challenge-row ${index === 0 ? "today" : ""}`} key={title} onClick={() => setActiveActivity(id)}><span className="challenge-day">{String(index + 1).padStart(2, "0")}</span><span className="challenge-dot">{completed.includes(id) ? <Check size={14} /> : <span />}</span><span className="challenge-copy"><strong>{title}</strong><small>{body}</small></span><ChevronRight size={17} /></button>)}</div></div> }

/* ─── CHAT PAGE ─── */
function Chat({ language, setLanguage, chat, chatInput, setChatInput, sendChat, setActiveActivity, motionProps, isTyping }) {
  const chatBodyRef = useRef(null);
  const [reactions, setReactions] = useState({});
  const copy = chatCopy[language] || chatCopy.hinglish;

  // Smooth scroll to bottom on new messages
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTo({ top: chatBodyRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [chat, isTyping]);

  const toggleReaction = (messageIndex, emoji) => {
    setReactions((prev) => {
      const key = `${messageIndex}-${emoji}`;
      const next = { ...prev };
      if (next[key]) delete next[key];
      else next[key] = true;
      return next;
    });
  };

  return <div className="page app-page chat-page" {...motionProps}>
    <div className="chat-shell">
      <div className="chat-header">
        <div className="chat-person">
          <motion.div className="chat-avatar" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>◡̈</motion.div>
          <div><strong>Innervelle</strong><span><motion.i animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }} /> {copy.here}</span></div>
        </div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language"><option value="hinglish">Hinglish</option><option value="english">English</option><option value="hindi">हिन्दी</option></select>
      </div>
      <div className="chat-body" ref={chatBodyRef}>
        <div className="chat-welcome"><span>✦</span><p>{copy.welcome}</p></div>
        {chat.length === 0 && <div className="chat-suggestions">
          {copy.suggestions.map((suggestion) => <button key={suggestion} onClick={() => sendChat(suggestion)}>{suggestion}</button>)}
        </div>}
        <AnimatePresence>
          {chat.map((message, i) => (
            <motion.div
              className={`chat-message ${message.role}`}
              key={`${message.text}-${i}`}
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <span className="message-avatar">{message.role === "bear" ? "✦" : "You"}</span>
              <div>
                <p>{message.text}</p>
                {message.activity && <button className="inline-activity" onClick={() => setActiveActivity(message.activity)}>{copy.optionalActivity}: {copy.tryActivity} <ArrowRight size={14} /></button>}
                <div className="message-reactions">
                  {["❤️", "👍", "😊"].map((emoji) => (
                    <motion.button
                      key={emoji}
                      className={`reaction-btn ${reactions[`${i}-${emoji}`] ? "active" : ""}`}
                      onClick={() => toggleReaction(i, emoji)}
                      whileHover={{ scale: 1.3 }}
                      whileTap={{ scale: 0.8 }}
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div
            className="chat-message bear"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="message-avatar">✦</span>
            <div><TypingIndicator label={copy.typing} /></div>
          </motion.div>
        )}
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); sendChat(); }}>
        <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder={copy.placeholder} />
        <button aria-label="Send message"><ArrowRight size={18} /></button>
      </form>
      <p className="chat-disclaimer"><LockKeyhole size={12} /> {copy.disclaimer}</p>
    </div>
  </div>;
}

function ActivityModal({ activity, complete, close, reduceMotion }) { const [stage, setStage] = useState("intro"); const [reflection, setReflection] = useState(""); const [breath, setBreath] = useState(0); React.useEffect(() => { if (activity.id !== "breathing" || stage !== "active" || reduceMotion) return; const id = window.setInterval(() => setBreath((v) => (v + 1) % 4), 1700); return () => window.clearInterval(id); }, [activity.id, stage, reduceMotion]); return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><motion.div className="activity-modal" initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 18 }}><button className="modal-close" onClick={close} aria-label="Close activity"><X size={18} /></button>{stage === "intro" && <div className={`modal-intro ${activity.accent}`}><div className="modal-art">{activity.id === "breathing" ? <><div className="breath-orbit" /><div className="breath-orbit second" /><span>◡̈</span></> : <span>{activity.icon}</span>}</div><span className="activity-tag">{activity.tag} · {activity.minutes} min</span><h2>{activity.title}</h2><p>{activity.description}</p><div className="modal-focus"><Sparkles size={16} /><span>This supports <strong>{activity.focus}</strong>.</span></div><button className="button primary full" onClick={() => setStage("active")}>Start activity <ArrowRight size={16} /></button><button className="skip-button" onClick={close}>Maybe later</button></div>}{stage === "active" && <div className="modal-active"><span className="eyebrow">YOUR {activity.minutes}-MINUTE RESET</span><h2>{activity.id === "breathing" ? "Follow the bubble." : activity.title}</h2>{activity.id === "breathing" ? <div className="breathing-stage"><motion.div className="big-bubble" animate={reduceMotion ? {} : { scale: breath % 2 === 0 ? 1.32 : 0.82 }} transition={{ duration: 1.45, ease: "easeInOut" }}><span>{breath % 2 === 0 ? "inhale" : "exhale"}</span></motion.div><p>Let the exhale be soft. There is nowhere else to be for this minute.</p></div> : <div className="generic-stage"><div className="generic-icon">{activity.icon}</div><p>{activity.id === "sleep" ? "Put the steps in your mind: dim the light, put the phone away, choose a quiet ritual, then rest." : activity.id === "traffic" ? "Think of one recent moment. What would red, yellow and green look like there?" : activity.id === "senses" ? "Look around and name three things you can see. Let your attention land." : "Choose one tiny step that feels possible right now."}</p><div className="choice-row"><button>Pause</button><button>Notice</button><button>Choose</button></div></div>}<button className="button primary full" onClick={() => setStage("reflect")}>I'm done <Check size={16} /></button></div>}{stage === "reflect" && <div className="modal-reflect"><span className="bear-greeting">✦</span><h2>How do you feel now?</h2><p>There is no score here. Just notice the shift, if there was one.</p><div className="mood-scale small">{[1, 2, 3, 4, 5].map((n) => <button className={n === 3 ? "mood-choice selected" : "mood-choice"} key={n}><span>{["low", "a little low", "okay", "good", "bright"][n - 1]}</span><b>{n}</b></button>)}</div><textarea value={reflection} onChange={(e) => setReflection(e.target.value)} placeholder="Optional: what helped?" /><button className="button primary full" onClick={() => complete(activity.id)}>Save my moment <ArrowRight size={16} /></button></div>}</motion.div></motion.div> }

/* ─── PROGRESS PAGE ─── */
function Progress({ completed, progress, navigate, motionProps }) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(null);

  const badges = [
    { icon: "✦", title: "First light", body: "Complete your first activity", threshold: 1 },
    { icon: "☼", title: "Showing up", body: "Complete three activities", threshold: 3 },
    { icon: "✿", title: "Gentle rhythm", body: "Complete five activities", threshold: 5 },
    { icon: "◡̈", title: "Calm explorer", body: "Complete seven activities", threshold: 7 },
    { icon: "⌁", title: "Focus master", body: "Complete ten activities", threshold: 10 },
    { icon: "★", title: "Full bloom", body: "Complete all twelve activities", threshold: 12 },
  ];

  const handleBadgeClick = (badge) => {
    if (completed.length >= badge.threshold && justUnlocked !== badge.title) {
      setJustUnlocked(badge.title);
      setShowConfetti(true);
      window.setTimeout(() => setShowConfetti(false), 3000);
    }
  };

  // Activity completion timeline
  const completedActivities = completed.map((id) => activities.find((a) => a.id === id)).filter(Boolean);

  return <div className="page app-page" {...motionProps}>
    <ConfettiEffect active={showConfetti} />
    <PageIntro eyebrow="YOUR PROGRESS" title={<>Notice how far you've <em>come.</em></>} body="Progress here is not about being perfect. It is proof that you kept coming back to yourself."/>

    <div className="progress-overview">
      <ProgressRing progress={progress} size={160} strokeWidth={12} />
      <div className="progress-copy">
        <span className="eyebrow">YOUR CALM COLLECTION</span>
        <h2>{completed.length === 0 ? "Your first moment is waiting." : `${completed.length} calm moments saved.`}</h2>
        <p>Try one activity today and make your progress feel real.</p>
        <button className="button primary" onClick={() => navigate("activities")}>Browse activities <ArrowRight size={16} /></button>
      </div>
    </div>

    {/* Activity Timeline */}
    {completedActivities.length > 0 && (
      <ScrollSection className="timeline-section">
        <p className="eyebrow">COMPLETION TIMELINE</p>
        <h2>Your calm moments</h2>
        <div className="timeline">
          {completedActivities.map((a, i) => (
            <motion.div
              key={a.id}
              className="timeline-item"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="timeline-dot"><Check size={12} /></div>
              <div className="timeline-content">
                <strong>{a.title}</strong>
                <small>{a.tag} · {a.minutes} min</small>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollSection>
    )}

    <div className="badge-grid">
      {badges.map((badge) => (
        <motion.div
          key={badge.title}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => handleBadgeClick(badge)}
          style={{ cursor: completed.length >= badge.threshold ? "pointer" : "default" }}
        >
          <Badge
            icon={badge.icon}
            title={badge.title}
            body={badge.body}
            unlocked={completed.length >= badge.threshold}
          />
        </motion.div>
      ))}
    </div>
  </div>;
}

function Badge({ icon, title, body, unlocked }) {
  return (
    <motion.div
      className={unlocked ? "badge unlocked" : "badge"}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
    >
      <span>{unlocked ? icon : "○"}</span>
      <div><strong>{title}</strong><small>{body}</small></div>
    </motion.div>
  );
}

/* ─── PROFILE PAGE ─── */
function Profile({ user, language, setLanguage, logout, motionProps, completed }) {
  const [darkModeUI, setDarkModeUI] = useState(false);
  const [notifSound, setNotifSound] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);

  const stats = [
    { label: "Activities completed", value: completed.length, icon: <Check size={18} /> },
    { label: "Total minutes", value: completed.reduce((acc, id) => acc + (activities.find((a) => a.id === id)?.minutes || 0), 0), icon: <Clock size={18} /> },
    { label: "Categories explored", value: new Set(completed.map((id) => activities.find((a) => a.id === id)?.category).filter(Boolean)).size, icon: <Compass size={18} /> },
    { label: "Badges earned", value: [1, 3, 5, 7, 10, 12].filter((t) => completed.length >= t).length, icon: <Award size={18} /> },
  ];

  return <div className="page app-page" {...motionProps}>
    <PageIntro eyebrow="MY WELLNESS PROFILE" title={<>A space that feels like <em>you.</em></>} body="Innervelle uses these preferences to keep suggestions relevant. You can change them anytime."/>

    <div className="profile-grid">
      <div className="profile-main">
        <div className="profile-card large">
          <motion.div className="profile-avatar" whileHover={{ scale: 1.1 }} transition={{ type: "spring", stiffness: 300 }}>
            {user?.name?.[0] || "C"}
          </motion.div>
          <div><span className="eyebrow">YOUR PROFILE</span><h2>{user?.name || "Calm Explorer"}</h2><p>{user?.email || "demo@innervelle.local"}</p></div>
          <button className="icon-button"><Plus size={17} /></button>
        </div>
        <div className="profile-fields">
          <label>Name<input value={user?.name || ""} readOnly /></label>
          <label>Preferred language<select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="hinglish">Hinglish</option><option value="english">English</option><option value="hindi">हिन्दी</option></select></label>
          <label>Current focus<input value="Less stress, better sleep" readOnly /></label>
        </div>

        {/* Activity Statistics */}
        <ScrollSection className="activity-stats-section">
          <p className="eyebrow">ACTIVITY STATISTICS</p>
          <div className="stats-grid">
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                className="stat-card"
                whileHover={{ y: -3 }}
              >
                <span className="stat-icon">{stat.icon}</span>
                <strong className="stat-value">{stat.value}</strong>
                <span className="stat-label">{stat.label}</span>
              </motion.div>
            ))}
          </div>
        </ScrollSection>

        {/* Settings Toggles */}
        <ScrollSection className="settings-section">
          <p className="eyebrow">PREFERENCES</p>
          <div className="settings-list">
            <div className="setting-row">
              <div className="setting-info">
                <Moon size={18} />
                <div><strong>Dark mode</strong><small>Easier on the eyes at night</small></div>
              </div>
              <button className={`toggle-switch ${darkModeUI ? "on" : ""}`} onClick={() => setDarkModeUI(!darkModeUI)} aria-label="Toggle dark mode">
                <motion.div className="toggle-thumb" layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
              </button>
            </div>
            <div className="setting-row">
              <div className="setting-info">
                {notifSound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                <div><strong>Notification sounds</strong><small>Gentle audio feedback</small></div>
              </div>
              <button className={`toggle-switch ${notifSound ? "on" : ""}`} onClick={() => setNotifSound(!notifSound)} aria-label="Toggle notification sounds">
                <motion.div className="toggle-thumb" layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
              </button>
            </div>
            <div className="setting-row">
              <div className="setting-info">
                <Bell size={18} />
                <div><strong>Daily reminders</strong><small>A gentle nudge each morning</small></div>
              </div>
              <button className={`toggle-switch ${dailyReminder ? "on" : ""}`} onClick={() => setDailyReminder(!dailyReminder)} aria-label="Toggle daily reminders">
                <motion.div className="toggle-thumb" layout transition={{ type: "spring", stiffness: 500, damping: 30 }} />
              </button>
            </div>
          </div>
        </ScrollSection>
      </div>
      <aside className="profile-side">
        <div className="privacy-card"><LockKeyhole size={18} /><h3>Your calm space is private.</h3><p>This demo keeps your profile and progress in this browser. Production accounts will use secure storage.</p></div>
        <button className="button pale full" onClick={logout}>Sign out <ArrowRight size={15} /></button>
      </aside>
    </div>
  </div>;
}

/* ─── QUIZ PAGE ─── */
function Quiz({ index, setIndex, answer, setAnswer, motionProps, score, setScore }) {
  const q = quizQuestions[index];
  const [showCelebration, setShowCelebration] = useState(false);
  const quizProgress = ((index) / quizQuestions.length) * 100;

  const handleAnswer = (option) => {
    setAnswer(option);
    if (option === q.answer) {
      setScore((s) => s + 1);
      setShowCelebration(true);
      window.setTimeout(() => setShowCelebration(false), 1500);
    }
  };

  return <div className="page app-page quiz-page" {...motionProps}>
    <ConfettiEffect active={showCelebration} />
    <PageIntro eyebrow="LEARN WITH INNERVELLE" title={<>Curiosity is a form of <em>care.</em></>} body="Small questions, gentle feedback and a little space to notice what you already know."/>

    {/* Score & Progress */}
    <div className="quiz-status-bar">
      <div className="quiz-score">
        <Trophy size={16} />
        <span>Score: <strong>{score}</strong> / {quizQuestions.length}</span>
      </div>
      <div className="quiz-progress-bar">
        <motion.div
          className="quiz-progress-fill"
          animate={{ width: `${quizProgress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>
    </div>

    <div className="quiz-card">
      <div className="quiz-meta">
        <span>QUESTION {index + 1} / {quizQuestions.length}</span>
        <span><Brain size={15} /> Early learning</span>
      </div>
      <motion.div className="quiz-bear" animate={showCelebration ? { scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] } : {}} transition={{ duration: 0.5 }}>◡̈</motion.div>
      <AnimatePresence mode="wait">
        <motion.h2 key={index} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>{q.q}</motion.h2>
      </AnimatePresence>
      <div className="quiz-options">
        {q.options.map((option, i) => (
          <motion.button
            className={answer === option ? (option === q.answer ? "correct" : "wrong") : ""}
            key={option}
            onClick={() => !answer && handleAnswer(option)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={!answer ? { scale: 1.02 } : {}}
          >
            {option}
            <span>{answer === option ? option === q.answer ? "✓" : "↺" : ""}</span>
          </motion.button>
        ))}
      </div>
      {answer && <motion.p className="quiz-feedback" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{answer === q.answer ? "Lovely. You noticed it. 🌟" : "No pressure. Take another look."}</motion.p>}
      <button className="button primary" disabled={!answer} onClick={() => { setAnswer(null); setIndex((index + 1) % quizQuestions.length); }}>
        {index === quizQuestions.length - 1 ? "Start over" : "Next question"} <ArrowRight size={16} />
      </button>
    </div>
  </div>;
}

function Games({ motionProps, reduceMotion }) {
  return <GameLibrary motionProps={motionProps} reduceMotion={reduceMotion} />;
}

function Footer({ navigate, user }) {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><button className="brand footer-brand-button" onClick={() => navigate(user ? "dashboard" : "home")}><span className="brand-mark">✦</span><span>innervelle</span></button><p>A softer, more considered place to pause, reflect and find your next small step.</p></div><div className="footer-links"><div><span className="footer-label">Explore</span><button onClick={() => navigate("activities")}>Activities</button><button onClick={() => navigate("games")}>Games</button><button onClick={() => navigate("challenge")}>30 Days Calm</button></div><div><span className="footer-label">Support</span><button onClick={() => navigate("chat")}>Talk to Innervelle</button><button onClick={() => navigate("quiz")}>Learning</button><button onClick={() => navigate(user ? "profile" : "auth")}>Your profile</button></div></div></div><div className="footer-bottom"><span>© 2026 Innervelle</span><span>Wellness education, not medical diagnosis or treatment.</span></div></footer>;
}

function PageIntro({ eyebrow, title, body }) {
  return (
    <motion.div
      className="page-intro"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{body}</p>
    </motion.div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
