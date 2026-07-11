export interface Question {
  id: number
  text: string
  voiceText: string
  type: 'dropdown' | 'number' | 'single' | 'multi' | 'brand-sizes'
  options?: string[]
  optional?: boolean
  placeholder?: string
  unit?: string
  hint?: string
}

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "What is your height?",
    voiceText: "Let's start with your height. You can say something like five foot six, or five seven.",
    type: "dropdown",
    hint: "Drives inseam and length recommendation",
    options: ["4'10\"","4'11\"","5'0\"","5'1\"","5'2\"","5'3\"","5'4\"","5'5\"","5'6\"","5'7\"","5'8\"","5'9\"","5'10\"","5'11\"","6'0\"","6'1\"","6'2\""],
  },
  {
    id: 2,
    text: "What is your weight?",
    voiceText: "What's your weight in pounds? This one's completely optional — just say skip whenever you're ready to move on.",
    type: "number",
    hint: "Optional — calibrates proportional fit",
    optional: true,
    placeholder: "e.g. 140",
    unit: "lbs",
  },
  {
    id: 3,
    text: "Waist measurement (narrowest point)?",
    voiceText: "What's your waist measurement in inches? That's the narrowest part of your waist — just say the number.",
    type: "dropdown",
    hint: "Most direct sizing input",
    options: Array.from({ length: 29 }, (_, i) => `${i + 24}"`),
  },
  {
    id: 4,
    text: "Hip measurement (fullest point)?",
    voiceText: "And your hip measurement in inches — that's the fullest point around your hips.",
    type: "dropdown",
    hint: "Critical for denim fit",
    options: Array.from({ length: 29 }, (_, i) => `${i + 32}"`),
  },
  {
    id: 5,
    text: "How do you like jeans to fit at the waist?",
    voiceText: "How do you like your jeans to fit at the waist — snug, slightly relaxed, or relaxed?",
    type: "single",
    options: ["Snug", "Slightly relaxed", "Relaxed"],
  },
  {
    id: 6,
    text: "Where should the waistband sit?",
    voiceText: "Where do you like your waistband to sit? High rise, mid rise, or low rise?",
    type: "single",
    options: ["High rise", "Mid rise", "Low rise"],
  },
  {
    id: 7,
    text: "How should jeans fit through the thighs?",
    voiceText: "How about through the thighs — fitted, relaxed, or loose?",
    type: "single",
    options: ["Fitted", "Relaxed", "Loose"],
  },
  {
    id: 8,
    text: "Which denim brands have you bought before?",
    voiceText: "Which denim brands have you bought before? Just name them — like Levi's, Zara, Madewell, whatever comes to mind.",
    type: "multi",
    hint: "Select all that apply",
    options: ["Levi's","Wrangler","Calvin Klein","Tommy Hilfiger","Gap","H&M","Zara","Uniqlo","Lucky Brand","Madewell","AG Jeans","Frame","7 For All Mankind","Citizens of Humanity","Paige","Everlane","Nudie Jeans","Diesel","True Religion","Other"],
  },
  {
    id: 9,
    text: "What size did you buy in those brands?",
    voiceText: "For the brands you mentioned, what sizes did you usually buy? You can say something like Levi's 32 by 30, Gap 31, or whatever you remember.",
    type: "brand-sizes",
    hint: "Ground truth for recommendation accuracy",
  },
  {
    id: 10,
    text: "Biggest fit frustration when buying jeans?",
    voiceText: "Last question — what's your biggest fit frustration when buying jeans? Waist gap, hip tightness, wrong length, thigh fit, rise, or something else?",
    type: "multi",
    hint: "Select all that apply",
    options: ["Waist gap", "Hip tightness", "Wrong length", "Thigh fit", "Rise", "Other"],
  },
]

export interface Answers {
  [key: number]: string | string[] | Record<string, string>
}
