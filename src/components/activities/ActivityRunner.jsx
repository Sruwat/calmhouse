import React, { useEffect, useMemo, useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, Check, ChevronLeft, ChevronRight, Copy, Pause, Play,
  RotateCcw, X, Sparkles, Heart, Sun, Moon, Cloud, Compass, Eye,
  Ear, Hand, Smile, Volume2, VolumeX, Award, ShieldCheck, Coffee,
  Feather, Flag, Zap, TreePine, BookOpen, Search, Share2, Send,
  CheckCircle2, ThumbsUp, Flame, Wind
} from "lucide-react";

// Web Audio synthesizer for soothing zen tones
function playZenTone(type = "bell") {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    if (type === "bell") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, now); // 528Hz love/peace frequency
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      osc.start(now);
      osc.stop(now + 1.8);
    } else if (type === "pop") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === "chime") {
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = "sine";
        o.frequency.setValueAtTime(freq, now + idx * 0.12);
        g.gain.setValueAtTime(0.001, now + idx * 0.12);
        g.gain.exponentialRampToValueAtTime(0.15, now + idx * 0.12 + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 1.4);
        o.start(now + idx * 0.12);
        o.stop(now + idx * 0.12 + 1.4);
      });
    }
  } catch (e) {
    // Audio context may be blocked before gesture
  }
}

const labels = {
  english: { start: "Start activity", done: "I’m done", save: "Save my moment", later: "Maybe later", supports: "This supports", reflectTitle: "How do you feel now?", reflectBody: "There is no score here. Just notice the shift, if there was one.", reflectionPlaceholder: "Optional: what felt most comforting?", focusLabel: "Your reset" },
  hindi: { start: "गतिविधि शुरू करें", done: "मैंने पूरा किया", save: "मेरा पल सेव करें", later: "बाद में", supports: "यह मदद करता है", reflectTitle: "अब आप कैसा महसूस कर रहे हैं?", reflectBody: "यहाँ कोई स्कोर नहीं है। बस ध्यान दें कि कोई बदलाव महसूस हुआ या नहीं।", reflectionPlaceholder: "वैकल्पिक: आपको सबसे अधिक आराम किससे मिला?", focusLabel: "आपका रीसेट" },
  hinglish: { start: "Start activity", done: "Maine complete kiya", save: "Save my moment", later: "Maybe later", supports: "Yeh support karta hai", reflectTitle: "Ab aap kaisa feel kar rahe ho?", reflectBody: "Yahan koi score nahi hai. Bas notice karo ki koi shift feel hua ya nahi.", reflectionPlaceholder: "Optional: sabse comforting kya laga?", focusLabel: "Your reset" }
};

function ActivityIntro({ activity, start, close, language }) {
  const copy = labels[language] || labels.hinglish;
  return (
    <div className={`runner-intro ${activity.accent}`}>
      <div className="runner-art">
        <motion.span
          animate={{ scale: [1, 1.08, 1], rotate: [0, 4, -4, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          {activity.icon}
        </motion.span>
        <i /><i /><i />
      </div>
      <span className="activity-tag">{activity.tag} · {activity.minutes} min</span>
      <h2>{activity.title}</h2>
      <p>{activity.description}</p>
      <div className="runner-focus">
        <Sparkles size={18} className="spin-slow" />
        <span>{copy.supports} <strong>{activity.focus}</strong>.</span>
      </div>
      <motion.button
        className="button primary full"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => { playZenTone("pop"); start(); }}
      >
        {copy.start} <ArrowRight size={16} />
      </motion.button>
      <button className="skip-button" onClick={close}>{copy.later}</button>
    </div>
  );
}

function Reflection({ activity, complete, language }) {
  const copy = labels[language] || labels.hinglish;
  const [mood, setMood] = useState(4);
  const [reflection, setReflection] = useState("");

  const handleSave = () => {
    playZenTone("chime");
    complete({ moodAfter: mood, reflection });
  };

  return (
    <div className="runner-reflection">
      <motion.span
        className="bear-greeting"
        initial={{ scale: 0 }}
        animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        ✦
      </motion.span>
      <h2>{copy.reflectTitle}</h2>
      <p>{copy.reflectBody}</p>
      <div className="mood-scale small">
        {[
          { level: 1, label: "Tense", icon: "🌧" },
          { level: 2, label: "A bit off", icon: "⛅" },
          { level: 3, label: "Neutral", icon: "🌤" },
          { level: 4, label: "Calmer", icon: "☀️" },
          { level: 5, label: "Peaceful", icon: "✨" }
        ].map((item) => (
          <button
            type="button"
            className={mood === item.level ? "mood-choice selected" : "mood-choice"}
            key={item.level}
            onClick={() => { playZenTone("pop"); setMood(item.level); }}
          >
            <span>{item.icon}</span>
            <b>{item.label}</b>
          </button>
        ))}
      </div>
      <textarea
        value={reflection}
        onChange={(event) => setReflection(event.target.value)}
        placeholder={copy.reflectionPlaceholder}
        aria-label="Optional reflection"
      />
      <motion.button
        className="button primary full"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSave}
      >
        {copy.save} <ArrowRight size={16} />
      </motion.button>
    </div>
  );
}

function ActivityStage({ eyebrow, title, children, action, actionLabel, control }) {
  return (
    <div className="runner-active">
      <div className="runner-active-head">
        <span className="eyebrow">{eyebrow}</span>
        {control}
      </div>
      <h2>{title}</h2>
      {children}
      {action && (
        <motion.button
          className="button primary full runner-main-action"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { playZenTone("pop"); action(); }}
        >
          {actionLabel} <ArrowRight size={16} />
        </motion.button>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   1. BREATHING BUBBLE GAME
   ───────────────────────────────────────────────────────────── */
function BreathingBubble({ next }) {
  const [pattern, setPattern] = useState("box"); // 'box' (4-4-4-4) or 'calm' (4-7-8)
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("inhale");
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [paused, setPaused] = useState(false);

  const phases = pattern === "box"
    ? [
        { name: "inhale", duration: 4, tip: "Breathe in through nose" },
        { name: "hold", duration: 4, tip: "Hold gently with ease" },
        { name: "exhale", duration: 4, tip: "Release softly through mouth" },
        { name: "rest", duration: 4, tip: "Rest in stillness" }
      ]
    : [
        { name: "inhale", duration: 4, tip: "Inhale calm energy" },
        { name: "hold", duration: 7, tip: "Hold softly, letting body relax" },
        { name: "exhale", duration: 8, tip: "Long, slow gentle exhale" }
      ];

  const currentPhaseIndex = phases.findIndex(p => p.name === phase);

  useEffect(() => {
    if (paused || phase === "complete") return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const nextIndex = (currentPhaseIndex + 1) % phases.length;
          if (nextIndex === 0) {
            if (round >= 3) {
              setPhase("complete");
              playZenTone("bell");
              return 0;
            }
            setRound(r => r + 1);
          }
          const nextPhase = phases[nextIndex];
          setPhase(nextPhase.name);
          playZenTone("pop");
          return nextPhase.duration;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [paused, phase, currentPhaseIndex, round, phases]);

  const isBubbleExpanded = phase === "inhale" || phase === "hold";

  return (
    <ActivityStage
      eyebrow={`CYCLE ${Math.min(round, 3)} / 3 · ${pattern.toUpperCase()} BREATH`}
      title="Sync with the Bubble"
      action={phase === "complete" ? next : undefined}
      actionLabel="Complete Reset"
      control={
        <div style={{ display: "flex", gap: "6px" }}>
          <button
            className="runner-secondary"
            onClick={() => {
              setPattern(p => p === "box" ? "calm" : "box");
              setPhase("inhale");
              setSecondsLeft(4);
              setRound(1);
            }}
          >
            {pattern === "box" ? "4-4-4-4 Box" : "4-7-8 Deep"}
          </button>
          <button className="runner-secondary" onClick={() => setPaused(!paused)}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      }
    >
      <div className="breathing-stage runner-breathing">
        <div className="breathing-circle-container">
          <motion.div
            className="breathing-ripple-ring"
            animate={paused ? {} : {
              scale: isBubbleExpanded ? [1, 1.45, 1.3] : [1.3, 0.9, 0.95],
              opacity: isBubbleExpanded ? [0.4, 0.7, 0.5] : [0.5, 0.2, 0.3]
            }}
            transition={{ duration: phases[currentPhaseIndex]?.duration || 4, ease: "easeInOut" }}
          />
          <motion.div
            className={`big-bubble bubble-${phase}`}
            animate={paused ? {} : {
              scale: isBubbleExpanded ? 1.35 : 0.82
            }}
            transition={{ duration: phases[currentPhaseIndex]?.duration || 4, ease: "easeInOut" }}
          >
            <div className="bubble-content">
              <span className="bubble-phase-name">
                {phase === "complete" ? "Complete!" : phase}
              </span>
              {phase !== "complete" && (
                <span className="bubble-countdown">{secondsLeft}s</span>
              )}
            </div>
          </motion.div>
        </div>

        <p className="breathing-instruction">
          {phase === "complete"
            ? "Your nervous system has softened. Notice how you feel right now."
            : phases[currentPhaseIndex]?.tip}
        </p>

        <div className="breathing-progress-pills">
          {[1, 2, 3].map((r) => (
            <span
              key={r}
              className={`breath-pill ${round > r || (round === r && phase === "complete") ? "filled" : round === r ? "active" : ""}`}
            >
              Cycle {r}
            </span>
          ))}
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   2. CALM TRAFFIC LIGHT GAME
   ───────────────────────────────────────────────────────────── */
const trafficScenarios = [
  {
    title: "Left on Read",
    text: "A close friend saw your message 4 hours ago and hasn't replied yet.",
    redPrompt: "Red Light: Stop. Don't send double texts or assume bad intentions. Take 3 deep breaths.",
    yellowPrompt: "Yellow Light: Evaluate what could be happening. Are they busy, in class, or tired?",
    options: [
      { text: "Send a sarcastic: 'Thanks for ignoring me.'", type: "impulse", score: "Escalates tension" },
      { text: "Put phone face down. Assume they're busy, focus on my day.", type: "calm", score: "Healthy boundary" },
      { text: "Send a gentle check-in later tonight without pressure.", type: "wise", score: "Warm connection" }
    ]
  },
  {
    title: "Critical Feedback",
    text: "Someone commented sharply on your work in front of teammates.",
    redPrompt: "Red Light: Pause. Notice the sting in your chest without biting back.",
    yellowPrompt: "Yellow Light: Separate the useful information from the harsh delivery tone.",
    options: [
      { text: "Snap back defensively to protect my pride.", type: "impulse", score: "High emotional cost" },
      { text: "Say 'Thanks, I'll take a look at that' and reflect calmly later.", type: "wise", score: "Poised & powerful" },
      { text: "Schedule a private 1-on-1 to clarify their intent constructively.", type: "calm", score: "Mature leadership" }
    ]
  },
  {
    title: "Unexpected Change",
    text: "Your weekend plans were cancelled at the very last minute.",
    redPrompt: "Red Light: Pause. Let the disappointment pass through your body.",
    yellowPrompt: "Yellow Light: This opening frees up unexpected personal space for you.",
    options: [
      { text: "Ruminate and stay angry all afternoon.", type: "impulse", score: "Steals your peace" },
      { text: "Treat yourself to a cozy movie and creative recharge session.", type: "calm", score: "Self-compassion" },
      { text: "Reach out to someone else or take a peaceful outdoor walk.", type: "wise", score: "Active redirection" }
    ]
  }
];

function CalmTrafficLight({ next }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [lightState, setLightState] = useState("red"); // 'red', 'yellow', 'green'
  const [selectedResponse, setSelectedResponse] = useState(null);

  const scenario = trafficScenarios[scenarioIdx];

  const advanceLight = (target) => {
    playZenTone("pop");
    setLightState(target);
  };

  const handleSelect = (opt) => {
    setSelectedResponse(opt);
    advanceLight("green");
    playZenTone(opt.type === "impulse" ? "pop" : "bell");
  };

  return (
    <ActivityStage
      eyebrow={`SCENARIO ${scenarioIdx + 1} / ${trafficScenarios.length}`}
      title="Stop, Think, Choose"
      action={selectedResponse ? next : undefined}
      actionLabel="Lock in Calm"
      control={
        <button
          className="runner-secondary"
          onClick={() => {
            setScenarioIdx((s) => (s + 1) % trafficScenarios.length);
            setLightState("red");
            setSelectedResponse(null);
          }}
        >
          Next Scenario
        </button>
      }
    >
      <div className="traffic-stage">
        <div className="traffic-light-interactive">
          <div
            className={`light-bulb red ${lightState === "red" ? "on" : ""}`}
            onClick={() => advanceLight("red")}
          >
            <span>STOP</span>
          </div>
          <div
            className={`light-bulb yellow ${lightState === "yellow" ? "on" : ""}`}
            onClick={() => advanceLight("yellow")}
          >
            <span>SLOW</span>
          </div>
          <div
            className={`light-bulb green ${lightState === "green" ? "on" : ""}`}
            onClick={() => advanceLight("green")}
          >
            <span>GO</span>
          </div>
        </div>

        <div className="traffic-scenario-card">
          <div className="scenario-badge">{scenario.title}</div>
          <p className="scenario-description">"{scenario.text}"</p>

          <AnimatePresence mode="wait">
            {lightState === "red" && (
              <motion.div
                key="red"
                className="traffic-phase-box red-box"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h4>🛑 Red: Stop the Auto-Pilot</h4>
                <p>{scenario.redPrompt}</p>
                <button className="button primary full" onClick={() => advanceLight("yellow")}>
                  I've paused. Ready to think <ArrowRight size={14} />
                </button>
              </motion.div>
            )}

            {lightState === "yellow" && (
              <motion.div
                key="yellow"
                className="traffic-phase-box yellow-box"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h4>⚠️ Yellow: Assess Options</h4>
                <p>{scenario.yellowPrompt}</p>
                <div className="scenario-options-interactive">
                  {scenario.options.map((opt, i) => (
                    <button
                      key={i}
                      className={`traffic-opt-btn ${selectedResponse === opt ? "selected" : ""}`}
                      onClick={() => handleSelect(opt)}
                    >
                      <span>{opt.text}</span>
                      <small>{opt.score}</small>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {lightState === "green" && selectedResponse && (
              <motion.div
                key="green"
                className="traffic-phase-box green-box"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <h4>✅ Green: You Chose Wisely</h4>
                <p>"{selectedResponse.text}"</p>
                <span className="calm-outcome">Result: {selectedResponse.score}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   3. 5-4-3-2-1 SENSORY QUEST
   ───────────────────────────────────────────────────────────── */
const sensoryCategories = [
  {
    count: 5,
    title: "Sight",
    instruction: "Look around gently. Spot 5 things you can see right now.",
    icon: <Eye size={20} />,
    options: ["Natural light", "A green plant", "A favorite mug", "Texture on desk", "A distant cloud", "Shadow on floor"]
  },
  {
    count: 4,
    title: "Touch",
    instruction: "Notice 4 physical sensations in this exact second.",
    icon: <Hand size={20} />,
    options: ["Feet grounded on floor", "Soft cloth on skin", "Cool breath in nostrils", "Weight of hands on lap", "Chair supporting back"]
  },
  {
    count: 3,
    title: "Hearing",
    instruction: "Close eyes for 5 seconds. Name 3 sounds you can hear.",
    icon: <Ear size={20} />,
    options: ["Distant hum of traffic", "Your own gentle breathing", "Whirring fan or AC", "Rustling breeze", "A clock or quiet tap"]
  },
  {
    count: 2,
    title: "Smell",
    instruction: "Inhale gently. Notice 2 subtle aromas or clean air.",
    icon: <Wind size={20} />,
    options: ["Fresh clean air", "Coffee or warm tea", "Scented soap or lotion", "Wood or paper", "Outdoor morning breeze"]
  },
  {
    count: 1,
    title: "Taste",
    instruction: "Notice 1 taste, or take a gentle sip of cool water.",
    icon: <Coffee size={20} />,
    options: ["Refreshing sip of water", "Minty aftertaste", "Warm lingering beverage", "Clean hydration"]
  }
];

function SensoryQuest({ next }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [discovered, setDiscovered] = useState({});

  const currentCategory = sensoryCategories[stepIdx];
  const stepDiscovered = discovered[stepIdx] || [];
  const requiredCount = Math.min(currentCategory.count, currentCategory.options.length);
  const isStepComplete = stepDiscovered.length >= Math.min(2, requiredCount);

  const toggleItem = (item) => {
    playZenTone("pop");
    const existing = discovered[stepIdx] || [];
    let updated;
    if (existing.includes(item)) {
      updated = existing.filter(i => i !== item);
    } else {
      updated = [...existing, item];
    }
    setDiscovered({ ...discovered, [stepIdx]: updated });
  };

  const advanceStep = () => {
    playZenTone("bell");
    if (stepIdx < sensoryCategories.length - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      next();
    }
  };

  const totalCollected = Object.values(discovered).reduce((acc, curr) => acc + curr.length, 0);

  return (
    <ActivityStage
      eyebrow={`STEP ${stepIdx + 1} OF 5 · 5-4-3-2-1 GROUNDING`}
      title={`Notice ${currentCategory.count} Things You Can ${currentCategory.title}`}
      action={stepIdx === sensoryCategories.length - 1 && isStepComplete ? next : undefined}
      actionLabel="Finish Grounding Quest"
      control={<span className="runner-step">Collected: {totalCollected}</span>}
    >
      <div className="sensory-game-stage">
        <div className="sensory-tabs">
          {sensoryCategories.map((cat, idx) => (
            <button
              key={idx}
              className={`sensory-tab-btn ${idx === stepIdx ? "active" : (discovered[idx]?.length || 0) > 0 ? "done" : ""}`}
              onClick={() => { playZenTone("pop"); setStepIdx(idx); }}
            >
              <span>{cat.count}</span>
              <small>{cat.title}</small>
            </button>
          ))}
        </div>

        <motion.div
          key={stepIdx}
          className="sensory-active-card"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="sensory-header-pill">
            {currentCategory.icon}
            <span>{currentCategory.instruction}</span>
          </div>

          <div className="sensory-grid-items">
            {currentCategory.options.map((item) => {
              const isSelected = stepDiscovered.includes(item);
              return (
                <motion.button
                  key={item}
                  className={`sensory-item-pill ${isSelected ? "selected" : ""}`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => toggleItem(item)}
                >
                  <span className="check-dot">{isSelected ? "✓" : "○"}</span>
                  <span className="item-title">{item}</span>
                </motion.button>
              );
            })}
          </div>

          <div className="sensory-step-footer">
            <span className="step-counter">
              {stepDiscovered.length} selected for this sense
            </span>
            {stepIdx < sensoryCategories.length - 1 && (
              <button
                className="button primary"
                onClick={advanceStep}
              >
                Next Sense ({sensoryCategories[stepIdx + 1].title}) <ChevronRight size={15} />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   4. MOOD MIRROR GAME
   ───────────────────────────────────────────────────────────── */
const moodTypes = [
  { id: "calm", label: "Peaceful", icon: "☀️", color: "#82ba8d", affirmation: "Peace is not the absence of trouble, but the presence of calm within you." },
  { id: "overwhelmed", label: "Full Mind", icon: "🌪️", color: "#e77b68", affirmation: "You don't have to carry the whole mountain today. Just step on the first rock." },
  { id: "tired", label: "Tired", icon: "🌙", color: "#6a7b9b", affirmation: "Rest is not earned; it is essential. Grant yourself permission to soften." },
  { id: "anxious", label: "Nervous", icon: "⚡", color: "#f5cd68", affirmation: "Feelings are waves. You are the deep, quiet ocean beneath them." },
  { id: "sad", label: "Heavy Heart", icon: "🌧️", color: "#8b94a0", affirmation: "Every tear waters tomorrow's garden. Be infinitely gentle with yourself." },
  { id: "grateful", label: "Grateful", icon: "🌸", color: "#d48aa5", affirmation: "Joy lives in tiny ordinary moments. Cherish this sparkle." }
];

function MoodMirror({ next }) {
  const [chosenMood, setChosenMood] = useState(moodTypes[0]);
  const [intensity, setIntensity] = useState(3);
  const [rootCause, setRootCause] = useState([]);

  const causes = ["Work/Study", "Sleep", "Health", "Relationships", "Uncertainty", "Overthinking"];

  const toggleCause = (cause) => {
    playZenTone("pop");
    setRootCause(prev =>
      prev.includes(cause) ? prev.filter(c => c !== cause) : [...prev, cause]
    );
  };

  return (
    <ActivityStage
      eyebrow="EMOTIONAL MIRROR · SELF-AWARENESS"
      title="What Does Your Mind Mirror Reflect?"
      action={chosenMood ? next : undefined}
      actionLabel="Hold This Feeling with Compassion"
    >
      <div className="mood-mirror-container">
        <div className="mood-mirror-frame">
          <motion.div
            className="mirror-reflection"
            style={{ backgroundColor: `${chosenMood.color}15` }}
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <span className="mirror-icon">{chosenMood.icon}</span>
            <strong className="mirror-label">{chosenMood.label}</strong>
            <p className="mirror-affirmation">"{chosenMood.affirmation}"</p>
          </motion.div>
        </div>

        <div className="mood-grid-select">
          {moodTypes.map((m) => (
            <button
              key={m.id}
              className={`mood-card-interactive ${chosenMood.id === m.id ? "selected" : ""}`}
              onClick={() => { playZenTone("pop"); setChosenMood(m); }}
            >
              <span className="m-icon">{m.icon}</span>
              <span className="m-text">{m.label}</span>
            </button>
          ))}
        </div>

        <div className="intensity-meter">
          <div className="intensity-header">
            <span>Intensity: {intensity} / 5</span>
            <small>{intensity <= 2 ? "Gentle ripple" : intensity <= 4 ? "Noticeable surge" : "High storm"}</small>
          </div>
          <input
            type="range"
            min="1"
            max="5"
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="intensity-slider"
          />
        </div>

        <div className="root-cause-cloud">
          <span className="root-title">Where does this feel connected?</span>
          <div className="tag-chips">
            {causes.map((c) => (
              <button
                key={c}
                className={`tag-chip ${rootCause.includes(c) ? "active" : ""}`}
                onClick={() => toggleCause(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   5. THOUGHT DETECTIVE GAME
   ───────────────────────────────────────────────────────────── */
const detectiveCases = [
  {
    thought: "I made a small mistake, so everyone will think I am incompetent.",
    clues: ["Fear", "Catastrophizing", "Mind Reading"],
    reframes: [
      "Mistakes are normal human learning data. One blunder doesn't define my ability.",
      "Most people are too busy focusing on their own challenges to judge me."
    ]
  },
  {
    thought: "I have so much to do, I'll never get through it all.",
    clues: ["All-or-Nothing", "Overwhelm", "Assumption"],
    reframes: [
      "I only need to do the very next task for 15 minutes.",
      "Doing one small piece with calm presence is plenty for this hour."
    ]
  },
  {
    thought: "If this doesn't go 100% perfectly, it is a complete failure.",
    clues: ["Perfectionism", "Unrealistic Standard"],
    reframes: [
      "Done and peaceful is 1000x better than flawless and anxious.",
      "Good enough and delivered brings real value to the world."
    ]
  }
];

function ThoughtDetective({ next }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [classifiedAs, setClassifiedAs] = useState(null);
  const [selectedReframe, setSelectedReframe] = useState(null);

  const currentCase = detectiveCases[caseIdx];

  const handleClassify = (cat) => {
    playZenTone("pop");
    setClassifiedAs(cat);
  };

  const handleReframe = (ref) => {
    playZenTone("bell");
    setSelectedReframe(ref);
  };

  return (
    <ActivityStage
      eyebrow={`CASE FILE #${caseIdx + 1} OF ${detectiveCases.length}`}
      title="Examine the Thought with Detective Eyes"
      action={selectedReframe ? next : undefined}
      actionLabel="Crack This Case & Move Forward"
      control={
        <button
          className="runner-secondary"
          onClick={() => {
            setCaseIdx((c) => (c + 1) % detectiveCases.length);
            setClassifiedAs(null);
            setSelectedReframe(null);
          }}
        >
          Next Thought File
        </button>
      }
    >
      <div className="thought-detective-stage">
        <div className="magnifying-card">
          <div className="detective-badge">
            <Search size={14} /> THOUGHT EVIDENCE
          </div>
          <p className="detective-quote">“{currentCase.thought}”</p>
        </div>

        <div className="detective-question">
          <span>What cognitive distortion is this thought using?</span>
          <div className="choice-grid">
            {["Fear", "Catastrophizing", "Assumption", "Fact"].map((opt) => (
              <button
                key={opt}
                className={`choice-card ${classifiedAs === opt ? "selected" : ""}`}
                onClick={() => handleClassify(opt)}
              >
                <span>{opt === "Fact" ? "🔎" : "⚠️"}</span> {opt}
              </button>
            ))}
          </div>
        </div>

        {classifiedAs && (
          <motion.div
            className="reframe-workbench"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="workbench-title">Choose a grounded reframe:</span>
            <div className="reframes-list">
              {currentCase.reframes.map((ref, idx) => (
                <button
                  key={idx}
                  className={`reframe-item-btn ${selectedReframe === ref ? "selected" : ""}`}
                  onClick={() => handleReframe(ref)}
                >
                  <CheckCircle2 size={16} />
                  <span>{ref}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   6. BODY SCAN JOURNEY
   ───────────────────────────────────────────────────────────── */
const bodyPoints = [
  { id: "jaw", label: "Jaw & Face", top: "18%", left: "50%", prompt: "Part your lips, unclench your back teeth, let your tongue rest on the floor of your mouth." },
  { id: "shoulders", label: "Shoulders", top: "32%", left: "50%", prompt: "Drop your shoulders 2 inches down and away from your ears. Exhale the tension." },
  { id: "chest", label: "Chest & Heart", top: "45%", left: "50%", prompt: "Place a hand over your heart. Feel the rise and fall of your effortless breath." },
  { id: "hands", label: "Hands & Fingers", top: "58%", left: "30%", prompt: "Uncurl your fingers completely. Let your palms open upward in surrender." },
  { id: "belly", label: "Belly & Core", top: "58%", left: "50%", prompt: "Release any holding in your stomach. Allow your belly to be soft and spacious." },
  { id: "feet", label: "Feet & Ground", top: "86%", left: "50%", prompt: "Feel gravity connecting the soles of your feet to the earth supporting you." }
];

function BodyScanJourney({ next }) {
  const [activePoint, setActivePoint] = useState(bodyPoints[0]);
  const [softened, setSoftened] = useState([]);

  const softenPoint = (pt) => {
    playZenTone("bell");
    if (!softened.includes(pt.id)) {
      setSoftened([...softened, pt.id]);
    }
  };

  const isComplete = softened.length >= 4;

  return (
    <ActivityStage
      eyebrow={`BODY CHECK · ${softened.length} / 6 ZONES SOFTENED`}
      title="Where is Your Body Holding Tension?"
      action={isComplete ? next : undefined}
      actionLabel="Integrate Full Body Ease"
    >
      <div className="body-scan-stage">
        <div className="silhouette-canvas">
          <div className="human-figure-aura">
            {bodyPoints.map((pt) => {
              const isSoft = softened.includes(pt.id);
              const isCurrent = activePoint.id === pt.id;
              return (
                <button
                  key={pt.id}
                  style={{ top: pt.top, left: pt.left }}
                  className={`hotspot-pin ${isCurrent ? "active" : ""} ${isSoft ? "softened" : ""}`}
                  onClick={() => {
                    playZenTone("pop");
                    setActivePoint(pt);
                  }}
                  title={pt.label}
                >
                  <span className="pin-pulse" />
                  <span className="pin-dot">{isSoft ? "✓" : "●"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="body-instruction-card">
          <div className="zone-header">
            <h4>{activePoint.label}</h4>
            <span className={softened.includes(activePoint.id) ? "status-tag done" : "status-tag"}>
              {softened.includes(activePoint.id) ? "Softened" : "Ready to soften"}
            </span>
          </div>
          <p className="zone-prompt">{activePoint.prompt}</p>
          <button
            className="button primary full"
            onClick={() => softenPoint(activePoint)}
          >
            {softened.includes(activePoint.id) ? "Soften Again" : "I've Softened This Area"} <Check size={16} />
          </button>

          <div className="body-quick-nav">
            {bodyPoints.map((pt) => (
              <button
                key={pt.id}
                className={`quick-zone-chip ${activePoint.id === pt.id ? "active" : ""} ${softened.includes(pt.id) ? "done" : ""}`}
                onClick={() => { playZenTone("pop"); setActivePoint(pt); }}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   7. SLEEP RESET LAB
   ───────────────────────────────────────────────────────────── */
const sleepPotions = [
  { id: "lights", icon: "🕯️", title: "Dim to Amber", desc: "Warm ambient lights trigger natural melatonin." },
  { id: "phone", icon: "📵", title: "Phone to Sleep", desc: "Tuck screens into drawer 30 min before rest." },
  { id: "tea", icon: "🍵", title: "Herbal Sip", desc: "Warm chamomile or magnesium for deep muscles." },
  { id: "music", icon: "🎶", title: "Soft Lo-Fi", desc: "432Hz delta waves soothe racing nervous system." },
  { id: "stretch", icon: "🧘", title: "Cat-Cow Stretch", desc: "Gentle spinal release to release daily stress." },
  { id: "read", icon: "📖", title: "Quiet Page", desc: "3 pages of gentle uplifting fiction or poetry." },
  { id: "gratitude", icon: "✨", title: "One Sweet Thought", desc: "Recall one gentle moment that made you smile." }
];

function SleepResetLab({ next }) {
  const [selectedRituals, setSelectedRituals] = useState(["lights", "phone"]);

  const toggleRitual = (id) => {
    playZenTone("pop");
    setSelectedRituals(prev =>
      prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]
    );
  };

  const isReady = selectedRituals.length >= 3;

  return (
    <ActivityStage
      eyebrow={`NIGHTTIME RECIPE · ${selectedRituals.length} / 7 INGREDIENTS`}
      title="Craft Tonight's Sleep Potion"
      action={isReady ? next : undefined}
      actionLabel="Seal My Sleep Ritual"
    >
      <div className="sleep-lab-stage">
        <div className="potion-flask-visual">
          <div className="moon-star-sky">
            <Moon size={32} className="sleep-moon-icon" />
            <div className="potion-bubbles">
              {selectedRituals.map((r, i) => (
                <motion.span
                  key={r}
                  className="floating-potion-star"
                  animate={{ y: [-5, -25, -5], opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 2 + i * 0.4, repeat: Infinity }}
                >
                  ✦
                </motion.span>
              ))}
            </div>
          </div>
          <span className="potion-status-text">
            {selectedRituals.length >= 3
              ? "Your Sleep Sanctuary is Harmonized 🌙"
              : "Pick 3 soothing wind-down ingredients"}
          </span>
        </div>

        <div className="sleep-ingredients-grid">
          {sleepPotions.map((item) => {
            const isChosen = selectedRituals.includes(item.id);
            return (
              <button
                key={item.id}
                className={`sleep-ingredient-btn ${isChosen ? "chosen" : ""}`}
                onClick={() => toggleRitual(item.id)}
              >
                <span className="ing-icon">{item.icon}</span>
                <div className="ing-text">
                  <strong>{item.title}</strong>
                  <small>{item.desc}</small>
                </div>
                <span className="ing-check">{isChosen ? "✓" : "+"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   8. MINDFUL NATURE HUNT
   ───────────────────────────────────────────────────────────── */
const natureTreasures = [
  { id: "leaf", title: "Dancing Leaf", icon: "🍃", note: "Watch how the wind carries it with total trust." },
  { id: "cloud", title: "Drifting Cloud", icon: "☁️", note: "Thoughts come and go just like sky clouds." },
  { id: "flower", title: "Petal Blooms", icon: "🌸", note: "Nothing in nature blooms all year. Rest is natural." },
  { id: "sunbeam", title: "Golden Sunbeam", icon: "☀️", note: "Feel warmth seeping into your shoulders." },
  { id: "bird", title: "Bird Song", icon: "🐦", note: "Notice the rhythm in natural wild melodies." }
];

function NatureHunt({ next }) {
  const [foundItems, setFoundItems] = useState([]);
  const [activeStory, setActiveStory] = useState(null);

  const discover = (t) => {
    playZenTone("bell");
    if (!foundItems.includes(t.id)) {
      setFoundItems([...foundItems, t.id]);
    }
    setActiveStory(t);
  };

  const isAllFound = foundItems.length >= 3;

  return (
    <ActivityStage
      eyebrow={`FIELD JOURNAL · ${foundItems.length} / 5 DISCOVERED`}
      title="Mindful Nature Scavenger Hunt"
      action={isAllFound ? next : undefined}
      actionLabel="Save Field Journal"
    >
      <div className="nature-hunt-stage">
        <div className="nature-interactive-canvas">
          <div className="nature-sun-orb" />
          <div className="nature-mountain-silhouette" />
          <div className="nature-elements-layer">
            {natureTreasures.map((item, i) => (
              <motion.button
                key={item.id}
                className={`nature-clickable-element elem-${item.id} ${foundItems.includes(item.id) ? "found" : ""}`}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
                onClick={() => discover(item)}
              >
                <span>{item.icon}</span>
                <small>{item.title}</small>
              </motion.button>
            ))}
          </div>
        </div>

        {activeStory && (
          <motion.div
            className="nature-story-popup"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="story-badge">{activeStory.icon} {activeStory.title}</div>
            <p>"{activeStory.note}"</p>
          </motion.div>
        )}

        <div className="nature-inventory-tray">
          {natureTreasures.map((t) => (
            <div key={t.id} className={`inventory-slot ${foundItems.includes(t.id) ? "filled" : ""}`}>
              <span>{t.icon}</span>
              <small>{foundItems.includes(t.id) ? "Found" : "Search"}</small>
            </div>
          ))}
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   9. CONNECTION QUEST
   ───────────────────────────────────────────────────────────── */
const connectionRecipients = [
  { id: "friend", label: "A Dear Friend", icon: "💛" },
  { id: "family", label: "Family Member", icon: "🏡" },
  { id: "colleague", label: "Work Buddy", icon: "☕" },
  { id: "myself", label: "My Future Self", icon: "✨" }
];

const messageTemplates = [
  "Hey! Just saw something that reminded me of you and wanted to send a little sunshine your way. Hope you're having an easy day. 🌿",
  "No need to reply right now, just wanted to say I'm really grateful to have you in my corner. You make the world warmer. 💛",
  "Thinking of you today! How's your heart feeling lately? Let's catch up whenever life gives you an unhurried window. ☕",
  "Proud of how resilient you've been lately. Don't forget to take a long exhale today—you deserve peace. ✨"
];

function ConnectionQuest({ next }) {
  const [recipient, setRecipient] = useState(connectionRecipients[0]);
  const [selectedMessage, setSelectedMessage] = useState(messageTemplates[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    playZenTone("bell");
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(selectedMessage);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <ActivityStage
      eyebrow="CONNECTION QUEST · SOCIAL WARMTH"
      title="Send a Low-Pressure Sparkle of Kindness"
      action={copied ? next : undefined}
      actionLabel="Saved & Sent Warmth"
    >
      <div className="connection-quest-stage">
        <div className="recipient-selector">
          <span className="sec-label">Who could use a little warmth?</span>
          <div className="recipient-pills">
            {connectionRecipients.map((r) => (
              <button
                key={r.id}
                className={`rec-btn ${recipient.id === r.id ? "active" : ""}`}
                onClick={() => { playZenTone("pop"); setRecipient(r); }}
              >
                <span>{r.icon}</span>
                <span>{r.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="message-envelope-card">
          <div className="envelope-top-bar">
            <span>TO: {recipient.label.toUpperCase()}</span>
            <span className="stamp">💌</span>
          </div>
          <textarea
            className="message-letter-area"
            value={selectedMessage}
            onChange={(e) => setSelectedMessage(e.target.value)}
          />
          <div className="envelope-action-bar">
            <button className="runner-secondary" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied to clipboard!" : "Copy message text"}
            </button>
            <span className="no-pressure-tag">Zero pressure to send immediately</span>
          </div>
        </div>

        <div className="template-swatches">
          <span className="sec-label">Or choose another heartfelt template:</span>
          <div className="templates-row">
            {messageTemplates.map((tmpl, i) => (
              <button
                key={i}
                className={`tmpl-preview-btn ${selectedMessage === tmpl ? "selected" : ""}`}
                onClick={() => { playZenTone("pop"); setSelectedMessage(tmpl); }}
              >
                Template #{i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   10. FOCUS FOREST GAME
   ───────────────────────────────────────────────────────────── */
function FocusForest({ next }) {
  const [duration, setDuration] = useState(5); // 5, 10, 25 minutes
  const [secondsRemaining, setSecondsRemaining] = useState(5 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [treesPlanted, setTreesPlanted] = useState(0);

  useEffect(() => {
    setSecondsRemaining(duration * 60);
    setIsRunning(false);
  }, [duration]);

  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) return;
    const interval = window.setInterval(() => {
      setSecondsRemaining((sec) => {
        if (sec <= 1) {
          setIsRunning(false);
          setTreesPlanted(t => t + 1);
          playZenTone("bell");
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning, secondsRemaining]);

  const totalSecs = duration * 60;
  const progressRatio = (totalSecs - secondsRemaining) / totalSecs;

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;

  const treeStage = progressRatio < 0.25 ? "seed"
    : progressRatio < 0.65 ? "sprout"
    : progressRatio < 1 ? "sapling"
    : "tree";

  return (
    <ActivityStage
      eyebrow={`FOCUS FOREST · ${duration} MIN SESSION`}
      title="Grow Your Sanctuary with Presence"
      action={secondsRemaining === 0 ? next : undefined}
      actionLabel="Collect Forest Bounty"
      control={
        <div style={{ display: "flex", gap: "6px" }}>
          {[5, 10, 25].map((m) => (
            <button
              key={m}
              className={`runner-secondary ${duration === m ? "active" : ""}`}
              onClick={() => setDuration(m)}
            >
              {m}m
            </button>
          ))}
        </div>
      }
    >
      <div className="focus-forest-stage">
        <div className="forest-grove-canvas">
          <div className="grove-sunbeam" />
          <motion.div
            className="growing-tree-actor"
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            {treeStage === "seed" && <span className="stage-icon">🌰</span>}
            {treeStage === "sprout" && <span className="stage-icon">🌱</span>}
            {treeStage === "sapling" && <span className="stage-icon">🌿</span>}
            {treeStage === "tree" && <span className="stage-icon">🌳</span>}
          </motion.div>

          <div className="tree-progress-bar">
            <div className="tree-fill" style={{ width: `${progressRatio * 100}%` }} />
          </div>
        </div>

        <div className="timer-display-box">
          <strong className="digital-timer">
            {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
          </strong>
          <span className="timer-subtext">
            {secondsRemaining === 0
              ? "✨ A magnificent tree has blossomed!"
              : isRunning
              ? "Stay with this single task. You are protected from distractions."
              : "Ready when you are. Press Start."}
          </span>
        </div>

        <div className="timer-controls-row">
          <button
            className="button primary"
            onClick={() => {
              playZenTone("pop");
              setIsRunning(!isRunning);
            }}
          >
            {isRunning ? <><Pause size={16} /> Pause Focus</> : <><Play size={16} /> Start Growing</>}
          </button>
          <button
            className="runner-secondary"
            onClick={() => {
              playZenTone("pop");
              setIsRunning(false);
              setSecondsRemaining(duration * 60);
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   11. KINDNESS CHAIN GAME
   ───────────────────────────────────────────────────────────── */
const kindnessActions = [
  { id: "compliment", icon: "💬", title: "Genuine Compliment", desc: "Acknowledge someone's kindness or effort today." },
  { id: "forgive", icon: "🕊️", title: "Silent Forgiveness", desc: "Let go of one microscopic petty grievance." },
  { id: "help", icon: "🤲", title: "Lend a Tiny Hand", desc: "Hold a door, wash a cup, ease someone's burden." },
  { id: "self", icon: "💖", title: "Radical Self-Kindness", desc: "Speak to yourself with the tenderness of a loving mother." },
  { id: "planet", icon: "🌱", title: "Earth Care", desc: "Water a plant, pick up stray paper, save water." }
];

function KindnessChain({ next }) {
  const [pledged, setPledged] = useState([]);
  const [chainCount, setChainCount] = useState(24819);

  const togglePledge = (id) => {
    playZenTone("bell");
    if (!pledged.includes(id)) {
      setPledged([...pledged, id]);
      setChainCount(c => c + 1);
    }
  };

  return (
    <ActivityStage
      eyebrow="KINDNESS RIPPLE · COLLECTIVE WARMTH"
      title="Link into the Global Kindness Chain"
      action={pledged.length > 0 ? next : undefined}
      actionLabel="Add My Golden Link"
    >
      <div className="kindness-chain-stage">
        <div className="chain-counter-banner">
          <Sparkles size={18} className="gold-sparkle" />
          <span><strong>{chainCount.toLocaleString()}</strong> Links of Kindness Active Today</span>
        </div>

        <div className="interactive-chain-links">
          {pledged.map((p, idx) => (
            <motion.div
              key={p}
              className="golden-link"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 20 }}
            >
              <span>🔗</span>
            </motion.div>
          ))}
          <div className="link-placeholder">
            <span>+</span>
          </div>
        </div>

        <div className="kindness-action-cards">
          {kindnessActions.map((act) => {
            const isPledged = pledged.includes(act.id);
            return (
              <button
                key={act.id}
                className={`kindness-card-btn ${isPledged ? "pledged" : ""}`}
                onClick={() => togglePledge(act.id)}
              >
                <span className="act-icon">{act.icon}</span>
                <div className="act-text">
                  <strong>{act.title}</strong>
                  <small>{act.desc}</small>
                </div>
                <span className="act-check">{isPledged ? "Linked ✓" : "Pledge"}</span>
              </button>
            );
          })}
        </div>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   12. PROBLEM-SOLVING PATH GAME
   ───────────────────────────────────────────────────────────── */
const pathSteps = [
  {
    title: "1. The Big Worry",
    eyebrow: "NAME THE ELEPHANT",
    placeholder: "What feels heavy or overwhelming right now?",
    preset: "Too many deadlines colliding this week and feeling drained."
  },
  {
    title: "2. The Circle of Control",
    eyebrow: "SEPARATE WHAT'S YOURS",
    placeholder: "What tiny part is genuinely in your direct hands today?",
    preset: "I can choose which single task gets my next 30 minutes. The rest can wait."
  },
  {
    title: "3. The 3-Minute Micro-Step",
    eyebrow: "ONE DOABLE ACTION",
    placeholder: "What is an absurdly small step you can complete easily?",
    preset: "Open document, write the headline and first 2 bullet points."
  },
  {
    title: "4. Your Support Anchor",
    eyebrow: "WHO CAN HOLD SPACE?",
    placeholder: "Who can you text, or what gentle reminder anchors you?",
    preset: "Text mentor or buddy that I'm diving in, and take a sip of water."
  }
];

function ProblemSolvingPath({ next }) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [answers, setAnswers] = useState(["", "", "", ""]);

  const curr = pathSteps[currentStepIdx];

  const updateAnswer = (text) => {
    const updated = [...answers];
    updated[currentStepIdx] = text;
    setAnswers(updated);
  };

  const loadPreset = () => {
    playZenTone("pop");
    updateAnswer(curr.preset);
  };

  const advance = () => {
    playZenTone("pop");
    if (currentStepIdx < pathSteps.length - 1) {
      setCurrentStepIdx(currentStepIdx + 1);
    } else {
      playZenTone("chime");
      next();
    }
  };

  return (
    <ActivityStage
      eyebrow={`STEP ${currentStepIdx + 1} OF 4 · STEPPING STONES`}
      title={curr.title}
      action={currentStepIdx === 3 && answers[3]?.trim() ? next : undefined}
      actionLabel="Summit Reached! Lock in Plan"
      control={<span className="runner-step">Stone {currentStepIdx + 1} / 4</span>}
    >
      <div className="problem-path-stage">
        <div className="stepping-stone-trail">
          {pathSteps.map((st, i) => (
            <button
              key={i}
              className={`stone-marker ${i === currentStepIdx ? "current" : i < currentStepIdx ? "completed" : ""}`}
              onClick={() => { playZenTone("pop"); setCurrentStepIdx(i); }}
            >
              <span>{i < currentStepIdx ? "✓" : i + 1}</span>
            </button>
          ))}
        </div>

        <div className="path-stone-card">
          <span className="stone-eyebrow">{curr.eyebrow}</span>
          <textarea
            className="stone-textarea"
            value={answers[currentStepIdx]}
            onChange={(e) => updateAnswer(e.target.value)}
            placeholder={curr.placeholder}
            rows={4}
          />
          <button className="runner-secondary preset-btn" onClick={loadPreset}>
            <Sparkles size={13} /> Suggest an example
          </button>
        </div>

        <div className="stone-navigation-row">
          <button
            className="runner-secondary"
            disabled={currentStepIdx === 0}
            onClick={() => setCurrentStepIdx(c => Math.max(0, c - 1))}
          >
            <ChevronLeft size={16} /> Previous
          </button>
          {currentStepIdx < 3 && (
            <button
              className="button primary"
              onClick={advance}
            >
              Next Step <ChevronRight size={16} />
            </button>
          )}
        </div>
      </div>
    </ActivityStage>
  );
}

const bookletCopy = {
  english: { setup: "SET UP", setupTitle: "Get everyone ready", play: "PLAY", playTitle: "Try the activity", check: "CHECK IN", checkTitle: "Notice the moment", setupAction: "Ready to begin", playAction: "I tried it", checkAction: "Finish activity", safety: "What worked well? Keep the game inclusive, let players adapt the pace, and stop if anyone feels unsafe or uncomfortable.", step: "Step" },
  hindi: { setup: "तैयारी", setupTitle: "सबको तैयार करें", play: "खेलें", playTitle: "गतिविधि आज़माएँ", check: "जाँच", checkTitle: "इस पल को महसूस करें", setupAction: "शुरू करने के लिए तैयार", playAction: "मैंने आज़माया", checkAction: "गतिविधि पूरी करें", safety: "क्या अच्छा रहा? सभी को शामिल रखें, गति बदलने दें और किसी को असुरक्षित या असहज लगे तो रुक जाएँ।", step: "चरण" },
  hinglish: { setup: "SET UP", setupTitle: "Sabko ready karo", play: "PLAY", playTitle: "Activity try karo", check: "CHECK IN", checkTitle: "Is pal ko notice karo", setupAction: "Ready to begin", playAction: "Maine try kiya", checkAction: "Activity complete karo", safety: "Kya achha raha? Game ko inclusive rakho, pace badalne do, aur kisi ko unsafe ya uncomfortable lage to ruk jao.", step: "Step" }
};

function BookletGame({ activity, next, language = "hinglish" }) {
  const copy = bookletCopy[language] || bookletCopy.hinglish;
  const [step, setStep] = useState(0);
  const steps = [
    { eyebrow: copy.setup, title: copy.setupTitle, body: `${activity.section} · Suggested age ${activity.age}. Use a clear, supervised space and soft equipment where needed.`, action: copy.setupAction },
    { eyebrow: copy.play, title: copy.playTitle, body: activity.instructions, action: copy.playAction },
    { eyebrow: copy.check, title: copy.checkTitle, body: copy.safety, action: copy.checkAction }
  ];
  const current = steps[step];
  const advance = () => { playZenTone(step === steps.length - 1 ? "chime" : "pop"); if (step === steps.length - 1) next(); else setStep((value) => value + 1); };

  return (
    <ActivityStage eyebrow={current.eyebrow} title={current.title} action={advance} actionLabel={current.action}>
      <div className="booklet-game-card">
        <span className="booklet-game-section">{activity.section} · {activity.tag}</span>
        <p>{current.body}</p>
        <div className="booklet-game-progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
          {steps.map((_, index) => <i key={index} className={index <= step ? "active" : ""} />)}
        </div>
        <small>{copy.step} {step + 1} of {steps.length}</small>
      </div>
    </ActivityStage>
  );
}

/* ─────────────────────────────────────────────────────────────
   ACTIVITY REGISTRY & MAIN RUNNER EXPORT
   ───────────────────────────────────────────────────────────── */
const components = {
  breathing: BreathingBubble,
  traffic: CalmTrafficLight,
  senses: SensoryQuest,
  mood: MoodMirror,
  thoughts: ThoughtDetective,
  body: BodyScanJourney,
  sleep: SleepResetLab,
  nature: NatureHunt,
  connection: ConnectionQuest,
  focus: FocusForest,
  kindness: KindnessChain,
  problem: ProblemSolvingPath
};

export default function ActivityRunner({ activity, complete, close, reduceMotion, language = "hinglish" }) {
  const [stage, setStage] = useState("intro");
  const Component = useMemo(() => components[activity.id] || (activity.booklet ? BookletGame : BreathingBubble), [activity]);

  const finish = (result = {}) => {
    complete({ activityId: activity.id, completed: true, durationSeconds: activity.minutes * 60, ...result });
  };

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={activity.title}
    >
      <motion.div
        className="activity-modal responsive-runner"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <button className="modal-close" onClick={close} aria-label="Close activity">
          <X size={18} />
        </button>

        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              <ActivityIntro
                activity={activity}
                language={language}
                start={() => setStage("active")}
                close={close}
              />
            </motion.div>
          )}
          {stage === "active" && (
            <motion.div
              key="active"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              <Component
                activity={activity}
                next={() => setStage("reflect")}
                reducedMotion={reduceMotion}
                language={language}
              />
            </motion.div>
          )}
          {stage === "reflect" && (
            <motion.div
              key="reflect"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              <Reflection
                activity={activity}
                language={language}
                complete={finish}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
