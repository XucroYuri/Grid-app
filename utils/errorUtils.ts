
/**
 * Centralized Error Parsing Utility
 * Converts various error shapes (API responses, SDK errors, JS Exceptions) into user-friendly strings.
 */

export const getFriendlyErrorMessage = (error: any): string => {
  if (!error) return "An unknown error occurred.";
  if (typeof error === 'string') return error;

  const msg = error.message || '';

  // --- Gemini / Google GenAI Specifics ---
  if (msg.includes('API_KEY') || msg.includes('401')) {
      return "Authentication Failed: Invalid API Key. Please check your settings.";
  }
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) {
      return "Access Denied (403): Your API Key does not have permission for the selected model. This often happens with 'Gemini 3 Pro Image' if you're on a free tier or restricted region. Try generating in standard 1K resolution.";
  }
  if (msg.includes('404') || msg.includes('NOT_FOUND')) {
      return "Model Not Found: The selected model is not available or deprecated.";
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.includes('Quota')) {
      return "Quota Exceeded (429): The API is busy or you hit your rate limit. Please try again later.";
  }
  if (msg.includes('503') || msg.includes('Overloaded')) {
      return "Service Overloaded (503): Google's servers are busy. Retrying usually helps.";
  }
  if (msg.includes('SAFETY') || msg.includes('blocked')) {
      return "Safety Block: The content generated was flagged by safety filters.";
  }
  if (msg.includes('RECITATION')) {
      return "Copyright Block: The content matches protected material.";
  }

  // --- Sora.hk Specifics ---
  if (msg.includes('1012')) return "Sora.hk: Insufficient Balance.";
  if (msg.includes('1001')) return "Sora.hk: Invalid Parameters.";

  // --- Network / Fetch ---
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return "Network Error: Please check your internet connection.";
  }

  // --- File System ---
  if (msg.includes('File too large')) return msg;
  if (msg.includes('Invalid file type')) return msg;

  // Generic Fallback
  return `System Error: ${msg}`;
};

export const logError = (context: string, error: any) => {
    const timestamp = new Date().toISOString();
    const friendlyMsg = getFriendlyErrorMessage(error);
    console.error(`[${timestamp}] [${context}]`, error);
    // In a real app, you would send this to Sentry/LogRocket here
    return friendlyMsg;
};
