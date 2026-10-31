export const games = [
  { id: "calm-crossword", title: "Calm Crossword", description: "A gentle word puzzle for focus, vocabulary and reflection.", type: "crossword", durationMinutes: 5, steps: 5, categories: ["Focus", "Learning"], difficulty: "Gentle", rewardPoints: 20, icon: "▦" },
  { id: "calm-slide", title: "Innervelle Slide Puzzle", description: "Move the tiles and rebuild a quiet Innervelle scene.", type: "slide", durationMinutes: 5, steps: 5, categories: ["Focus", "Patience"], difficulty: "Easy", rewardPoints: 20, icon: "▧" },
  { id: "calm-wheel", title: "Calm Choice Wheel", description: "Let a friendly wheel choose one tiny reset for you.", type: "wheel", durationMinutes: 3, steps: 5, categories: ["Reset", "Self-care"], difficulty: "Gentle", rewardPoints: 15, icon: "◌" },
  { id: "calm-treasure", title: "Calm Treasure Hunt", description: "Follow five clues and unlock a small moment of calm.", type: "treasure", durationMinutes: 6, steps: 5, categories: ["Quest", "Learning"], difficulty: "Gentle", rewardPoints: 25, icon: "◇" },
  { id: "calm-hidden", title: "Calm Hidden Object Hunt", description: "Explore a cosy scene and notice details hiding in plain sight.", type: "hidden", durationMinutes: 4, steps: 5, categories: ["Attention", "Visual"], difficulty: "Easy", rewardPoints: 20, icon: "⌕" }
];

export const wheelActions = [
  { title: "Three slow breaths", detail: "Breathe in gently, then make your exhale a little longer.", duration: "2 minutes" },
  { title: "Drink some water", detail: "Take a small pause and drink a glass of water mindfully.", duration: "2 minutes" },
  { title: "A short walk", detail: "Walk for two minutes and notice three things around you.", duration: "2 minutes" },
  { title: "Name one feeling", detail: "Choose one honest word for how you feel right now.", duration: "1 minute" },
  { title: "Phone-free pause", detail: "Put your phone down and look softly at the room around you.", duration: "5 minutes" },
  { title: "Send a kind message", detail: "Thank or encourage someone without expecting a reply.", duration: "3 minutes" },
  { title: "Shoulder release", detail: "Lift your shoulders, hold for three seconds, then let them drop.", duration: "1 minute" }
];

export const crosswordClues = [
  { clue: "A quiet feeling after a slow breath", answer: "CALM" },
  { clue: "What you can take when you need a pause", answer: "BREAK" },
  { clue: "A place with trees, leaves and open air", answer: "NATURE" },
  { clue: "The opposite of night", answer: "DAY" },
  { clue: "A kind word for your inner experience", answer: "FEELING" }
];

export const treasureClues = [
  { prompt: "Which action can help you pause before reacting?", options: ["Breathe slowly", "Rush faster", "Ignore every feeling"], answer: "Breathe slowly" },
  { prompt: "Which routine may support a calmer wind-down?", options: ["Dim the light", "Add more caffeine", "Scroll until morning"], answer: "Dim the light" },
  { prompt: "Which detail could you notice outdoors?", options: ["A leaf", "A password", "A deadline"], answer: "A leaf" },
  { prompt: "What is a supportive next step when overwhelmed?", options: ["Ask someone you trust", "Hide the problem forever", "Shout at someone"], answer: "Ask someone you trust" },
  { prompt: "What does a small next step create?", options: ["A sense of movement", "A perfect life", "A diagnosis"], answer: "A sense of movement" }
];

export const hiddenObjects = [
  { id: "leaf", label: "Leaf", position: { left: "18%", top: "23%" } },
  { id: "mug", label: "Mug", position: { left: "68%", top: "29%" } },
  { id: "star", label: "Star", position: { left: "79%", top: "66%" } },
  { id: "book", label: "Book", position: { left: "34%", top: "72%" } },
  { id: "heart", label: "Heart", position: { left: "52%", top: "48%" } }
];
