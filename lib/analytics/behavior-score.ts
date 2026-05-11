export type BehaviorClassification = 'frio' | 'curioso' | 'interessado' | 'quente' | 'recorrente';

interface BehaviorScoreParams {
  visits: number;
  whatsapp_opened: boolean;
  first_seen_at: string;
  last_seen_at: string;
}

interface BehaviorScoreResult {
  score: number;
  classification: BehaviorClassification;
}

/**
 * Calcula o Score Comportamental Progressivo (0-100)
 */
export function calculateBehaviorScore(params: BehaviorScoreParams): BehaviorScoreResult {
  let score = 0;

  // 1. Pontos por Volume de Visitas (Máx 40)
  // Cada visita demonstra interesse contínuo
  score += Math.min(params.visits * 10, 40);

  // 2. Pontos por Recorrência Temporal (Máx 20)
  // Se o lead volta em dias diferentes, é mais qualificado
  const first = new Date(params.first_seen_at).getTime();
  const last = new Date(params.last_seen_at).getTime();
  const diffHours = (last - first) / (1000 * 60 * 60);

  if (diffHours > 24) score += 20; // Voltou após 1 dia
  else if (diffHours > 2) score += 10;  // Voltou no mesmo dia

  // 3. Pontos por Intenção de Conversão (Máx 40)
  // Se já clicou para abrir o WhatsApp em alguma sessão
  if (params.whatsapp_opened) {
    score += 40;
  }

  // 4. Classificação Final
  let classification: BehaviorClassification = 'frio';
  if (score >= 81) classification = 'recorrente';
  else if (score >= 61) classification = 'quente';
  else if (score >= 41) classification = 'interessado';
  else if (score >= 21) classification = 'curioso';

  return { score, classification };
}
