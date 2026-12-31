// The CV, in one place. The career chart, the skills chart, the plain CV and the PDF all read from here.
//
// To add something: copy an entry, change it, and give it
//   from / to   'YYYY-MM' (leave `to` out for something still running)
//   field       which row of the chart it belongs on (see `fields`)
//   skills      names from `skillList`; each one adds a mark to the skills chart
// Nothing else needs editing.
import { site, links, arxiv, riddles, unlearn, trust, project } from './site';

const HF = 'https://huggingface.co/';
const SUB = links.substack + '/p/';

export type Link = { label: string; href: string };

// Degrees only have years on the CV, so their months here are approximate and never shown.

/** Rows of the career chart, top to bottom. */
export const fields = ['World models and robots', 'Language and evaluation', 'Machine learning', 'Operations and forecasting', 'Electronics'] as const;
export type Field = (typeof fields)[number];

/** Columns of evidence in the skills chart. No ratings: a mark means a piece of work used it. */
export const skillList = [
  'Experiment design', 'Dataset building', 'Benchmarks and evaluation', 'LLM as judge', 'Error analysis',
  'Calibration and forecasting', 'World models', 'Reproducing papers', 'Interpretability', 'Fine-tuning',
  'Vision-language models', 'Retrieval and embeddings', 'Multilingual NLP', 'Interactive data visualization', 'Pipelines and deployment',
] as const;
export type Skill = (typeof skillList)[number];

export interface Entry {
  id: string; title: string; short: string; org: string; date: string;
  from: string; to?: string; field: Field; skills: Skill[]; points: string[]; links?: Link[];
  /** The main line of the career chart passes through entries marked 'line'; 'branch' splits off it. */
  path?: 'line' | 'branch';
}

/** Where the line goes next. These are the imagined branches at the right edge of the chart. */
export const next = ['A small world model, built from scratch', 'Manipulation policies for a robotic hand', 'World models for ecology'];

/** Undated work between two entries on the main line, written along the thin part of the stroke. */
export const between = [{ after: 'windsor', text: ['Earlier career: supply chain operations,', 'procurement and process optimization'] }];

export const summary = [
  'Machine learning engineer and independent researcher working on one question: when a model succeeds, has it learned the structure of the problem, or cues that happen to correlate with it? I build the datasets and probes that answer it, and am now taking it into world models and model-based learning for embodied agents.',
  'Co-first author and cross-team lead on a 51-language benchmark with the Cohere Labs Open Science Community; 2nd place in the Adaption Labs AutoScientist Challenge.',
];

export const experience: Entry[] = [
  {
    title: 'Co-First Author & Cross-Team Lead',
    id: 'riddles', short: 'CulturalRiddles', from: '2026-04', field: 'Language and evaluation', path: 'branch',
    skills: ['Dataset building', 'Benchmarks and evaluation', 'LLM as judge', 'Error analysis', 'Multilingual NLP', 'Interactive data visualization', 'Pipelines and deployment'],
    org: 'Cohere Labs Open Science Community · Remote',
    date: 'Apr 2026 to present',
    points: [
      'Led data, release and analysis infrastructure for CulturalRiddles: 6,191 riddles written by 167 native speakers from 62 communities in 51 languages, with 28 model configurations evaluated on 170,520 answers; coordinated over 100 annotators and the data, benchmarking, human-evaluation and analysis teams.',
      'Found scoring-definition and coverage issues that were inflating reported results, added automated reconciliation against the paper, and ran an annotation audit that led to re-validating one community whose scores were unreliable.',
      'Built the self-serve contribution pipeline (fork-based submissions validated on every pull request with GitHub Actions, privacy checks, a community registry) and ran the open calls that grew the benchmark in v2 and v3.',
      'Published the full release on Hugging Face (riddles, every scored model answer, 74,383 anonymous native-speaker labels) and a public results dashboard with more than 3,000 automated checks on every build.',
    ],
  },
  {
    title: 'Independent Researcher, World Models & Robot Learning',
    id: 'meta-gradient', short: 'Independent research', from: '2025-10', field: 'World models and robots', path: 'line',
    skills: ['World models', 'Experiment design', 'Interactive data visualization'],
    org: 'The Meta Gradient · Toronto',
    date: 'Oct 2025 to present',
    points: [
      'Notch, a case study: reproduced LeWorldModel (86% vs about 87% reported) and tested whether a world-model planner\'s changes of plan can mark what a robot should remember. Randomised teleport controls and seed probes showed plan change detects real events (AUROC 0.93) but mostly tracks the planner\'s own noise and uncertainty; traced to an endpoint-only planning cost.',
      'Studying imitation learning and VLAs in MuJoCo and LeRobot.',
      'Publish The Meta Gradient, technical essays with derivations, code, and interactive demos; a VAE explainer post reached 34,000+ LinkedIn impressions.',
    ],
  },
  {
    title: 'Machine Learning Engineer Intern',
    id: 'm2m', short: 'ML intern, M2M Tech', from: '2025-02', to: '2025-10', field: 'Machine learning', path: 'line',
    skills: ['Calibration and forecasting', 'Pipelines and deployment'],
    org: 'M2M Tech · Vancouver (Remote)',
    date: 'Feb 2025 to Oct 2025',
    points: [
      'Built end-to-end Python ML pipelines covering data cleaning, feature engineering, XGBoost training, hyperparameter tuning, and probability calibration.',
      'Evaluated models through structured experiments and deployed real-time inference with Docker, FastAPI, and Hugging Face Spaces.',
    ],
  },
  {
    title: 'Buyer / Procurement Analyst',
    id: 'whole-foods', short: 'Procurement, Whole Foods', from: '2021-11', to: '2023-04', field: 'Operations and forecasting', path: 'line',
    skills: ['Calibration and forecasting'],
    org: 'Whole Foods Market · Toronto',
    date: 'Nov 2021 to Apr 2023',
    points: [
      'Forecast demand and managed inventory for a perishable category against a $50K monthly budget, where forecast errors carried direct operational cost.',
      'Analyzed sales, waste, inventory, and vendor performance to balance availability against demand and reduce shrink.',
    ],
  },
];

export const projects: Entry[] = [
  {
    title: 'Probability for AI: Course Portfolio',
    id: 'probability', short: 'Probability for AI', from: '2026-10', to: '2026-11', field: 'Machine learning',
    skills: ['Calibration and forecasting'],
    org: "Stanford, based on CS109 (certificate of completion)",
    date: 'Oct to Nov 2026',
    points: [
      'Built nine interactive tools on the probability modern AI is built on, from finding planets in Kepler data to editing a fact inside GPT-2: conditional probability, independence, random variables, maximum likelihood and gradient ascent, logistic regression, neural networks and probabilistic evaluation.',
      'Final project, Trust Horizon (below), verified by course staff.',
    ],
    links: [
      { label: 'Portfolio', href: trust.portfolio },
      { label: 'Certificate', href: trust.cert },
    ],
  },
  {
    title: 'Trust Horizon: When Do World-Model Dreams Break?',
    id: 'trust-horizon', short: 'Trust Horizon', from: '2026-11', to: '2026-11', field: 'World models and robots',
    skills: ['World models', 'Experiment design', 'Reproducing papers', 'Calibration and forecasting', 'Interactive data visualization'],
    org: "Final project, Stanford's Probability for AI course (certificate of completion)",
    date: 'Nov 2026',
    points: [
      'Turned a world model\'s own uncertainty signals into a probability forecast of when an imagined rollout breaks from reality, over 1,200 dreams from a 350M-parameter world model on MMBench2 (Hansen and Wang, 2026).',
      'Reproduced the paper\'s task ranking (rank correlation 0.84) and showed the signals separate broken from sound dreams 72% of the time, but give zero steps of warning before the median break; on 10 sealed unseen tasks, 86% of dreams broke and the forecast was no better than chance.',
      'Pre-registered predictions and measurement decisions before each phase; published an interactive explainer with real and dreamed frames, calibration and survival curves.',
    ],
    links: [
      { label: 'Interactive explainer', href: trust.app },
      { label: 'Code', href: trust.code },
      { label: 'Course portfolio', href: trust.portfolio },
      { label: 'Certificate', href: trust.cert },
    ],
  },
  {
    title: 'Notch: What Does a Change of Plan Measure?',
    id: 'notch', short: 'Notch', from: '2026-11', to: '2026-11', field: 'World models and robots',
    skills: ['World models', 'Experiment design', 'Reproducing papers', 'Error analysis'],
    org: 'Independent case study',
    date: 'Nov 2026',
    points: [
      'Reproduced LeWorldModel on Two-Room and tested, with randomised teleport controls and seed probes, whether a planner\'s changes of plan track events in the world. They detect real events (AUROC 0.93) but mostly track the planner\'s own noise and uncertainty.',
    ],
    links: [{ label: 'Write-up', href: project.page }, { label: 'Code and data', href: project.code }],
  },
  {
    title: 'Where Does Forgotten Knowledge Go? Auditing Unlearning in English and Tamil',
    id: 'unlearning', short: 'Unlearning audit', from: '2026-11', to: '2026-11', field: 'Language and evaluation',
    skills: ['Experiment design', 'Dataset building', 'LLM as judge', 'Interpretability', 'Fine-tuning', 'Multilingual NLP', 'Interactive data visualization'],
    org: 'Lexsi Labs AI Safety & Alignment Hackathon (with Cohere Labs, Hugging Face)',
    date: 'Nov 2026',
    points: [
      'Built a controlled bilingual testbed (96 invented people, a never-learned twin model) to test whether unlearning removes knowledge or only hides it; chained CircuitKIT circuit discovery with SafeTune NPO unlearning on Tiny Aya Global.',
      'Found that all 34 times a fact was silenced in English, across three versions of the experiment, it was still answered in Tamil, and that unlearned models suppress answers below a never-learned baseline (Jacobian-lens top-10 access 0 to 21% vs 83 to 93%), a detectable trace of unlearning.',
      'Pre-registered every run; validated the automatic judge against 2,022 blind human labels (κ 0.96); published models, data, all run logs and an interactive explainer.',
    ],
    links: [
      { label: 'Space', href: unlearn.space },
      { label: 'Code', href: unlearn.code },
      { label: 'Article', href: unlearn.article },
      { label: 'Models', href: unlearn.models },
      { label: 'Data and logs', href: unlearn.data },
    ],
  },
  {
    title: 'Gridline & Prism: Vision-Language Fine-Tuning for Chart QA',
    id: 'gridline', short: 'Gridline and Prism', from: '2026-08', to: '2026-08', field: 'Machine learning',
    skills: ['Dataset building', 'Benchmarks and evaluation', 'Error analysis', 'Fine-tuning', 'Vision-language models'],
    org: 'Adaption Labs AutoScientist Challenge · 2nd Place',
    date: '2026',
    points: [
      'Built two correct-by-construction chart-QA datasets (one visual style, then ten) with a hand-authored hardset from real StatCan, BLS, ECB, and WHO charts and eight perceptual-difficulty mechanics (truncated and log axes, unlabeled values, near-ties, dual axes).',
      'Fine-tuned LoRA adapters on Gemma-3-27B and Qwen3.5-9B vision-language models across 15 training runs; Gridline won 62% of pairwise comparisons against its base model.',
      'Showed the challenge’s win-rate metric partly rewards easier test sets: with the base model fixed, win rate fell from 62% to 24% as perceptual difficulty and visual variety increased.',
      'Diagnosed a reproducible failure where maximal data-enhancement settings made fine-tuned models worse than their base (31–35% win rate): even with explicit guard instructions, 31.6% of the platform’s rewritten answers diverged from source, including 41 changed numbers.',
    ],
    links: [
      { label: 'Dataset v1', href: HF + 'datasets/vinod-anbalagan/gridline-chartqa' },
      { label: 'Dataset v2', href: HF + 'datasets/vinod-anbalagan/adaption-charts-p2-gold' },
      { label: 'Gridline model', href: HF + 'vinod-anbalagan/gridline' },
      { label: 'Prism model', href: HF + 'vinod-anbalagan/prism' },
    ],
  },
  {
    title: 'Teaching a Pipeline to Hear Silent Films: Multimodal Experiments in Pixeltable',
    id: 'silent-films', short: 'Silent films', from: '2026-12', to: '2026-12', field: 'Machine learning',
    skills: ['Error analysis', 'Vision-language models', 'Retrieval and embeddings', 'Multilingual NLP', 'Pipelines and deployment'],
    org: 'Independent project',
    date: 'Dec 2026',
    points: [
      'Built a silent-film Foley pipeline for clips from The General and Blender\'s open movie Spring; moving from captions to a vision-language model to a hand-written action log as an oracle showed sound retrieval works once the action is described correctly, so perception is the bottleneck.',
      'Measured vision-language hallucination on a street clip with CHAIR-i against YOLOX detections: the model mostly omitted objects rather than inventing them.',
      'Made a searchable, five-language subtitled lecture with Whisper, a sentence-embedding index and Helsinki-NLP translation models.',
    ],
    links: [
      { label: 'Code', href: 'https://github.com/VinodAnbalagan/pixeltable-multimodal-lab' },
      { label: 'Write-up', href: SUB + 'teaching-a-pipeline-to-hear-silent' },
    ],
  },
  {
    title: 'DocuNative: Offline Cross-Lingual Document QA',
    id: 'docunative', short: 'DocuNative', from: '2026-03', to: '2026-03', field: 'Language and evaluation',
    skills: ['Benchmarks and evaluation', 'Retrieval and embeddings', 'Multilingual NLP', 'Pipelines and deployment'],
    org: 'Cohere Expedition Hackathon',
    date: 'Mar 2026',
    points: [
      'Privacy-first document QA for newcomers: ask about a foreign-language document in your own language and get answers with source quotes and a hallucination trust score, with nothing leaving the device.',
      'Pipeline lead on a 7-person team: RAG with BGE-M3, ChromaDB, Tiny Aya via llama.cpp, and mDeBERTa NLI verification; 9,000+ evaluations across Chinese, Hindi, and Polish showed cross-lingual embedding quality, not LLM capability, was the main bottleneck.',
    ],
    links: [
      { label: 'Project', href: 'https://github.com/docunative-AI/docunative' },
      { label: 'Write-up', href: SUB + 'on-building-offline-ai-for-people' },
    ],
  },
  {
    title: 'Agricultural Advisory Datasets',
    id: 'agri', short: 'Tamil farming data', from: '2026-04', to: '2026-04', field: 'Language and evaluation',
    skills: ['Dataset building', 'LLM as judge', 'Multilingual NLP'],
    org: 'Adaption Labs Uncharted Data Challenge · Grade A (9.4/10)',
    date: '2026',
    points: [
      '187 curated Tamil Q&A records (48 crops, 20 categories) from Kisan Call Centre logs, TNAU, and ICAR sources over 10 iterative submissions, with honorary recognition from Sara Hooker; extended to 718 records in 11 Indian languages using a layered regex and local LLM-as-judge filter.',
    ],
    links: [
      { label: 'Tamil', href: HF + 'datasets/vinod-anbalagan/tamil-agri-advisory-qa' },
      { label: '11-language', href: HF + 'datasets/vinod-anbalagan/indian-agri-advice-multilingual' },
    ],
  },
];

export const education: Entry[] = [
  { id: 'uoft', title: 'Machine Learning Foundations', short: 'ML Foundations, U of Toronto', org: 'University of Toronto', date: 'Mar 2025 to Jul 2025', from: '2025-03', to: '2025-07', field: 'Machine learning', skills: [], points: [] },
  { id: 'windsor', title: 'MASc, Electronic & Computer Science Engineering', short: 'MASc, Windsor', org: 'University of Windsor', date: '2010 to 2012', from: '2010-09', to: '2012-08', field: 'Electronics', path: 'line', skills: [], points: ['Thesis: An Exploration of the Feasibility of FPGA Implementation of Face Recognition using Eigenfaces'] },
  { id: 'anna', title: 'BE, Electronics & Communication Engineering', short: 'BE, Anna University', org: 'Anna University', date: '2004 to 2008', from: '2004-09', to: '2008-05', field: 'Electronics', path: 'line', skills: [], points: [] },
];

export const interests = ['World models for embodied agents', 'Model-based RL and robot learning', 'World-model architectures and learning algorithms', 'Representation learning and probing'];

export const publications: { title: string; authors: string; venue: string; links: Link[] }[] = [
  {
    title: 'A Multicultural Benchmark of Riddles',
    authors: 'V. Anbalagan et al.',
    venue: `${arxiv.id ? `arXiv:${arxiv.id}, 2026` : 'arXiv preprint, 2026'} · MRL 2026 (Workshop on Multilingual Representation Learning) at EMNLP, Budapest · under review at TACL`,
    links: [...(arxiv.url ? [{ label: arxiv.id ? `arXiv:${arxiv.id}` : 'arXiv', href: arxiv.url }] : []), { label: 'Research blog (co-author)', href: riddles.blog }, { label: 'Dashboard', href: riddles.dashboard }, { label: 'Dataset', href: riddles.dataset }],
  },
];

export const essays = [
  { t: 'The Architecture of Dreams', d: 'How neural networks learned to imagine', h: SUB + 'the-architecture-of-dreams-how-neural' },
  { t: 'Freezing the Noise', d: 'How one line of algebra made sampling differentiable', h: SUB + 'freezing-the-noise' },
  { t: 'Finding the Manifold', d: 'Where neural networks land, with a live demo', h: SUB + 'finding-the-manifold-where-neural' },
];

/** The plain list on the printed CV. */
export const toolbox = [
  ['ML / Deep Learning', 'PyTorch · JAX · Hugging Face Transformers · LoRA/PEFT · VLM fine-tuning · scikit-learn · XGBoost'],
  ['Research & Evaluation', 'Experiment design · benchmark construction · LLM/VLM evaluation · LLM-as-judge · error analysis · data validation'],
  ['Retrieval & NLP', 'RAG · embeddings · ChromaDB · multilingual NLP'],
  ['ML Engineering', 'Docker · FastAPI · GitHub Actions · MLflow · Weights & Biases · AWS · Git · Hugging Face Hub and Spaces · Gradio · llama.cpp'],
  ['Programming & Viz', 'Python · SQL · Bash · Matplotlib · Plotly'],
];

// `mark` is a short symbol for the subject, drawn as an ink seal. Issuers' logos are not used:
// Stanford and NVIDIA both require written permission.
export const certs = [
  { mark: 'P(x)', title: 'Probability for AI', by: 'Stanford University', year: '2026', href: trust.cert },
  { mark: 'π', title: 'Reinforcement Learning Specialization', by: 'University of Alberta', year: '2026' },
  { mark: 'ML', title: 'ML Summer School', by: 'Cohere Labs', year: '2026' },
  { mark: 'AI', title: 'Azure AI-900', by: 'Microsoft', year: '2025' },
  { mark: 'Py', title: 'Python Professional Certificate', by: 'OpenEDG', year: '2025' },
  { mark: '∇', title: 'Machine Learning Specialization', by: 'Stanford Online', year: '2024' },
  { mark: 'GPU', title: 'AI Infrastructure and Operations Fundamentals', by: 'NVIDIA', year: '2024' },
];

export const contact = [
  { label: 'Email', value: site.email, href: `mailto:${site.email}` },
  { label: 'LinkedIn', value: 'in/vinod-anbalagan', href: links.linkedin },
  { label: 'GitHub', value: 'VinodAnbalagan', href: links.github },
  { label: 'Hugging Face', value: 'vinod-anbalagan', href: links.huggingface },
  { label: 'Substack', value: 'The Meta Gradient', href: links.substack },
];

