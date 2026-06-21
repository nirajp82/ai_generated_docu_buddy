export interface ModelGuideEntry {
  id: string;
  label: string;
  category: string;
  simpleDescription: string;
  strengths: string[];
  weaknesses: string[];
  bestFor: string[];
  speed: 'Fast' | 'Medium' | 'Slow';
  quality: 'Good' | 'Very Good' | 'Excellent';
  contextSize: string;
  docuBuddyScore: number;
  recommended?: boolean;
}

/** Best free model for DocuBuddy: summaries, Q&A, and FAQ from documents */
export const RECOMMENDED_MODEL = 'openai/gpt-oss-120b:free';

export const MODEL_GUIDE_INTRO = {
  title: 'Which AI model should I pick?',
  summary:
    'DocuBuddy reads your document and asks an AI to summarize it or answer questions. Each model has different speed, quality, and context limits.',
  recommendation:
    'For most users, we recommend GPT-OSS 120B (Free). It is reliable on OpenRouter, gives strong summaries, and handles document Q&A well.',
  tip: 'All models listed here are free on OpenRouter. Switch anytime from the header dropdown or this page.',
};

export const MODEL_GUIDE: ModelGuideEntry[] = [
  {
    id: 'openai/gpt-oss-120b:free',
    label: 'GPT-OSS 120B (Free)',
    category: 'Flagship',
    simpleDescription: 'OpenAI\'s large open model — reliable, strong reasoning for summaries and Q&A.',
    strengths: ['Excellent reasoning', 'Stable on OpenRouter', 'Detailed analysis', 'Strong for document Q&A'],
    weaknesses: ['Slower than small Flash models', 'Can be verbose'],
    bestFor: ['Document summaries', 'ChatBuddy Q&A', 'FAQ generation', 'Everyday document work'],
    speed: 'Medium',
    quality: 'Excellent',
    contextSize: '131K tokens',
    docuBuddyScore: 95,
    recommended: true,
  },
  {
    id: 'meta-llama/llama-3.3-70b-instruct:free',
    label: 'Llama 3.3 70B (Free)',
    category: 'Flagship',
    simpleDescription: 'Meta\'s reliable large model — balanced quality and speed for general document work.',
    strengths: ['Solid all-around performance', 'Good instruction following', 'Relatively stable outputs', 'Works well for Q&A'],
    weaknesses: ['Not the fastest option', 'Can miss fine details in very long docs'],
    bestFor: ['General summaries', 'Straightforward Q&A', 'Business documents'],
    speed: 'Medium',
    quality: 'Very Good',
    contextSize: '128K tokens',
    docuBuddyScore: 85,
  },
  {
    id: 'arcee-ai/trinity-large-preview:free',
    label: 'Trinity Large Preview (Free)',
    category: 'Flagship',
    simpleDescription: 'A capable general model known for consistent, practical answers.',
    strengths: ['Consistent responses', 'Good JSON and structured output', 'Reliable availability'],
    weaknesses: ['Preview status — may change', 'Less known than Google/Meta models'],
    bestFor: ['Daily document chat', 'Structured summaries', 'Reliable baseline use'],
    speed: 'Medium',
    quality: 'Very Good',
    contextSize: '131K tokens',
    docuBuddyScore: 82,
  },
  {
    id: 'openai/gpt-oss-20b:free',
    label: 'GPT-OSS 20B (Free)',
    category: 'Flagship',
    simpleDescription: 'Smaller sibling of GPT-OSS 120B — faster but less powerful.',
    strengths: ['Faster than 120B', 'Still good reasoning', 'Lower wait times'],
    weaknesses: ['Less detail on complex topics', 'May oversimplify long documents'],
    bestFor: ['Quick summaries', 'Short documents', 'Simple questions'],
    speed: 'Fast',
    quality: 'Very Good',
    contextSize: '131K tokens',
    docuBuddyScore: 78,
  },
  {
    id: 'mistralai/mistral-small-3.1-24b-instruct:free',
    label: 'Mistral Small 3.1 24B (Free)',
    category: 'Mistral',
    simpleDescription: 'Mistral\'s efficient mid-size model — good balance for European-style formal text.',
    strengths: ['Good with formal writing', 'Efficient and responsive', 'Clear structure in answers'],
    weaknesses: ['Weaker on very long context', 'Less strong on technical jargon'],
    bestFor: ['Reports and memos', 'Policy documents', 'Structured summaries'],
    speed: 'Fast',
    quality: 'Very Good',
    contextSize: '128K tokens',
    docuBuddyScore: 80,
  },
  {
    id: 'qwen/qwen3-coder:free',
    label: 'Qwen3 Coder (Free)',
    category: 'Qwen',
    simpleDescription: 'Specialized for code and technical content — best when your document has programming or IT material.',
    strengths: ['Excellent with code snippets', 'Huge 1M context window', 'Strong on technical docs'],
    weaknesses: ['Overkill for plain prose', 'May focus too much on code patterns'],
    bestFor: ['API docs', 'README files', 'Technical specifications', 'Developer documentation'],
    speed: 'Medium',
    quality: 'Very Good',
    contextSize: '1M tokens',
    docuBuddyScore: 75,
  },
  {
    id: 'deepseek/deepseek-r1:free',
    label: 'DeepSeek R1 (Free)',
    category: 'DeepSeek',
    simpleDescription: 'A "think step-by-step" model — shows its reasoning before answering.',
    strengths: ['Deep logical reasoning', 'Good for math and analysis', 'Thorough explanations'],
    weaknesses: ['Slower (thinks before answering)', 'Can be overly long', 'Not ideal for quick summaries'],
    bestFor: ['Financial reports', 'Data-heavy analysis', 'Questions needing step-by-step logic'],
    speed: 'Slow',
    quality: 'Excellent',
    contextSize: '164K tokens',
    docuBuddyScore: 72,
  },
  {
    id: 'deepseek/deepseek-r1-distill-llama-70b:free',
    label: 'DeepSeek R1 Distill 70B (Free)',
    category: 'DeepSeek',
    simpleDescription: 'Faster version of DeepSeek R1 — some reasoning ability with better speed.',
    strengths: ['Reasoning at medium speed', 'Good analytical answers', 'More concise than full R1'],
    weaknesses: ['Still slower than Flash models', 'Occasional reasoning artifacts in output'],
    bestFor: ['Analytical summaries', 'Compare-and-contrast questions', 'Research papers'],
    speed: 'Medium',
    quality: 'Very Good',
    contextSize: '128K tokens',
    docuBuddyScore: 74,
  },
  {
    id: 'google/gemma-3-12b-it:free',
    label: 'Gemma 3 12B (Free)',
    category: 'Google',
    simpleDescription: 'Google\'s compact model — lightweight and quick for short documents.',
    strengths: ['Fast and lightweight', 'Good for short texts', 'Low resource usage'],
    weaknesses: ['Struggles with very long documents', 'Less detail in summaries'],
    bestFor: ['Short articles', 'Quick FAQ', 'Simple Q&A'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '32K tokens',
    docuBuddyScore: 68,
  },
  {
    id: 'google/gemma-2-9b-it:free',
    label: 'Gemma 2 9B (Free)',
    category: 'Google',
    simpleDescription: 'Smaller Google model — fine for basic tasks on short content.',
    strengths: ['Very fast', 'Simple language', 'Easy to understand outputs'],
    weaknesses: ['Limited context', 'Basic summaries only', 'May miss important details'],
    bestFor: ['Very short notes', 'Quick lookups', 'Testing the app'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '8K tokens',
    docuBuddyScore: 60,
  },
  {
    id: 'meta-llama/llama-3.2-3b-instruct:free',
    label: 'Llama 3.2 3B (Free)',
    category: 'Meta',
    simpleDescription: 'Tiny model — fastest option but least capable for serious document work.',
    strengths: ['Extremely fast', 'Minimal wait time', 'Good for demos'],
    weaknesses: ['Shallow understanding', 'Poor on long docs', 'Generic summaries'],
    bestFor: ['Trying the app', 'One-line questions', 'Very short texts only'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '128K tokens',
    docuBuddyScore: 55,
  },
  {
    id: 'meta-llama/llama-3.2-11b-vision-instruct:free',
    label: 'Llama 3.2 11B Vision (Free)',
    category: 'Meta',
    simpleDescription: 'Can understand images — not useful for DocuBuddy\'s text-only document upload.',
    strengths: ['Image understanding', 'Multimodal tasks'],
    weaknesses: ['No benefit for PDF text extraction', 'Slower than text-only models'],
    bestFor: ['Image-based workflows (not DocuBuddy)'],
    speed: 'Medium',
    quality: 'Good',
    contextSize: '128K tokens',
    docuBuddyScore: 40,
  },
  {
    id: 'mistralai/mistral-7b-instruct:free',
    label: 'Mistral 7B (Free)',
    category: 'Mistral',
    simpleDescription: 'Classic small Mistral — decent for simple tasks on moderate-length text.',
    strengths: ['Fast', 'Well-tested model', 'Decent instruction following'],
    weaknesses: ['Outdated vs newer free models', 'Limited depth'],
    bestFor: ['Simple summaries', 'Short Q&A'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '32K tokens',
    docuBuddyScore: 62,
  },
  {
    id: 'qwen/qwen-2-7b-instruct:free',
    label: 'Qwen 2 7B (Free)',
    category: 'Qwen',
    simpleDescription: 'Compact Qwen model — okay for basic document questions.',
    strengths: ['Fast responses', 'Multilingual support'],
    weaknesses: ['Limited reasoning', 'Shorter effective context'],
    bestFor: ['Multilingual short docs', 'Basic Q&A'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '32K tokens',
    docuBuddyScore: 58,
  },
  {
    id: 'qwen/qwen3-4b:free',
    label: 'Qwen3 4B (Free)',
    category: 'Qwen',
    simpleDescription: 'Very small Qwen — quick but basic for document intelligence.',
    strengths: ['Very fast', 'Low latency'],
    weaknesses: ['Minimal depth', 'Not for complex documents'],
    bestFor: ['Quick tests', 'Single-paragraph summaries'],
    speed: 'Fast',
    quality: 'Good',
    contextSize: '128K tokens',
    docuBuddyScore: 52,
  },
  {
    id: 'nvidia/nemotron-3-nemo-12b-v2:free',
    label: 'NVIDIA Nemotron 3 12B (Free)',
    category: 'NVIDIA',
    simpleDescription: 'NVIDIA\'s general model — solid mid-tier option for everyday docs.',
    strengths: ['Balanced performance', 'Good structured output'],
    weaknesses: ['Less popular — fewer community reports', 'Average at very long docs'],
    bestFor: ['General business documents', 'Meeting notes'],
    speed: 'Medium',
    quality: 'Good',
    contextSize: '128K tokens',
    docuBuddyScore: 70,
  },
  {
    id: 'openrouter/free',
    label: 'OpenRouter Free Router (Auto)',
    category: 'OpenRouter',
    simpleDescription: 'Lets OpenRouter pick a free model for you automatically — convenient but unpredictable.',
    strengths: ['Zero model selection hassle', 'Always picks an available free model', 'Good for beginners who don\'t care which model'],
    weaknesses: ['You don\'t control quality/speed', 'Results may vary between sessions', 'Hard to reproduce answers'],
    bestFor: ['Casual exploration', 'When you don\'t want to choose'],
    speed: 'Medium',
    quality: 'Good',
    contextSize: 'Varies',
    docuBuddyScore: 65,
  },
];

export function getModelGuide(id: string): ModelGuideEntry | undefined {
  return MODEL_GUIDE.find((m) => m.id === id);
}

export function scoreColor(score: number): string {
  if (score >= 85) return 'var(--color-accent-emerald)';
  if (score >= 70) return 'var(--color-accent-cyan)';
  return 'var(--color-text-muted)';
}
