/** Every interactive diagram in the library. Topic content links to these ids. */
export const DIAGRAM_IDS = [
  'ppf', 'supply-demand', 'ped', 'yed', 'xed', 'pes', 'consumer-producer-surplus',
  'negative-externality', 'positive-externality', 'indirect-tax', 'subsidy',
  'maximum-price', 'minimum-price', 'ad-as', 'lras-keynesian', 'economic-growth',
  'multiplier-circular-flow', 'phillips-curve', 'lorenz-curve', 'cost-curves',
  'perfect-competition', 'monopoly', 'kinked-demand', 'labour-market',
  'minimum-wage', 'monopsony', 'exchange-rate', 'tariff',
] as const;
export type DiagramId = (typeof DIAGRAM_IDS)[number];
