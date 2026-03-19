export interface MoonshotConfig {
  apiKey: string;
  model: string;
}

export function getMoonshotConfig(): MoonshotConfig {
  const apiKey = process.env.MOONSHOT_API_KEY?.trim();
  const model = process.env.MOONSHOT_MODEL?.trim();

  if (!apiKey) {
    throw new Error('MOONSHOT_API_KEY no está configurada en variables de entorno');
  }

  return {
    apiKey,
    model: model || 'kimi-thinking-preview',
  };
}
