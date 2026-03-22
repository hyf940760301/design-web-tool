export const AI_CONFIG = {
  gemini: {
    model: 'gemini-2.5-pro',
    apiKey: process.env.GEMINI_API_KEY || '',
    generationConfig: {
      maxOutputTokens: 65536,
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
    },
  },

  circuitBreaker: {
    timeout: 120_000,
    errorThresholdPercentage: 5,
    resetTimeout: 30_000,
    volumeThreshold: 5,
  },

  coach: {
    maxQuestions: 15,
    generationConfig: {
      maxOutputTokens: 8192,
      temperature: 0.6,
      topP: 0.9,
    },
  },
} as const;
