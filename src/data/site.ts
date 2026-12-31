// All site content lives here. Edit this file to update text, links and project status.

export const site = {
  name: 'Vinod Anbalagan',
  role: 'ML engineer · independent researcher · Toronto',
  headline: 'ML Engineer & Independent Researcher · World Models, Robot Learning & Representation Learning',
  identity:
    'World models and robot learning: how an agent learns a model of the world, and how it uses that model to act.',
  description:
    'Vinod Anbalagan: ML engineer and independent researcher working on world models, robot learning and evaluation.',
  email: 'vinodanbalagan@gmail.com',
  // Put your headshot at public/me.jpg (square works best). Until then a placeholder is shown.
  photo: '/me.jpg',
  about: [
    "I work on world models and robot learning: how an agent learns a model of the world, and how it uses that model to plan and act. Right now I'm building a small world model from scratch and training manipulation policies for a robotic hand. Longer term, I want to bring world models to ecology, to help understand and conserve living systems.",
  ],
  openTo:
    'Open to research engineer, research assistant, and research internship opportunities, as well as funded MS/PhD positions, in world models, embodied AI and robot learning, representation learning, multimodal AI, and scientific ML.',
};

// Short, dated items for the home page. Newest first.
export const news = [
  { date: 'Dec 2026', text: 'New essay: Teaching a Pipeline to Hear Silent Films. Three multimodal experiments in Pixeltable: silent-film Foley, a hallucination checker, and a lecture in five languages.', href: 'https://vinodanbalagan.substack.com/p/teaching-a-pipeline-to-hear-silent' },
  { date: 'Nov 2026', text: 'Completed Stanford\'s Probability for AI course, built on CS109, with Trust Horizon as my final project.', href: 'https://pai.stanford.edu/pai1/portfolio/G3ekgNMuJEcKuLX3mMLa9ghipnv1' },
  { date: 'Nov 2026', text: 'Notch, a case study: a world-model planner\'s changes of plan detect real events, but mostly track its own noise and uncertainty. Write-up, code and data are public.', href: 'https://vinodanbalagan.github.io/notch/' },
  { date: 'Nov 2026', text: 'Trust Horizon: over 1,200 world-model dreams, the model\'s own uncertainty signals proved good alarms but not forecasts. Interactive explainer is live.', href: 'https://vinodanbalagan.github.io/trust-horizon/' },
  { date: 'Nov 2026', text: 'New project: Where Does Forgotten Knowledge Go? Facts silenced in English were still answered in Tamil, all 34 times. Interactive explainer, models and every run log are public.', href: '/research#unlearning' },
  { date: 'Oct 2026', text: 'CulturalRiddles is on arXiv, with a Cohere Labs research blog I co-wrote and a public results dashboard I built.', href: 'https://arxiv.org/abs/2610.29968' },
  { date: 'Oct 2026', text: 'Finished The Architecture of Dreams, a three-part series on world models, on The Meta Gradient.', href: 'https://vinodanbalagan.substack.com/p/the-architecture-of-dreams-part-3' },
  { date: '2026', text: '2nd place, Data and Visualization track, Adaption Labs AutoScientist Challenge.', href: '/cv' },
];

export const links = {
  linkedin: 'https://www.linkedin.com/in/vinod-anbalagan/',
  github: 'https://github.com/VinodAnbalagan',
  huggingface: 'https://huggingface.co/vinod-anbalagan',
  substack: 'https://vinodanbalagan.substack.com',
};

// arXiv preprint for CulturalRiddles. Fill both in once the listing is live; links appear automatically.
export const riddles = {
  blog: 'https://cohere.com/research/papers/culturalriddles-2026-10-22',
  dashboard: 'https://huggingface.co/spaces/CohereLabsCommunity/CulturalRiddles',
  dashboardEmbed: 'https://coherelabscommunity-culturalriddles.static.hf.space/index.html',
  dataset: 'https://huggingface.co/datasets/CohereLabsCommunity/CulturalRiddles',
  quiz: 'https://culturalriddles.ai/',
};

// Trust Horizon: when do world-model dreams break? (Stanford probability for AI, final project, Nov 2026)
export const trust = {
  title: 'Trust Horizon',
  question: 'When do world-model dreams break?',
  context: "Final project, Stanford's Probability for AI course",
  date: 'Nov 2026',
  cert: 'https://pai.stanford.edu/pai1/certificate/idvoct',
  portfolio: 'https://pai.stanford.edu/pai1/portfolio/G3ekgNMuJEcKuLX3mMLa9ghipnv1',
  app: 'https://vinodanbalagan.github.io/trust-horizon/',
  code: 'https://github.com/VinodAnbalagan/trust-horizon',
  thumb: '/img/trust-horizon.svg',
};

// Where Does Forgotten Knowledge Go? Unlearning audit (Lexsi Labs AI Safety & Alignment Hackathon, Nov 2026).
export const unlearn = {
  title: 'Where Does Forgotten Knowledge Go?',
  subtitle: 'Auditing Unlearning in English and Tamil',
  event: 'Lexsi Labs AI Safety & Alignment Hackathon (with Cohere Labs, Hugging Face)',
  date: 'Nov 2026',
  space: 'https://huggingface.co/spaces/vinod-anbalagan/where-forgotten-knowledge-goes',
  code: 'https://github.com/VinodAnbalagan/unlearn-audit-tiny-aya',
  article: 'https://vinodanbalagan.substack.com/p/where-does-forgotten-knowledge-go',
  models: 'https://huggingface.co/collections/vinod-anbalagan/where-does-forgotten-knowledge-go-models-6af482145d0cf8e6a2efd8f9',
  data: 'https://huggingface.co/collections/vinod-anbalagan/where-does-forgotten-knowledge-go-data-and-logs-6af48214756c4d246ff2ef18',
  thumb: 'https://cdn-thumbnails.huggingface.co/social-thumbnails/spaces/vinod-anbalagan/where-forgotten-knowledge-goes.png',
};

export const arxiv = {
  id: '2610.29968',// e.g. '2610.12345'
  url: 'https://arxiv.org/abs/2610.29968',// e.g. 'https://arxiv.org/abs/2610.12345'
};

// Notch: a completed case study on what a world-model planner's changes of plan measure.
export const project = {
  name: 'Notch',
  question: 'What does a change of plan measure?',
  anchor: '/research#notch',
  page: 'https://vinodanbalagan.github.io/notch/',
  code: 'https://github.com/VinodAnbalagan/notch',
  thumb: '/img/notch.svg',
};

export interface Essay {
  title: string;
  dek: string;
  date: string;
  href: string;
  group: 'Research blogs' | 'Interpretability & safety' | 'Learning & world models' | 'Data & evaluation' | 'Perspectives';
  byline?: string;
  img?: string;
}

const S = links.substack + '/p/';

// Thumbnails: Substack cover images, resized and cropped by Substack's image CDN.
const sub = (file: string) =>
  'https://substackcdn.com/image/fetch/w_480,h_300,c_fill,f_auto,q_auto:good,g_auto/' +
  encodeURIComponent('https://substack-post-media.s3.amazonaws.com/public/images/' + file);
export const COHERE_IMG = 'https://cdn.sanity.io/images/rjtqmwfu/web3-prod/cf26294b858a2a8755d915258c671d8cbf2316b2-1920x1080.svg';

export const writing: Essay[] = [
  { title: 'Teaching a Pipeline to Hear Silent Films', dek: 'Silent-film Foley, a hallucination checker and a lecture in five languages, built with Pixeltable. Sound retrieval worked once the action was described correctly: perception was the bottleneck.', date: '2026-12-19', href: S + 'teaching-a-pipeline-to-hear-silent', img: sub('bb22427b-d35e-4051-b6d3-b62db3afe2cc_720x588.gif'), group: 'Data & evaluation' },
  { title: 'Where Does Forgotten Knowledge Go?', dek: 'I made a model forget. Facts unlearned in English were still answered in Tamil, and the unlearned model left a trace a never-learned model does not.', date: '2026-11-14', href: S + 'where-does-forgotten-knowledge-go', img: sub('981e9280-6c4f-4280-a288-28dcec9009a2_830x842.gif'), group: 'Interpretability & safety' },
  { title: 'CulturalRiddles: Where Models Fall Short', dek: 'Original riddles from 62 cultures, and what 28 language models get wrong about them: regional gaps, made-up answers, and a pull toward the familiar.', date: '2026-10-22', href: 'https://cohere.com/research/papers/culturalriddles-2026-10-22', img: COHERE_IMG, group: 'Research blogs', byline: 'Cohere Labs research blog · co-written with Tianyi Hu, Madeline Smith and Julia Kreutzer' },
  { title: 'The Architecture of Dreams, Part 3: Does Looking Right Mean Understanding?', dek: 'Genie, V-JEPA 2, and Physics-IQ.', date: '2026-10-11', href: S + 'the-architecture-of-dreams-part-3', img: sub('13854aba-95da-4ca6-a8c5-4c9fda244321_855x570.gif'), group: 'Learning & world models' },
  { title: 'The Architecture of Dreams, Part 2: What Should a World Model Predict?', dek: 'MuZero, DreamerV3, TD-MPC2.', date: '2026-09-28', href: S + 'the-architecture-of-dreams-part-2', img: sub('9009847b-9145-4da7-b6a5-5b5a858597ec_1071x351.gif'), group: 'Learning & world models' },
  { title: 'Freezing the Noise', dek: 'How one line of algebra made sampling differentiable.', date: '2026-09-18', href: S + 'freezing-the-noise', img: sub('49de1f00-a8a7-468c-86b0-f09e8d2e2e95_880x475.gif'), group: 'Learning & world models' },
  { title: 'The Architecture of Dreams, Part 1: How Neural Networks Learned to Imagine', dek: 'World Models, PlaNet, Dreamer.', date: '2026-09-14', href: S + 'the-architecture-of-dreams-how-neural', img: sub('48ec3d31-65db-4898-939c-f13f1b937f3a_2308x1288.png'), group: 'Learning & world models' },
  { title: 'Finding the Manifold', dek: 'Where neural networks land: the geometry of optimisation, with a live demo.', date: '2026-01-06', href: S + 'finding-the-manifold-where-neural', img: sub('f33d9886-bc83-42b4-9028-dcc1a79df2bb_1366x770.png'), group: 'Learning & world models' },
  { title: 'On Building Offline AI for People Who Actually Need It', dek: 'What 9,000 evaluation pairs taught us about multilingual retrieval.', date: '2026-04-01', href: S + 'on-building-offline-ai-for-people', img: sub('e1b5460a-9d39-4b53-82ac-7b9aaff823f3_1408x768.png'), group: 'Data & evaluation' },
  { title: 'Building the Dataset Tamil Farmers Deserve', dek: 'Why brute-force AI fails the Global South.', date: '2026-04-09', href: S + 'building-the-dataset-tamil-farmers', img: sub('a1c9b458-819d-4530-8dc8-338332802547_2080x1000.png'), group: 'Data & evaluation' },
  { title: 'The Breakthrough', dek: 'What 10 Grade B runs taught me about data quality.', date: '2026-04-18', href: S + 'the-breakthrough-what-10-grade-b', img: sub('8a898da1-4660-4827-af0a-289025a571e4_1408x768.png'), group: 'Data & evaluation' },
  { title: 'If AI Will Shape the World, the World Must Help Govern It', dek: 'Open weights, legitimacy, and who gets to participate in science.', date: '2026-08-01', href: S + 'if-ai-will-shape-the-world-the-world', img: sub('94e61316-6abb-460a-8d2e-348f43cab22d_1600x806.jpeg'), group: 'Perspectives' },
  { title: 'NeurIPS 2025: The Year We Admitted We Were Lost', dek: 'And found a better map. Notes on the conference that challenged scaling orthodoxy.', date: '2025-12-15', href: S + 'neurips-2025-the-year-we-admitted', img: sub('68061b19-bb87-4aa4-9c17-c079d18f3d8f_1584x672.png'), group: 'Perspectives' },
  { title: 'Animals, Ghosts, and Chimeras', dek: 'The AI debate that will define the next decade.', date: '2025-10-24', href: S + 'animals-ghosts-and-chimeras-the-ai', img: sub('07382879-d0f2-46e1-ada8-69cd69392098_1408x768.jpeg'), group: 'Perspectives' },
];

export const fmtDate = (d: string) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// Tools built in Stanford's Probability for AI, newest first. Screenshots are in public/img/pai.
const PAI = (id: string) => ({ href: `${trust.portfolio}/${id}`, img: `/img/pai/${id}.webp` });
export const tools = [
  { title: 'Forest or farmland?', dek: 'Turns what a satellite sees into the chance that a patch of land is forest.', date: '2026-11-27', ...PAI('forest-or-farmland') },
  { title: 'The AI doctor', dek: "Finds out whether an AI doctor's stated chances mean what they say.", date: '2026-11-16', ...PAI('ai-doctor') },
  { title: 'Rewrite GPT-2', dek: 'Finds where GPT-2 keeps the fact that the Louvre is in Paris, then trains a copy to believe another city.', date: '2026-11-09', ...PAI('rewrite-gpt2') },
  { title: 'Planet hunters', dek: 'Turns what the Kepler telescope saw into the chance that a dip in starlight is a planet.', date: '2026-11-03', ...PAI('planet-hunters') },
  { title: 'The Hidden Chamber', dek: 'Finds a hollow inside a pyramid by counting muons.', date: '2026-10-30', ...PAI('hidden-chamber') },
  { title: 'Small Art Model', dek: 'Paintings drawn by a story of random choices.', date: '2026-10-22', ...PAI('small-art-model') },
  { title: 'Medical Test Detective', dek: 'What a positive test result really means.', date: '2026-10-20', ...PAI('medical-bayes') },
  { title: 'Inference Time Calculator', dek: 'How many copies of an AI model until at least one fixes the bug?', date: '2026-10-14', ...PAI('inference-time') },
  { title: 'Word Detective', dek: 'What a single word says about whether a text was written by AI.', date: '2026-10-14', ...PAI('ai-text') },
];

// Selected work on the home page, in order. `figure` names a component in src/components/figures
// (see the map at the top of src/pages/index.astro); leave it out and `thumb` is shown instead.
export const work: { title: string; sub: string; status: string; href: string; figure?: string; thumb?: string; tags: { label: string; href: string }[] }[] = [
  {
    title: 'CulturalRiddles', figure: 'riddles',
    sub: 'Original riddles from 62 communities in 51 languages, and what 28 model configurations get wrong about them. I am co-first author and cross-team lead, with the Cohere Labs Open Science Community.',
    status: 'arXiv preprint, October 2026. Presented at MRL 2026 (EMNLP), under review at TACL.',
    href: '/research#culturalriddles',
    tags: [{ label: 'Paper', href: arxiv.url }, { label: 'Blog', href: riddles.blog }, { label: 'Dashboard', href: riddles.dashboard }, { label: 'Dataset', href: riddles.dataset }],
  },
  {
    title: unlearn.title, figure: 'unlearning',
    sub: 'I taught a model facts about invented people, made it forget them in English, then asked in Tamil. Did it really forget, or just learn to hide the answer?',
    status: 'Lexsi Labs AI Safety & Alignment Hackathon, November 2026.',
    href: '/research#unlearning',
    tags: [{ label: 'Interactive Space', href: unlearn.space }, { label: 'Article', href: unlearn.article }, { label: 'Code', href: unlearn.code }],
  },
  {
    title: trust.title, figure: 'trust',
    sub: "When do world-model dreams break? Over 1,200 dreams, a model's own uncertainty signals proved good alarms, not forecasts: no warning before the median break.",
    status: `${trust.context}, ${trust.date}.`,
    href: '/research#trust-horizon',
    tags: [{ label: 'Interactive explainer', href: trust.app }, { label: 'Code', href: trust.code }, { label: 'Course portfolio', href: trust.portfolio }],
  },
  {
    title: project.name, figure: 'notch',
    sub: "What does a change of plan measure? A world-model planner's changes of plan detect real events, but mostly track the planner's own noise and uncertainty.",
    status: 'Case study, independent research, November 2026.',
    href: '/research#notch',
    tags: [{ label: 'Write-up', href: project.page }, { label: 'Code and data', href: project.code }],
  },
];
