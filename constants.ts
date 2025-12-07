export const DEFAULT_PROMPT = `Ultra-realistic cinematic police chase at night in a modern city. A police officer in a patrol car aggressively chases a sport motorcycle through wet streets reflecting neon lights. The motorcycle weaves through traffic at high speed while the police car skids around sharp corners with flashing red and blue lights. Rain falling, sparks flying from tires, dramatic lighting, handheld camera shake, slow-motion shots during near-misses, intense action movie style, 4K ultra detail, motion blur, realistic physics, cinematic color grading, shallow depth of field, dynamic camera angles, dramatic tension.`;

export const MODEL_OPTIONS = [
  { value: 'veo-3.1-fast-generate-preview', label: 'Veo Fast (Quick Preview)' },
  { value: 'veo-3.1-generate-preview', label: 'Veo Pro (High Quality)' },
];

export const ASPECT_RATIOS = [
  { value: '16:9', label: '16:9 Landscape' },
  { value: '9:16', label: '9:16 Portrait' },
];

export const RESOLUTIONS = [
  { value: '720p', label: '720p HD' },
  { value: '1080p', label: '1080p FHD' },
];

export const LOADING_MESSAGES = [
  "Initializing creative synthesis...",
  "Analyzing prompt dynamics...",
  "Rendering scene geometry...",
  "Applying cinematic lighting...",
  "Simulating physics engines...",
  "Composing final frames...",
  "Polishing visual effects...",
  "Finalizing render output..."
];