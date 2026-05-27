const readRuntimeEnv = (key: string): string => {
  const runtimeProcess = (globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }).process;
  return runtimeProcess?.env?.[key] || '';
};

export const hasGeminiRuntimeKey = (): boolean => {
  const compileTimeKey = process.env.API_KEY || process.env.GEMINI_API_KEY || '';
  return Boolean(
    compileTimeKey.trim() ||
    readRuntimeEnv('API_KEY').trim() ||
    readRuntimeEnv('GEMINI_API_KEY').trim()
  );
};
