import type { DiagramSpec, Pt } from './types';

/**
 * The rest of the diagram library (everything except the three reference diagrams in core.ts).
 * Coordinates: 0–100 on both axes, origin bottom-left. Curved shapes are sampled from explicit
 * functions so that every marked intersection lies exactly on the curves it joins.
 */
const r = (v: number) => Math.round(v * 100) / 100;
/** Sample y = f(x) from x = a to x = b in n equal steps. */
const plot = (f: (x: number) => number, a: number, b: number, n = 16): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [r(x), r(f(x))] as Pt; });

// ── PPF: quarter circles centred on the origin (concave to the origin) ──
const ppf1 = (x: number) => Math.sqrt(80 * 80 - x * x);
/** Quarter circle sampled by angle so the curve stays smooth where it meets the x-axis. */
const arc = (rad: number, n = 18): Pt[] => Array.from({ length: n + 1 }, (_, i) => { const t = (Math.PI / 2) * (i / n); return [r(rad * Math.sin(t)), r(rad * Math.cos(t))] as Pt; });

// ── Keynesian LRAS: horizontal to x = 45, quarter-ellipse to (76, 80), then vertical ──
const kAS = (x: number) => 80 - 55 * Math.sqrt(Math.max(0, 1 - ((x - 45) / 31) ** 2));
const keynesLRAS: Pt[] = [[4, 25], [20, 25], [35, 25], ...Array.from({ length: 11 }, (_, i) => { const t = (Math.PI / 2) * (i / 10); return [r(45 + 31 * Math.sin(t)), r(80 - 55 * Math.cos(t))] as Pt; }), [76, 88], [76, 95]];

// ── Multiplier diagram AS: horizontal to x = 60, quarter-ellipse to (85, 85), then vertical ──
const multAS: Pt[] = [[3, 30], [20, 30], [40, 30], [50, 30], ...Array.from({ length: 11 }, (_, i) => { const t = (Math.PI / 2) * (i / 10); return [r(60 + 25 * Math.sin(t)), r(85 - 55 * Math.cos(t))] as Pt; }), [85, 95]];

// ── Phillips curves ──
const srpc1 = (u: number) => 900 / (u + 5) + 2; // passes through (45, 20)
const srpc2 = (u: number) => 900 / (u + 5) + 14; // passes through (45, 32)

// ── Lorenz curves (100% = 90 units). Gini for p^k is (k − 1)/(k + 1). ──
const lorenz1 = (x: number) => 90 * (x / 90) ** 2.5; // Gini ≈ 0.43
const lorenz2 = (x: number) => 90 * (x / 90) ** 1.6; // Gini ≈ 0.23

// ── Short-run cost curves from TVC = 55Q − 0.6Q² + 0.004Q³ (scaled) and TFC = 600 ──
const AVC = (q: number) => 55 - 1.2 * q + 0.012 * q * q; // min at q = 50, value 25
const MCsr = (q: number) => 55 - 2.4 * q + 0.036 * q * q; // min at q = 33.3; cuts AVC at q = 50
const AFC = (q: number) => 600 / q;
const ATC = (q: number) => AFC(q) + AVC(q); // min at q ≈ 57.55, value ≈ 36.1, where MC = ATC
const qATCmin = 57.55;

// ── Perfectly competitive firm (firm panel origin at x = 50) ──
const pcF = 10976 * 0.03;
const pcAC = (x: number) => { const q = x - 50; return pcF / q + 40 - 1.26 * q + 0.03 * q * q; }; // min at x = 78, value 40
const pcMC = (x: number) => { const q = x - 50; return 40 - 2.52 * q + 0.09 * q * q; }; // = 60 at x ≈ 84.45
const pcQ1 = 84.45, pcAC1 = r(pcAC(84.45));

// ── Monopoly: AR = 90 − 0.8Q, MR = 90 − 1.6Q; TC = 1000 + 26Q − 0.6Q² + 0.01Q³ ──
// MC = MR at Q = 40 (MC rising); min AC = 41 at Q = 50 where MC = AC; MC = AR at Q = 53.33.
const mAC = (q: number) => 1000 / q + 26 - 0.6 * q + 0.01 * q * q;
const mMC = (q: number) => 26 - 1.2 * q + 0.03 * q * q;
const mQa = 53.33, mPa = r(90 - 0.8 * mQa);

export const libraryDiagrams: DiagramSpec[] = [
  // ─────────────────────────────────────────────── PPF
  {
    id: 'ppf',
    title: 'Production possibility frontier',
    topics: ['1.1.3', '1.1.4', '2.5.1'],
    summary: 'A PPF shows the maximum combinations of two goods an economy can produce with its resources fully and efficiently employed. Its concave shape reflects increasing opportunity cost.',
    xLabel: 'Consumer goods',
    yLabel: 'Capital goods',
    elements: [
      { key: 'PPF1', kind: 'curve', points: arc(80), label: 'PPF₁', tone: 'supply', smooth: true },
      { key: 'A', kind: 'point', at: [40, r(ppf1(40))], label: 'A' },
      { key: 'B', kind: 'point', at: [30, 40], label: 'B', tone: 'loss' },
      { key: 'C', kind: 'point', at: [60, 60], label: 'C', tone: 'muted' },
      { key: 'X', kind: 'point', at: [20, r(ppf1(20))], label: 'X' },
      { key: 'Y', kind: 'point', at: [60, r(ppf1(60))], label: 'Y' },
      { key: 'gX', kind: 'guide', at: [20, r(ppf1(20))], xTick: '20', yTick: '77' },
      { key: 'gA', kind: 'guide', at: [40, r(ppf1(40))], xTick: '40', yTick: '69' },
      { key: 'gY', kind: 'guide', at: [60, r(ppf1(60))], xTick: '60', yTick: '53' },
      { key: 'oc1', kind: 'text', at: [30, 80], text: '−8 capital', tone: 'cost', anchor: 'start' },
      { key: 'oc2', kind: 'text', at: [63, 64], text: '−16 capital', tone: 'loss', anchor: 'start' },
      { key: 'PPF2', kind: 'curve', points: arc(92), label: 'PPF₂', labelAt: 'start', tone: 'gain', smooth: true },
      { key: 'grow', kind: 'arrow', from: [76.2, 27.7], to: [85.6, 31.2], tone: 'highlight' },
    ],
    steps: [
      { title: 'The frontier', text: 'PPF₁ shows every combination of consumer and capital goods the economy can produce when all resources are fully and efficiently employed. Any point on the curve, such as A, is productively efficient.', show: ['PPF1', 'A'] },
      { title: 'Inside and outside', text: 'Point B lies inside the frontier: resources are unemployed or used inefficiently (e.g. in a recession), so more of both goods could be produced. Point C lies outside: it is unattainable with current resources and technology — this is scarcity.', show: ['PPF1', 'A', 'B', 'C'], highlight: ['B', 'C'] },
      { title: 'Opportunity cost', text: 'Moving along the PPF means giving up one good to get more of the other. From X to A, 20 more consumer goods cost about 8 units of capital goods; from A to Y the next 20 cost about 16. The opportunity cost rises.', show: ['PPF1', 'X', 'A', 'Y', 'gX', 'gA', 'gY', 'oc1', 'oc2'], highlight: ['oc1', 'oc2'] },
      { title: 'Why it is concave', text: 'Resources are not equally suited to producing both goods. As the economy specialises in consumer goods it must shift factors that are increasingly better at producing capital goods, so each extra unit costs more. (A straight-line PPF would mean constant opportunity cost.)', show: ['PPF1', 'X', 'A', 'Y', 'gX', 'gY', 'oc1', 'oc2'] },
      { title: 'Economic growth', text: 'An increase in the quantity or quality of resources (investment, education, technology) shifts the PPF outwards to PPF₂: an increase in productive potential. C becomes attainable. Choosing more capital goods today (point A rather than Y) means faster growth later — a trade-off between present and future consumption.', show: ['PPF1', 'PPF2', 'grow', 'A', 'C'], highlight: ['PPF2', 'C'] },
    ],
    explanations: [
      { title: 'Movement vs shift', text: 'A movement along the PPF reallocates existing resources (opportunity cost). A movement from inside to the frontier is actual growth (using spare capacity). An outward shift is potential growth (more or better resources).' },
      { title: 'Uneven shifts', text: 'If technology improves only in capital goods, the PPF pivots outwards along the capital goods axis but stays anchored on the consumer goods axis.' },
      { title: 'Allocative vs productive efficiency', text: 'Every point on the PPF is productively efficient, but only one point is allocatively efficient — the combination society values most. The PPF alone cannot tell us which.' },
    ],
    quiz: [
      { q: 'A point inside the PPF indicates…', options: ['An unattainable combination', 'Unemployed or inefficiently used resources', 'Allocative efficiency', 'Economic growth'], answer: 1, explain: 'More of both goods could be produced by using idle resources, so the economy is productively inefficient.' },
      { q: 'Why is the PPF usually drawn concave to the origin?', options: ['Resources are fixed', 'Opportunity cost increases as production of one good rises', 'Technology improves over time', 'Consumers prefer a mix of goods'], answer: 1, explain: 'Factors are not equally productive in all uses, so switching more resources into one good means giving up ever larger amounts of the other.' },
      { q: 'Which would shift the PPF outwards?', options: ['A fall in unemployment', 'Net migration of skilled workers into the economy', 'A rise in consumer spending', 'A movement from capital to consumer goods'], answer: 1, explain: 'More labour increases the quantity of resources and therefore productive potential. A fall in unemployment moves a point towards the existing frontier.' },
    ],
  },

  // ─────────────────────────────────────────────── PED
  {
    id: 'ped',
    title: 'Price elasticity of demand and total revenue',
    topics: ['1.2.3'],
    summary: 'The same price rise has very different effects on quantity and revenue depending on whether demand is price elastic or inelastic.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'Di', kind: 'curve', points: [[25, 90], [75, 10]], label: 'Inelastic D', tone: 'demand' },
      { key: 'De', kind: 'curve', points: [[5, 63.5], [85, 39.5]], label: 'Elastic D', tone: 'supply' },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'A' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'Ei', kind: 'point', at: [43.75, 60], label: 'B' },
      { key: 'gi', kind: 'guide', at: [43.75, 60], xTick: 'Q₂', yTick: 'P₂' },
      { key: 'Ee', kind: 'point', at: [16.67, 60], label: 'C' },
      { key: 'ge', kind: 'guide', at: [16.67, 60], xTick: 'Q₃', yTick: 'P₂' },
      { key: 'giGain', kind: 'area', points: [[0, 50], [43.75, 50], [43.75, 60], [0, 60]], label: '+ TR', labelPos: [22, 55], tone: 'gain' },
      { key: 'giLoss', kind: 'area', points: [[43.75, 0], [50, 0], [50, 50], [43.75, 50]], label: '− TR', labelPos: [46.9, 25], tone: 'loss' },
      { key: 'geGain', kind: 'area', points: [[0, 50], [16.67, 50], [16.67, 60], [0, 60]], label: '+ TR', labelPos: [8.3, 55], tone: 'gain' },
      { key: 'geLoss', kind: 'area', points: [[16.67, 0], [50, 0], [50, 50], [16.67, 50]], label: '− TR', labelPos: [33, 25], tone: 'loss' },
    ],
    steps: [
      { title: 'Two demand curves', text: 'Both demand curves pass through A at price P₁ and quantity Q₁. The steep curve is price inelastic over this range; the flat curve is price elastic. PED = %Δ quantity demanded ÷ %Δ price.', show: ['Di', 'De', 'E1', 'g1'] },
      { title: 'Price rise: inelastic demand', text: 'Price rises 20% from P₁ to P₂. On the inelastic curve quantity falls only 12.5% to Q₂ (PED ≈ −0.6). Total revenue rises: the gain from the higher price on units still sold (green) outweighs the revenue lost on units no longer sold (red).', show: ['Di', 'De', 'E1', 'g1', 'Ei', 'gi', 'giGain', 'giLoss'], highlight: ['Di', 'giGain'] },
      { title: 'Price rise: elastic demand', text: 'With elastic demand the same 20% price rise cuts quantity by about 67% to Q₃ (PED ≈ −3.3). The revenue lost (red) is far larger than the revenue gained (green), so total revenue falls.', show: ['Di', 'De', 'E1', 'g1', 'Ee', 'ge', 'geGain', 'geLoss'], highlight: ['De', 'geLoss'] },
      { title: 'Using PED', text: 'Firms raise revenue by increasing price when demand is inelastic and cutting price when it is elastic. Governments tax goods with inelastic demand (fuel, tobacco) because revenue is high and quantity falls little — though this makes taxes weak at reducing consumption.', show: ['Di', 'De', 'E1', 'g1', 'Ei', 'Ee', 'gi', 'ge'] },
    ],
    explanations: [
      { title: 'Determinants of PED', text: 'Demand is more price elastic when there are close substitutes, the good is a large share of income, it is a luxury rather than a necessity, it is not habit-forming, and over a longer time period.' },
      { title: 'Slope is not elasticity', text: 'Along a straight-line demand curve the slope is constant but PED changes: elastic at high prices, unit elastic at the midpoint, inelastic at low prices. Comparing curves through the same point, the flatter one is more elastic.' },
      { title: 'Revenue rule', text: 'Inelastic (|PED| < 1): price and total revenue move in the same direction. Elastic (|PED| > 1): they move in opposite directions. Unit elastic: total revenue is unchanged.' },
    ],
    quiz: [
      { q: 'Price rises 10% and quantity demanded falls 25%. PED is…', options: ['−0.4, inelastic', '−2.5, elastic', '+2.5, elastic', '−1, unit elastic'], answer: 1, explain: 'PED = −25% ÷ 10% = −2.5. Its absolute value exceeds 1, so demand is price elastic.' },
      { q: 'If demand is price inelastic, a price cut will…', options: ['Raise total revenue', 'Reduce total revenue', 'Leave revenue unchanged', 'Shift the demand curve'], answer: 1, explain: 'Quantity rises proportionately less than price falls, so revenue falls.' },
      { q: 'Why might demand for petrol be more elastic in the long run?', options: ['Petrol becomes a luxury', 'Consumers have time to find substitutes such as electric cars', 'Incomes fall over time', 'Supply becomes inelastic'], answer: 1, explain: 'Given time, consumers can change habits and switch to substitutes, so quantity responds more to price.' },
    ],
  },

  // ─────────────────────────────────────────────── YED
  {
    id: 'yed',
    title: 'Income elasticity of demand',
    topics: ['1.2.2', '1.2.3'],
    summary: 'A rise in income shifts demand right for normal goods (more for luxuries than necessities) and left for inferior goods. YED = %Δ quantity demanded ÷ %Δ income.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'D1', kind: 'curve', points: [[21, 86], [75, 14]], label: 'D₁', tone: 'demand' },
      { key: 'Dn', kind: 'curve', points: [[27, 86], [76.5, 20]], label: 'Necessity', labelAt: 'start', tone: 'supply' },
      { key: 'Dl', kind: 'curve', points: [[45, 86], [90, 26]], label: 'Luxury', tone: 'gain' },
      { key: 'Di', kind: 'curve', points: [[9, 94], [73.5, 8]], label: 'Inferior', labelAt: 'start', tone: 'loss' },
      { key: 'E1', kind: 'point', at: [48, 50] },
      { key: 'g1', kind: 'guide', at: [48, 50], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'En', kind: 'point', at: [54, 50] },
      { key: 'gn', kind: 'guide', at: [54, 50], xTick: 'Q₂' },
      { key: 'El', kind: 'point', at: [72, 50] },
      { key: 'gl', kind: 'guide', at: [72, 50], xTick: 'Q₃' },
      { key: 'Ei', kind: 'point', at: [42, 50] },
      { key: 'gi', kind: 'guide', at: [42, 50], xTick: 'Q₄' },
      { key: 'an', kind: 'arrow', from: [48, 50], to: [53.5, 50], tone: 'supply' },
      { key: 'al', kind: 'arrow', from: [48, 50], to: [71.5, 50], label: '+50%', tone: 'gain' },
      { key: 'ai', kind: 'arrow', from: [48, 50], to: [42.5, 50], tone: 'loss' },
    ],
    steps: [
      { title: 'Initial demand', text: 'At price P₁ consumers buy Q₁. We hold price constant and ask: what happens to quantity demanded when real incomes rise by 25%?', show: ['D1', 'E1', 'g1'] },
      { title: 'Normal necessity (0 < YED < 1)', text: 'Demand shifts right, but only slightly: quantity rises 12.5% to Q₂, so YED = 12.5 ÷ 25 = +0.5. Basic food and utilities behave like this — consumers buy a little more but spend a falling share of income on them.', show: ['D1', 'Dn', 'E1', 'g1', 'En', 'gn', 'an'], highlight: ['Dn'] },
      { title: 'Normal luxury (YED > 1)', text: 'Demand shifts right strongly: quantity rises 50% to Q₃, so YED = +2. Foreign holidays, restaurant meals and premium brands are income elastic — demand for them grows faster than income in a boom and collapses in a recession.', show: ['D1', 'Dl', 'E1', 'g1', 'El', 'gl', 'al'], highlight: ['Dl'] },
      { title: 'Inferior good (YED < 0)', text: 'Demand shifts left: quantity falls 12.5% to Q₄, so YED = −0.5. As incomes rise consumers switch from value own-brand goods or bus travel to preferred alternatives.', show: ['D1', 'Di', 'E1', 'g1', 'Ei', 'gi', 'ai'], highlight: ['Di'] },
      { title: 'Why firms care', text: 'With UK incomes forecast to rise, firms selling luxuries can plan to expand capacity, while sellers of inferior goods may diversify. In a recession the opposite happens — discount retailers often gain market share.', show: ['D1', 'Dn', 'Dl', 'Di', 'E1', 'g1', 'En', 'gn', 'El', 'gl', 'Ei', 'gi'] },
    ],
    explanations: [
      { title: 'Sign and size', text: 'The sign tells you the type of good (positive = normal, negative = inferior). The size tells you the strength: above 1 is income elastic (luxury), between 0 and 1 is income inelastic (necessity).' },
      { title: 'Shift, not movement', text: 'Income is a non-price determinant of demand, so a change in income shifts the demand curve. YED is measured at a constant price.' },
      { title: 'It depends on who is buying', text: 'A good can be normal for low-income households and inferior for high-income ones, so YED estimates vary across groups and over time.' },
    ],
    quiz: [
      { q: 'Incomes rise 4% and demand for a good falls 2%. The good is…', options: ['A luxury', 'A necessity', 'An inferior good', 'Perfectly income inelastic'], answer: 2, explain: 'YED = −2 ÷ 4 = −0.5. A negative YED means the good is inferior.' },
      { q: 'A good has YED of +1.8. In a recession its sales will…', options: ['Rise', 'Fall proportionately more than income', 'Fall proportionately less than income', 'Not change'], answer: 1, explain: 'YED above 1 means quantity changes by a larger percentage than income in the same direction.' },
      { q: 'On a supply and demand diagram, a rise in income for a normal good causes…', options: ['A movement down the demand curve', 'A rightward shift of demand', 'A leftward shift of supply', 'A leftward shift of demand'], answer: 1, explain: 'More is demanded at every price, so demand shifts right.' },
    ],
  },

  // ─────────────────────────────────────────────── XED
  {
    id: 'xed',
    title: 'Cross elasticity of demand',
    topics: ['1.2.2', '1.2.3'],
    summary: 'A change in the price of a related good shifts demand for this good: right if they are substitutes (XED > 0), left if they are complements (XED < 0).',
    xLabel: 'Quantity of tea',
    yLabel: 'Price',
    elements: [
      { key: 'S', kind: 'curve', points: [[10, 10], [85, 85]], label: 'S', tone: 'supply' },
      { key: 'D1', kind: 'curve', points: [[10, 90], [85, 15]], label: 'D₁', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'D2', kind: 'curve', points: [[26, 90], [92, 24]], label: 'D₂', tone: 'gain' },
      { key: 'sh2', kind: 'arrow', from: [66, 34], to: [75, 43], tone: 'highlight' },
      { key: 'E2', kind: 'point', at: [58, 58], label: 'E₂' },
      { key: 'g2', kind: 'guide', at: [58, 58], xTick: 'Q₂', yTick: 'P₂' },
      { key: 'D3', kind: 'curve', points: [[5, 79], [70, 14]], label: 'D₃', tone: 'loss' },
      { key: 'sh3', kind: 'arrow', from: [62, 38], to: [53, 29], tone: 'highlight' },
      { key: 'E3', kind: 'point', at: [42, 42], label: 'E₃' },
      { key: 'g3', kind: 'guide', at: [42, 42], xTick: 'Q₃', yTick: 'P₃' },
    ],
    steps: [
      { title: 'Market for tea', text: 'The tea market is in equilibrium at E₁. XED = %Δ quantity demanded of good A ÷ %Δ price of good B. Here we look at how events in related markets shift demand for tea.', show: ['S', 'D1', 'E1', 'g1'] },
      { title: 'Substitute becomes dearer', text: 'The price of coffee (a substitute) rises. Some consumers switch to tea, so demand for tea shifts right to D₂. XED is positive: the price of coffee and demand for tea move in the same direction.', show: ['S', 'D1', 'E1', 'g1', 'D2', 'sh2'], highlight: ['D2'] },
      { title: 'Result: higher price and quantity', text: 'The tea market moves to E₂ with a higher price P₂ and quantity Q₂. The closer the substitute, the larger the XED and the bigger the shift.', show: ['S', 'D1', 'g1', 'D2', 'E2', 'g2'], highlight: ['E2'] },
      { title: 'Complement becomes dearer', text: 'Instead suppose the price of a complement (e.g. biscuits or milk consumed with tea) rises. Fewer complements are bought, so demand for tea shifts left to D₃: price falls to P₃ and quantity to Q₃. XED is negative.', show: ['S', 'D1', 'g1', 'D3', 'sh3', 'E3', 'g3'], highlight: ['D3'] },
      { title: 'Evaluation', text: 'Firms use XED to anticipate rivals’ pricing and to price complementary products (e.g. printers and ink). An XED near zero means the goods are unrelated. Estimates are based on past data and may change as tastes change.', show: ['S', 'D1', 'D2', 'D3', 'E1', 'E2', 'E3', 'g1'] },
    ],
    explanations: [
      { title: 'Sign tells the relationship', text: 'Positive XED → substitutes. Negative XED → complements. Zero → unrelated goods.' },
      { title: 'Size tells the strength', text: 'A high positive XED (e.g. two brands of petrol) means close substitutes and fierce competition. A small positive XED means weak substitutes.' },
    ],
    quiz: [
      { q: 'The price of good B rises 10% and demand for good A rises 15%. XED is…', options: ['−1.5: complements', '+1.5: substitutes', '+0.67: substitutes', '−0.67: complements'], answer: 1, explain: 'XED = +15% ÷ +10% = +1.5. Positive, so A and B are substitutes.' },
      { q: 'A rise in the price of games consoles is most likely to…', options: ['Shift demand for games right', 'Shift demand for games left', 'Cause a movement along the demand for games', 'Shift supply of games left'], answer: 1, explain: 'Consoles and games are complements: fewer consoles bought means lower demand for games at every price.' },
      { q: 'Why might a firm want a low XED with rival products?', options: ['It makes demand for its product more income elastic', 'Rivals’ price cuts will take few of its customers', 'It lowers its costs', 'It guarantees allocative efficiency'], answer: 1, explain: 'A low XED means consumers do not see rival products as close substitutes, giving the firm more pricing power.' },
    ],
  },

  // ─────────────────────────────────────────────── PES
  {
    id: 'pes',
    title: 'Price elasticity of supply',
    topics: ['1.2.4', '1.2.5'],
    summary: 'How responsive quantity supplied is to a change in price. Straight supply curves from the origin are unit elastic, from the price axis elastic, and from the quantity axis inelastic.',
    xLabel: 'Quantity supplied',
    yLabel: 'Price',
    elements: [
      { key: 'Su', kind: 'curve', points: [[0, 0], [85, 85]], label: 'PES = 1', tone: 'neutral' },
      { key: 'Se', kind: 'curve', points: [[0, 25], [86, 68]], label: 'PES > 1', tone: 'supply' },
      { key: 'Si', kind: 'curve', points: [[25, 0], [61, 90]], label: 'PES < 1', tone: 'cost' },
      { key: 'S0', kind: 'curve', points: [[50, 0], [50, 88]], label: 'PES = 0', tone: 'demand' },
      { key: 'Sinf', kind: 'curve', points: [[0, 40], [82, 40]], label: 'PES = ∞', tone: 'gain' },
      { key: 'gu1', kind: 'guide', at: [40, 40], xTick: '40', yTick: '40' },
      { key: 'gu2', kind: 'guide', at: [60, 60], xTick: '60', yTick: '60' },
    ],
    steps: [
      { title: 'Unit elastic supply', text: 'Any straight-line supply curve through the origin has PES = 1: a 50% rise in price (40 → 60) brings a 50% rise in quantity supplied (40 → 60). PES = %Δ quantity supplied ÷ %Δ price, and is positive because supply slopes upwards.', show: ['Su', 'gu1', 'gu2'] },
      { title: 'Elastic supply', text: 'A straight supply curve that cuts the price axis is price elastic (PES > 1): quantity supplied responds more than proportionately. Typical when firms have spare capacity, large stocks, or mobile factors of production.', show: ['Su', 'Se'], highlight: ['Se'] },
      { title: 'Inelastic supply', text: 'A straight supply curve that cuts the quantity axis is price inelastic (PES < 1). Typical for agricultural goods in the short run, firms at full capacity, or products with long production lags (housing, new mines).', show: ['Su', 'Se', 'Si'], highlight: ['Si'] },
      { title: 'The extremes', text: 'Perfectly inelastic supply (PES = 0) is vertical: quantity cannot change, e.g. seats at a concert on the night. Perfectly elastic supply (PES = ∞) is horizontal: firms will supply any amount at the going price.', show: ['S0', 'Sinf'], highlight: ['S0', 'Sinf'] },
      { title: 'Time is the key determinant', text: 'In the momentary period supply is fixed; in the short run firms can vary only some inputs, so supply is inelastic; in the long run all factors are variable and new firms can enter, so supply becomes more elastic. This is why price spikes in housing or energy markets can persist for years.', show: ['Si', 'Se', 'Su'], highlight: ['Si', 'Se'] },
    ],
    explanations: [
      { title: 'Determinants of PES', text: 'Spare capacity, level of stocks, ease of switching factors between uses (factor mobility), length of the production period, and time allowed for adjustment.' },
      { title: 'Why it matters', text: 'If supply is inelastic, an increase in demand mainly raises price rather than quantity — important for housing policy, energy markets and the impact of subsidies.' },
    ],
    quiz: [
      { q: 'Price rises from £10 to £12 and quantity supplied rises from 100 to 110. PES is…', options: ['0.5', '2', '1', '−0.5'], answer: 0, explain: '%ΔQs = 10%, %ΔP = 20%, so PES = 10 ÷ 20 = 0.5 (inelastic).' },
      { q: 'A straight-line supply curve that starts on the price axis has PES…', options: ['Equal to 1', 'Greater than 1', 'Less than 1', 'Equal to 0'], answer: 1, explain: 'Any linear supply curve with a positive price-axis intercept is price elastic along its whole length.' },
      { q: 'Which would make supply more price elastic?', options: ['A long production lag', 'Firms operating at full capacity', 'Large stocks of finished goods', 'Highly specific capital equipment'], answer: 2, explain: 'Stocks can be released quickly when prices rise, so quantity supplied responds strongly.' },
    ],
  },

  // ─────────────────────────────────────────────── Consumer & producer surplus
  {
    id: 'consumer-producer-surplus',
    title: 'Consumer and producer surplus',
    topics: ['1.2.8'],
    summary: 'Consumer surplus is the difference between what consumers are willing to pay and what they pay; producer surplus is the difference between the price received and the minimum firms would accept.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'S', kind: 'curve', points: [[0, 10], [80, 90]], label: 'S', tone: 'supply' },
      { key: 'D1', kind: 'curve', points: [[0, 80], [75, 5]], label: 'D₁', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [35, 45], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [35, 45], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'CS1', kind: 'area', points: [[0, 80], [35, 45], [0, 45]], label: 'CS', labelPos: [20, 50], tone: 'gain' },
      { key: 'PS1', kind: 'area', points: [[0, 10], [35, 45], [0, 45]], label: 'PS', labelPos: [11, 34], tone: 'supply' },
      { key: 'D2', kind: 'curve', points: [[0, 95], [88, 7]], label: 'D₂', tone: 'demand' },
      { key: 'E2', kind: 'point', at: [42.5, 52.5], label: 'E₂' },
      { key: 'g2', kind: 'guide', at: [42.5, 52.5], xTick: 'Q₂', yTick: 'P₂' },
      { key: 'CS2', kind: 'area', points: [[0, 95], [42.5, 52.5], [0, 52.5]], label: 'CS₂', labelPos: [13, 67], tone: 'gain' },
      { key: 'PS2', kind: 'area', points: [[0, 10], [42.5, 52.5], [0, 52.5]], label: 'PS₂', labelPos: [13, 38], tone: 'supply' },
      { key: 'wtp', kind: 'arrow', from: [7, 45.5], to: [7, 72], tone: 'highlight' },
    ],
    steps: [
      { title: 'Market equilibrium', text: 'The market clears at E₁: price P₁ and quantity Q₁. The demand curve shows the maximum each consumer is willing to pay; the supply curve shows the minimum price each producer will accept.', show: ['S', 'D1', 'E1', 'g1'] },
      { title: 'Consumer surplus', text: 'Early buyers value the good well above P₁ (the arrow shows one buyer’s surplus). Adding these gains up to Q₁ gives the triangle between the demand curve and the price line: consumer surplus.', show: ['S', 'D1', 'E1', 'g1', 'CS1', 'wtp'], highlight: ['CS1'] },
      { title: 'Producer surplus', text: 'Most firms would have supplied at less than P₁. The triangle between the price line and the supply curve is producer surplus — revenue above the minimum needed to supply each unit.', show: ['S', 'D1', 'E1', 'g1', 'CS1', 'PS1'], highlight: ['PS1'] },
      { title: 'Welfare is maximised at equilibrium', text: 'At Q₁ the sum CS + PS (community surplus) is as large as possible: every unit valued above its cost is produced. Producing more or less than Q₁ would lower total welfare — this is allocative efficiency in a free market without externalities.', show: ['S', 'D1', 'E1', 'g1', 'CS1', 'PS1'], highlight: ['CS1', 'PS1'] },
      { title: 'Demand increases', text: 'If demand rises to D₂, price rises to P₂ and quantity to Q₂. Producer surplus clearly grows (higher price, more units). Consumer surplus also changes: new buyers gain, but existing buyers pay more.', show: ['S', 'D1', 'D2', 'E2', 'g2', 'CS2', 'PS2'], highlight: ['PS2'] },
    ],
    explanations: [
      { title: 'Calculating the areas', text: 'With straight lines each surplus is a triangle: ½ × base (quantity) × height (price gap). Here CS₁ = ½ × Q₁ × (choke price − P₁).' },
      { title: 'Using surplus to judge policy', text: 'Taxes, subsidies, price controls and tariffs all redistribute surplus between consumers, producers and the government, and usually create a deadweight loss.' },
    ],
    quiz: [
      { q: 'Consumer surplus is…', options: ['Total spending by consumers', 'The difference between what consumers are willing to pay and what they actually pay', 'Revenue minus costs', 'The area under the supply curve'], answer: 1, explain: 'It is the extra value consumers get above the price, shown by the area below demand and above price.' },
      { q: 'If supply becomes more price elastic (flatter) with the same equilibrium, producer surplus…', options: ['Rises', 'Falls', 'Is unchanged', 'Becomes negative'], answer: 1, explain: 'A flatter supply curve sits closer to the price line, so the triangle between them shrinks.' },
      { q: 'Total (community) surplus is maximised when…', options: ['Price is as low as possible', 'Output is where demand equals supply (no externalities)', 'Producer surplus is zero', 'Output is above equilibrium'], answer: 1, explain: 'At the competitive equilibrium every unit whose value exceeds its cost is produced, so CS + PS is maximised.' },
    ],
  },
  // ─────────────────────────────────────────────── Negative production externality
  {
    id: 'negative-externality',
    title: 'Negative production externality',
    topics: ['1.3.1', '1.3.2', '1.4.1'],
    summary: 'When production imposes external costs on third parties, the free market over-produces: output Qₘ exceeds the social optimum Q*, creating a welfare loss.',
    xLabel: 'Quantity',
    yLabel: 'Costs and benefits',
    elements: [
      { key: 'MPC', kind: 'curve', points: [[5, 14], [88, 80.4]], label: 'MPC', tone: 'supply' },
      { key: 'MSC', kind: 'curve', points: [[0, 30], [75, 90]], label: 'MSC', tone: 'loss' },
      { key: 'MSB', kind: 'curve', points: [[5, 86], [78, 27.6]], label: 'MPB = MSB', tone: 'demand' },
      { key: 'Em', kind: 'point', at: [50, 50], label: 'Market' },
      { key: 'gm', kind: 'guide', at: [50, 50], xTick: 'Qₘ', yTick: 'Pₘ' },
      { key: 'Es', kind: 'point', at: [37.5, 60], tone: 'gain' },
      { key: 'gs', kind: 'guide', at: [37.5, 60], xTick: 'Q*', yTick: 'P*' },
      { key: 'mec', kind: 'arrow', from: [64, 61.5], to: [64, 80.5], tone: 'loss' },
      { key: 'mecT', kind: 'text', at: [66, 68], text: 'MEC', tone: 'loss', anchor: 'start' },
      { key: 'wl', kind: 'area', points: [[37.5, 60], [50, 70], [50, 50]], label: 'WL', labelPos: [46, 60], tone: 'loss' },
      { key: 'tax', kind: 'arrow', from: [20, 27], to: [20, 45], tone: 'highlight' },
      { key: 'taxT', kind: 'text', at: [21, 19], text: 'tax = MEC', anchor: 'start' },
    ],
    steps: [
      { title: 'Free-market outcome', text: 'Producers consider only their private costs (MPC) and consumers their private benefits (MPB). The market settles at Qₘ and Pₘ where MPC = MPB.', show: ['MPC', 'MSB', 'Em', 'gm'] },
      { title: 'External costs', text: 'Production also harms third parties — e.g. pollution from a factory damaging health and fishing. Marginal social cost = MPC + marginal external cost (MEC), so MSC lies above MPC by the MEC at every output.', show: ['MPC', 'MSC', 'MSB', 'Em', 'gm', 'mec', 'mecT'], highlight: ['MSC'] },
      { title: 'Social optimum', text: 'The socially optimal output is Q*, where MSC = MSB, at price P*. The free market over-produces (Qₘ > Q*) and under-prices (Pₘ < P*) because the external cost is not reflected in the price.', show: ['MPC', 'MSC', 'MSB', 'Em', 'gm', 'Es', 'gs'], highlight: ['Es'] },
      { title: 'Welfare loss', text: 'For each unit between Q* and Qₘ the social cost (MSC) exceeds the social benefit (MSB). The triangle between MSC and MSB over this range is the deadweight welfare loss — it points to the social optimum and widens towards market output. This is market failure: resources are misallocated.', show: ['MPC', 'MSC', 'MSB', 'Em', 'gm', 'Es', 'gs', 'wl'], highlight: ['wl'] },
      { title: 'Correcting it', text: 'A tax equal to the MEC shifts MPC up to MSC, internalising the externality so the market produces Q*. Evaluation: the MEC is hard to value, demand may be price inelastic, firms may relocate, and the tax can be regressive. Alternatives include regulation and tradable pollution permits.', show: ['MPC', 'MSC', 'MSB', 'Es', 'gs', 'gm', 'tax', 'taxT', 'wl'], highlight: ['tax', 'MSC'] },
    ],
    explanations: [
      { title: 'Private vs social', text: 'Social cost = private cost + external cost. A negative externality exists when MSC > MPC, so the price paid does not reflect the full cost to society.' },
      { title: 'Why the triangle points left', text: 'At Q* MSC = MSB, so the gap is zero. Each extra unit up to Qₘ adds more to social cost than to social benefit, so the gap grows until market output.' },
      { title: 'Government failure risk', text: 'If the tax is set above the true MEC, output falls below Q* and a new welfare loss is created. Information gaps make this likely.' },
    ],
    quiz: [
      { q: 'The vertical gap between MSC and MPC measures…', options: ['The tax per unit', 'The marginal external cost', 'Consumer surplus', 'The welfare loss'], answer: 1, explain: 'MSC = MPC + MEC, so the vertical distance is the external cost of producing one more unit.' },
      { q: 'With a negative production externality the free market…', options: ['Under-produces and over-prices', 'Over-produces and under-prices', 'Produces the social optimum', 'Under-produces and under-prices'], answer: 1, explain: 'Firms ignore external costs, so private costs are too low: output is above Q* and price is below P*.' },
      { q: 'A tax that exactly corrects this externality should equal…', options: ['P* − Pₘ', 'The MEC at the social optimum', 'The welfare loss area', 'MPB at Qₘ'], answer: 1, explain: 'Setting the tax equal to the marginal external cost shifts MPC to MSC, so the market produces Q*.' },
    ],
  },

  // ─────────────────────────────────────────────── Positive consumption externality
  {
    id: 'positive-externality',
    title: 'Positive consumption externality',
    topics: ['1.3.1', '1.3.2', '1.4.1'],
    summary: 'When consumption benefits third parties, the free market under-consumes: Qₘ is below the social optimum Q* where MSB = MSC.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'S', kind: 'curve', points: [[5, 14], [88, 80.4]], label: 'MPC = MSC', labelAt: 'start', tone: 'supply' },
      { key: 'MPB', kind: 'curve', points: [[0, 80], [85, 12]], label: 'MPB', tone: 'demand' },
      { key: 'MSB', kind: 'curve', points: [[12.5, 90], [88, 29.6]], label: 'MSB', tone: 'gain' },
      { key: 'Em', kind: 'point', at: [43.75, 45], label: 'Market' },
      { key: 'gm', kind: 'guide', at: [43.75, 45], xTick: 'Qₘ', yTick: 'Pₘ' },
      { key: 'Es', kind: 'point', at: [56.25, 55], tone: 'gain' },
      { key: 'gs', kind: 'guide', at: [56.25, 55], xTick: 'Q*', yTick: 'P*' },
      { key: 'meb', kind: 'arrow', from: [25, 61], to: [25, 79], tone: 'gain' },
      { key: 'mebT', kind: 'text', at: [27, 68], text: 'MEB', tone: 'gain', anchor: 'start' },
      { key: 'wl', kind: 'area', points: [[43.75, 45], [43.75, 65], [56.25, 55]], label: 'WL', labelPos: [48, 55], tone: 'loss' },
      { key: 'S2', kind: 'curve', points: [[15, 2], [92, 63.6]], label: 'S₂', tone: 'cost', dashed: true },
      { key: 'Ec', kind: 'point', at: [56.25, 35], tone: 'cost' },
      { key: 'gc', kind: 'guide', at: [56.25, 35], yTick: 'Pc' },
    ],
    steps: [
      { title: 'Free-market outcome', text: 'Consumers base decisions on their private benefit (MPB), so the market settles at Qₘ where MPB = MPC.', show: ['S', 'MPB', 'Em', 'gm'] },
      { title: 'External benefits', text: 'Consumption also benefits third parties — e.g. vaccination reduces the spread of disease; education raises others’ productivity. MSB = MPB + marginal external benefit (MEB), so MSB lies above MPB.', show: ['S', 'MPB', 'MSB', 'Em', 'gm', 'meb', 'mebT'], highlight: ['MSB'] },
      { title: 'Social optimum', text: 'Society’s ideal output is Q*, where MSB = MSC (there are no external costs, so MPC = MSC). The market under-consumes: Qₘ < Q*. Information gaps (consumers underestimating private benefits too) make this worse — a merit good.', show: ['S', 'MPB', 'MSB', 'Em', 'gm', 'Es', 'gs'], highlight: ['Es'] },
      { title: 'Welfare loss', text: 'Each unit between Qₘ and Q* would add more to social benefit than to social cost, but is not consumed. The triangle between MSB and MSC over this range is the welfare loss from under-consumption.', show: ['S', 'MPB', 'MSB', 'Em', 'gm', 'Es', 'gs', 'wl'], highlight: ['wl'] },
      { title: 'Correcting it', text: 'A subsidy equal to the MEB shifts supply down to S₂: consumers pay Pc and buy Q*. Other options are state provision (free at the point of use), regulation (compulsory schooling) and information campaigns. Evaluation: MEB is hard to measure, subsidies have an opportunity cost, and firms may not pass on the full subsidy.', show: ['S', 'MPB', 'MSB', 'Es', 'gs', 'S2', 'Ec', 'gc', 'gm', 'wl'], highlight: ['S2', 'Ec'] },
    ],
    explanations: [
      { title: 'Merit goods', text: 'Merit goods (education, healthcare) are under-consumed because of positive externalities and because consumers lack information about their own long-term benefits.' },
      { title: 'Why the triangle points right', text: 'At Q* MSB = MSC so the gap is zero. Moving back to Qₘ, each unit forgone loses an ever bigger excess of social benefit over cost.' },
    ],
    quiz: [
      { q: 'With a positive consumption externality…', options: ['MSC > MPC', 'MSB > MPB', 'MPB > MSB', 'MSC = MSB at market output'], answer: 1, explain: 'Third parties benefit, so social benefit exceeds private benefit.' },
      { q: 'The free market outcome is…', options: ['Over-consumption', 'Under-consumption', 'Allocatively efficient', 'A negative externality'], answer: 1, explain: 'Consumers ignore the external benefit, so they consume less than the social optimum.' },
      { q: 'The ideal per-unit subsidy equals…', options: ['The MEB', 'P* − Pₘ', 'The whole welfare loss area', 'MPC at Qₘ'], answer: 0, explain: 'A subsidy equal to the marginal external benefit makes private incentives match social benefits, moving output to Q*.' },
    ],
  },

  // ─────────────────────────────────────────────── Subsidy
  {
    id: 'subsidy',
    title: 'Producer subsidy: incidence and cost',
    topics: ['1.2.9', '1.4.1'],
    summary: 'A per-unit subsidy shifts supply vertically down by the subsidy. Consumers pay less, producers receive more, and the government pays subsidy × new quantity.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'S1', kind: 'curve', points: [[10, 10], [90, 90]], label: 'S₁', tone: 'supply' },
      { key: 'S2', kind: 'curve', points: [[25, 5], [92, 72]], label: 'S₂', tone: 'gain' },
      { key: 'D', kind: 'curve', points: [[10, 90], [90, 10]], label: 'D', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'shift', kind: 'arrow', from: [78, 77], to: [78, 59], tone: 'highlight' },
      { key: 'shiftT', kind: 'text', at: [80, 66], text: 'subsidy', anchor: 'start' },
      { key: 'E2', kind: 'point', at: [60, 40] },
      { key: 'g2', kind: 'guide', at: [60, 40], xTick: 'Q₂', yTick: 'Pc' },
      { key: 'gp', kind: 'guide', at: [60, 60], yTick: 'Pp' },
      { key: 'Pp', kind: 'point', at: [60, 60], tone: 'gain' },
      { key: 'cost', kind: 'area', points: [[0, 40], [60, 40], [60, 60], [0, 60]], label: 'Cost to government', labelPos: [28, 50], tone: 'cost' },
      { key: 'cg', kind: 'area', points: [[0, 40], [60, 40], [50, 50], [0, 50]], label: 'Consumer gain', labelPos: [24, 44.5], tone: 'gain' },
      { key: 'pg', kind: 'area', points: [[0, 50], [50, 50], [60, 60], [0, 60]], label: 'Producer gain', labelPos: [24, 55], tone: 'supply' },
      { key: 'dwl', kind: 'area', points: [[50, 50], [60, 60], [60, 40]], label: 'DWL', labelPos: [65, 50], tone: 'muted' },
    ],
    steps: [
      { title: 'Before the subsidy', text: 'The market is in equilibrium at E₁: price P₁, quantity Q₁.', show: ['S1', 'D', 'E1', 'g1'] },
      { title: 'Subsidy shifts supply down', text: 'A per-unit subsidy lowers firms’ costs, so supply shifts vertically down by the amount of the subsidy, from S₁ to S₂.', show: ['S1', 'S2', 'D', 'E1', 'g1', 'shift', 'shiftT'], highlight: ['S2'] },
      { title: 'New equilibrium', text: 'Consumers now pay Pc and buy Q₂. Producers receive Pc plus the subsidy, Pp (read from S₁ at Q₂). The vertical gap Pp − Pc at Q₂ is the subsidy per unit.', show: ['S1', 'S2', 'D', 'g1', 'E2', 'g2', 'gp', 'Pp'], highlight: ['E2', 'Pp'] },
      { title: 'Cost to the government', text: 'Total cost = subsidy per unit × Q₂: the rectangle between Pp and Pc up to Q₂. This has an opportunity cost — the money could have funded healthcare or education, or requires higher taxes.', show: ['S1', 'S2', 'D', 'g1', 'E2', 'g2', 'gp', 'Pp', 'cost'], highlight: ['cost'] },
      { title: 'Who gains?', text: 'Consumers gain the area between P₁ and Pc; producers gain the area between Pp and P₁. The more price inelastic side of the market gains more. The small triangle is part of the cost that no one gains — a deadweight loss, unless the good has positive externalities that justify extra output.', show: ['S1', 'S2', 'D', 'g1', 'E2', 'g2', 'gp', 'Pp', 'cg', 'pg', 'dwl'], highlight: ['cg', 'pg'] },
    ],
    explanations: [
      { title: 'Why subsidise?', text: 'To increase consumption of merit goods or goods with positive externalities (public transport, renewable energy), to lower prices for low-income households, or to support strategic industries.' },
      { title: 'Elasticity and incidence', text: 'If demand is price inelastic, most of the subsidy is passed on to consumers as a lower price; if demand is elastic, producers keep more of it.' },
      { title: 'Government failure', text: 'Subsidies can be hard to remove, can encourage inefficiency and may be captured by producers rather than reaching consumers.' },
    ],
    quiz: [
      { q: 'A specific subsidy shifts the supply curve…', options: ['Up by the subsidy', 'Vertically down by the subsidy', 'Left', 'It does not shift supply'], answer: 1, explain: 'The subsidy lowers the cost of every unit, so firms will supply each quantity at a lower price.' },
      { q: 'The total cost of the subsidy to the government is…', options: ['(P₁ − Pc) × Q₂', 'Subsidy per unit × Q₂', 'Subsidy per unit × Q₁', 'Pp × Q₂'], answer: 1, explain: 'The government pays the subsidy on every unit sold at the new quantity Q₂.' },
      { q: 'If demand were perfectly price inelastic, the subsidy would…', options: ['Go entirely to producers', 'Lower the price by the full subsidy', 'Increase quantity a lot', 'Have no cost'], answer: 1, explain: 'With vertical demand quantity cannot change, so the whole subsidy is passed on as a lower price.' },
    ],
  },

  // ─────────────────────────────────────────────── Maximum price
  {
    id: 'maximum-price',
    title: 'Maximum price (price ceiling)',
    topics: ['1.4.1', '1.4.2'],
    summary: 'A legally enforced maximum price set below equilibrium makes the good cheaper but creates excess demand, so the good must be rationed.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'S', kind: 'curve', points: [[10, 10], [88, 88]], label: 'S', tone: 'supply' },
      { key: 'D', kind: 'curve', points: [[10, 90], [88, 12]], label: 'D', tone: 'demand' },
      { key: 'E', kind: 'point', at: [50, 50], label: 'E' },
      { key: 'gE', kind: 'guide', at: [50, 50], xTick: 'Qe', yTick: 'Pe' },
      { key: 'Pmax', kind: 'curve', points: [[0, 35], [86, 35]], label: 'Max price', tone: 'highlight', dashed: true },
      { key: 'gs', kind: 'guide', at: [35, 35], xTick: 'Qs' },
      { key: 'gd', kind: 'guide', at: [65, 35], xTick: 'Qd' },
      { key: 'Ps', kind: 'point', at: [35, 35], tone: 'supply' },
      { key: 'Pd', kind: 'point', at: [65, 35], tone: 'demand' },
      { key: 'short', kind: 'arrow', from: [36, 27], to: [64, 27], label: 'excess demand', tone: 'loss' },
      { key: 'Pb', kind: 'point', at: [35, 65], label: 'black market', tone: 'loss' },
      { key: 'gb', kind: 'guide', at: [35, 65], yTick: 'Pb' },
      { key: 'transfer', kind: 'area', points: [[0, 35], [35, 35], [35, 50], [0, 50]], label: 'PS → CS', labelPos: [17, 42.5], tone: 'gain' },
      { key: 'dwl', kind: 'area', points: [[35, 35], [35, 65], [50, 50]], label: 'DWL', labelPos: [40, 50], tone: 'muted' },
    ],
    steps: [
      { title: 'Free-market equilibrium', text: 'Without intervention the market clears at price Pe and quantity Qe. Government may judge Pe too high for essentials such as rented housing or food staples.', show: ['S', 'D', 'E', 'gE'] },
      { title: 'Maximum price below equilibrium', text: 'A maximum price is set below Pe. It is illegal to charge more. (A maximum price above Pe would have no effect.)', show: ['S', 'D', 'E', 'gE', 'Pmax'], highlight: ['Pmax'] },
      { title: 'Excess demand', text: 'At the maximum price firms supply only Qs while consumers demand Qd. The shortage Qd − Qs means the price mechanism can no longer ration the good, so queues, waiting lists, lotteries or ‘first come, first served’ take over.', show: ['S', 'D', 'gE', 'Pmax', 'gs', 'gd', 'Ps', 'Pd', 'short'], highlight: ['short'] },
      { title: 'Black markets', text: 'Only Qs is available, but consumers value that quantity at Pb. This gap creates an incentive for illegal resale at prices up to Pb — a black (shadow) market.', show: ['S', 'D', 'gE', 'Pmax', 'gs', 'gd', 'Ps', 'Pd', 'Pb', 'gb'], highlight: ['Pb'] },
      { title: 'Welfare and evaluation', text: 'Consumers who obtain the good gain surplus transferred from producers, but output falls from Qe to Qs, creating a deadweight loss. Producers may cut quality or leave the market (e.g. landlords exiting under rent controls). Effectiveness depends on enforcement and on PED/PES — the more elastic, the bigger the shortage.', show: ['S', 'D', 'gE', 'Pmax', 'gs', 'gd', 'Ps', 'Pd', 'transfer', 'dwl'], highlight: ['transfer', 'dwl'] },
    ],
    explanations: [
      { title: 'Why use one?', text: 'To make essential goods affordable for low-income households and to reduce inequality, e.g. rent controls, caps on energy bills or payday loan interest.' },
      { title: 'Government failure', text: 'Shortages, black markets, reduced quality and lower long-run supply are classic unintended consequences — a form of government failure.' },
    ],
    quiz: [
      { q: 'To be effective, a maximum price must be set…', options: ['Above equilibrium', 'Below equilibrium', 'At equilibrium', 'Anywhere'], answer: 1, explain: 'A ceiling above the equilibrium price is not binding: the market price is already lower.' },
      { q: 'The shortage created by the maximum price equals…', options: ['Qe − Qs', 'Qd − Qs', 'Qd − Qe', 'Pe − Pmax'], answer: 1, explain: 'At the maximum price, quantity demanded (Qd) exceeds quantity supplied (Qs).' },
      { q: 'The shortage will be larger when…', options: ['Demand and supply are price inelastic', 'Demand and supply are price elastic', 'The maximum price is close to equilibrium', 'Supply is perfectly inelastic'], answer: 1, explain: 'Elastic curves mean quantity demanded rises and quantity supplied falls a lot as price is pushed down.' },
    ],
  },

  // ─────────────────────────────────────────────── Minimum price
  {
    id: 'minimum-price',
    title: 'Minimum price (price floor)',
    topics: ['1.4.1', '1.4.2'],
    summary: 'A minimum price set above equilibrium raises producers’ income or discourages consumption, but creates excess supply.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'S', kind: 'curve', points: [[10, 10], [88, 88]], label: 'S', tone: 'supply' },
      { key: 'D', kind: 'curve', points: [[10, 90], [88, 12]], label: 'D', tone: 'demand' },
      { key: 'E', kind: 'point', at: [50, 50], label: 'E' },
      { key: 'gE', kind: 'guide', at: [50, 50], xTick: 'Qe', yTick: 'Pe' },
      { key: 'Pmin', kind: 'curve', points: [[0, 65], [86, 65]], label: 'Min price', tone: 'highlight', dashed: true },
      { key: 'gd', kind: 'guide', at: [35, 65], xTick: 'Qd' },
      { key: 'gs', kind: 'guide', at: [65, 65], xTick: 'Qs' },
      { key: 'Pd', kind: 'point', at: [35, 65], tone: 'demand' },
      { key: 'Ps', kind: 'point', at: [65, 65], tone: 'supply' },
      { key: 'surplus', kind: 'arrow', from: [36, 73], to: [64, 73], label: 'excess supply', tone: 'loss' },
      { key: 'buy', kind: 'area', points: [[35, 0], [65, 0], [65, 65], [35, 65]], label: 'Govt spending', labelPos: [50, 20], tone: 'cost' },
    ],
    steps: [
      { title: 'Free-market equilibrium', text: 'The market clears at Pe and Qe. Government may consider Pe too low — for farmers’ incomes, or for a demerit good such as alcohol whose low price encourages over-consumption.', show: ['S', 'D', 'E', 'gE'] },
      { title: 'Minimum price above equilibrium', text: 'A minimum price is set above Pe; selling below it is illegal. (A floor below Pe would not bind.)', show: ['S', 'D', 'E', 'gE', 'Pmin'], highlight: ['Pmin'] },
      { title: 'Excess supply', text: 'At the minimum price consumers demand only Qd but producers want to supply Qs. The surplus Qs − Qd will push prices down unless it is removed. Consumption falls from Qe to Qd — the intended effect of minimum unit pricing on alcohol.', show: ['S', 'D', 'gE', 'Pmin', 'gd', 'gs', 'Pd', 'Ps', 'surplus'], highlight: ['surplus'] },
      { title: 'Buying the surplus', text: 'To guarantee the price in an agricultural market, the government (or an intervention agency) must buy the surplus: cost = minimum price × (Qs − Qd). The stock must then be stored, destroyed or dumped abroad.', show: ['S', 'D', 'gE', 'Pmin', 'gd', 'gs', 'Pd', 'Ps', 'surplus', 'buy'], highlight: ['buy'] },
      { title: 'Evaluation', text: 'Producers gain a higher, more stable income, but consumers pay more (regressive for food and alcohol), resources are wasted producing unwanted output, and firms have less incentive to cut costs. The size of the surplus depends on PED and PES; illegal selling below the floor may emerge.', show: ['S', 'D', 'gE', 'Pmin', 'gd', 'gs', 'Pd', 'Ps', 'surplus', 'buy'] },
    ],
    explanations: [
      { title: 'Examples', text: 'Minimum unit pricing for alcohol (Scotland, Wales), guaranteed prices under the old EU Common Agricultural Policy, and the National Minimum Wage in the labour market.' },
      { title: 'Without government purchase', text: 'For alcohol MUP, the government does not buy the surplus: the floor simply raises the price of cheap, strong drinks and cuts consumption, with extra revenue going to retailers.' },
    ],
    quiz: [
      { q: 'A minimum price set above equilibrium leads to…', options: ['Excess demand', 'Excess supply', 'No change', 'A black market for buyers'], answer: 1, explain: 'At the higher price quantity supplied exceeds quantity demanded.' },
      { q: 'If the government buys the surplus, the cost is…', options: ['Pmin × Qs', 'Pmin × (Qs − Qd)', 'Pe × (Qs − Qd)', '(Pmin − Pe) × Qd'], answer: 1, explain: 'It must buy every unsold unit at the guaranteed minimum price.' },
      { q: 'Minimum unit pricing on alcohol is most effective at cutting consumption when demand is…', options: ['Price inelastic', 'Price elastic', 'Perfectly inelastic', 'Income elastic'], answer: 1, explain: 'With elastic demand the price rise produces a large fall in quantity demanded.' },
    ],
  },

  // ─────────────────────────────────────────────── Keynesian LRAS
  {
    id: 'lras-keynesian',
    title: 'Keynesian long-run aggregate supply',
    topics: ['2.3.1', '2.3.3', '2.4.3'],
    summary: 'Keynesian LRAS is horizontal when there is lots of spare capacity, curves upward as bottlenecks appear, and becomes vertical at full employment output (Yfe).',
    xLabel: 'Real national output (Y)',
    yLabel: 'Price level',
    elements: [
      { key: 'LRAS', kind: 'curve', points: keynesLRAS, label: 'LRAS', tone: 'supply', smooth: true },
      { key: 'AD1', kind: 'curve', points: [[3.33, 50], [33.33, 5]], label: 'AD₁', tone: 'demand' },
      { key: 'AD2', kind: 'curve', points: [[8, 70], [51.33, 5]], label: 'AD₂', tone: 'demand' },
      { key: 'AD3', kind: 'curve', points: [[45, 65.04], [84, 6.54]], label: 'AD₃', tone: 'demand' },
      { key: 'AD4', kind: 'curve', points: [[70, 97], [95, 59.5]], label: 'AD₄', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [20, 25] },
      { key: 'g1', kind: 'guide', at: [20, 25], xTick: 'Y₁', yTick: 'P₁' },
      { key: 'E2', kind: 'point', at: [38, 25] },
      { key: 'g2', kind: 'guide', at: [38, 25], xTick: 'Y₂' },
      { key: 'E3', kind: 'point', at: [64, r(kAS(64))] },
      { key: 'g3', kind: 'guide', at: [64, r(kAS(64))], xTick: 'Y₃', yTick: 'P₃' },
      { key: 'E4', kind: 'point', at: [76, 88] },
      { key: 'g4', kind: 'guide', at: [76, 88], xTick: 'Yfe', yTick: 'P₄' },
      { key: 'gfe', kind: 'guide', at: [76, 80], xTick: 'Yfe' },
    ],
    steps: [
      { title: 'Three ranges', text: 'Keynes argued the economy can settle below full employment. LRAS has a horizontal range (mass unemployment and spare capacity), an intermediate range (bottlenecks appear), and a vertical range at full-employment output Yfe.', show: ['LRAS', 'gfe'] },
      { title: 'Horizontal range', text: 'With large spare capacity, an increase in AD from AD₁ to AD₂ raises real output from Y₁ to Y₂ with no rise in the price level: idle workers and machines can be used without bidding up costs. This is the case for expansionary fiscal policy in a deep recession.', show: ['LRAS', 'gfe', 'AD1', 'AD2', 'E1', 'g1', 'E2', 'g2'], highlight: ['AD2'] },
      { title: 'Intermediate range', text: 'As the economy nears capacity, shortages of skilled labour and materials raise costs. An increase in AD to AD₃ raises both output (Y₃) and the price level (P₃): a trade-off between growth and inflation.', show: ['LRAS', 'gfe', 'AD2', 'AD3', 'E3', 'g3'], highlight: ['AD3'] },
      { title: 'Vertical range', text: 'At Yfe all resources are fully employed. A further increase in AD to AD₄ cannot raise real output; it only raises the price level to P₄ — pure demand-pull inflation.', show: ['LRAS', 'AD3', 'AD4', 'E4', 'g4', 'E3', 'g3'], highlight: ['AD4'] },
      { title: 'Evaluation', text: 'The effect of demand-side policy depends on where the economy is: highly effective with spare capacity, inflationary near Yfe. Classical/free-market economists argue LRAS is always vertical, so the economy self-corrects and demand management only changes prices in the long run. Supply-side policies shift Keynesian LRAS right by raising Yfe.', show: ['LRAS', 'AD1', 'AD2', 'AD3', 'AD4', 'E1', 'E2', 'E3', 'E4', 'g1', 'g2', 'g3', 'g4'] },
    ],
    explanations: [
      { title: 'Keynesian vs classical', text: 'Classical LRAS is vertical at the full-employment level because wages and prices are flexible. Keynesians argue wages are ‘sticky downwards’, so the economy can remain at an equilibrium with high unemployment.' },
      { title: 'Shifting Keynesian LRAS', text: 'An increase in the quantity or quality of factors of production shifts the vertical section to the right (a higher Yfe), like an outward PPF shift.' },
    ],
    quiz: [
      { q: 'In the horizontal range of Keynesian LRAS, an increase in AD causes…', options: ['Only inflation', 'Higher output with no rise in the price level', 'Lower output', 'A shift of LRAS'], answer: 1, explain: 'There is so much spare capacity that output can rise without increasing costs.' },
      { q: 'In the vertical range, expansionary fiscal policy will mainly…', options: ['Raise real output', 'Reduce unemployment', 'Raise the price level', 'Lower the price level'], answer: 2, explain: 'Output cannot exceed full capacity, so extra demand only pushes up prices.' },
      { q: 'Which best explains the curved section?', options: ['Falling productivity', 'Bottlenecks and shortages of factors as capacity is approached', 'Rising imports', 'Lower interest rates'], answer: 1, explain: 'Some sectors reach capacity before others, so costs and prices start to rise as output grows.' },
    ],
  },
  // ─────────────────────────────────────────────── Economic growth (classical LRAS)
  {
    id: 'economic-growth',
    title: 'Economic growth: LRAS and AD',
    topics: ['2.1.1', '2.3.3', '2.5.1', '2.5.2', '2.6.3'],
    summary: 'Sustained, non-inflationary growth requires productive capacity (LRAS) to grow in line with aggregate demand.',
    xLabel: 'Real national output (Y)',
    yLabel: 'Price level',
    elements: [
      { key: 'LRAS1', kind: 'curve', points: [[50, 0], [50, 92]], label: 'LRAS₁', labelAt: 'start', tone: 'supply' },
      { key: 'LRAS2', kind: 'curve', points: [[70, 0], [70, 92]], label: 'LRAS₂', labelAt: 'start', tone: 'gain' },
      { key: 'AD1', kind: 'curve', points: [[10, 90], [85, 15]], label: 'AD₁', tone: 'demand' },
      { key: 'AD2', kind: 'curve', points: [[25, 95], [95, 25]], label: 'AD₂', tone: 'demand' },
      { key: 'AD3', kind: 'curve', points: [[45, 95], [95, 45]], label: 'AD₃', tone: 'loss', dashed: true },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'Y₁', yTick: 'P₁' },
      { key: 'shift', kind: 'arrow', from: [51, 13], to: [69, 13], tone: 'highlight' },
      { key: 'E2', kind: 'point', at: [70, 30], label: 'E₂' },
      { key: 'g2', kind: 'guide', at: [70, 30], xTick: 'Y₂', yTick: 'P₂' },
      { key: 'E3', kind: 'point', at: [70, 50], label: 'E₃' },
      { key: 'g3', kind: 'guide', at: [70, 50], xTick: 'Y₂', yTick: 'P₁' },
      { key: 'E4', kind: 'point', at: [70, 70], label: 'E₄', tone: 'loss' },
      { key: 'g4', kind: 'guide', at: [70, 70], yTick: 'P₃' },
    ],
    steps: [
      { title: 'Long-run equilibrium', text: 'In the classical model LRAS is vertical at the economy’s productive potential Y₁, determined by the quantity and quality of factors of production — not by the price level. Equilibrium is at E₁.', show: ['LRAS1', 'AD1', 'E1', 'g1'] },
      { title: 'Potential growth', text: 'Investment in capital, better education and training, technological progress, net migration or supply-side reforms raise productive capacity: LRAS shifts right to LRAS₂ (an outward shift of the PPF).', show: ['LRAS1', 'LRAS2', 'AD1', 'E1', 'g1', 'shift'], highlight: ['LRAS2'] },
      { title: 'Growth with falling prices', text: 'With AD unchanged, extra capacity raises real output to Y₂ and lowers the price level to P₂ — ‘benign’ deflation driven by lower costs and higher productivity.', show: ['LRAS1', 'LRAS2', 'AD1', 'g1', 'E2', 'g2'], highlight: ['E2'] },
      { title: 'Sustained non-inflationary growth', text: 'In practice AD also grows (rising incomes raise C and I). If AD rises to AD₂ in line with capacity, output reaches Y₂ at a stable price level P₁: growth without inflation — the ideal outcome for policymakers.', show: ['LRAS1', 'LRAS2', 'AD1', 'AD2', 'g1', 'E3', 'g3'], highlight: ['AD2', 'E3'] },
      { title: 'Evaluation', text: 'If AD grows faster than capacity (AD₃), the result is inflation (P₃) with no extra real output in the long run. If AD grows more slowly, a negative output gap opens in the short run. Growth also has costs: environmental damage, depletion of resources and possibly greater inequality.', show: ['LRAS1', 'LRAS2', 'AD1', 'AD2', 'AD3', 'g1', 'E3', 'g3', 'E4', 'g4'], highlight: ['AD3', 'E4'] },
    ],
    explanations: [
      { title: 'Actual vs potential growth', text: 'Actual growth is an increase in real GDP (often from higher AD using spare capacity). Potential growth is an increase in productive capacity (LRAS shifts right). Long-run growth needs both.' },
      { title: 'Output gaps', text: 'A negative output gap is when actual output is below potential (spare capacity, unemployment); a positive gap is when it is temporarily above potential (overheating, inflation).' },
      { title: 'Policy link', text: 'Supply-side policies (education, infrastructure, tax incentives for investment, deregulation) aim to shift LRAS right. They act with long time lags and uncertain effects.' },
    ],
    quiz: [
      { q: 'Which shifts the classical LRAS curve to the right?', options: ['Lower interest rates', 'An increase in government transfer payments', 'Improvements in labour productivity', 'A rise in the price level'], answer: 2, explain: 'Higher productivity increases the economy’s productive capacity.' },
      { q: 'If LRAS shifts right and AD shifts right by the same amount, the price level…', options: ['Rises', 'Falls', 'Stays the same', 'Is impossible to predict even in principle'], answer: 2, explain: 'Capacity and demand grow together, so output rises with no change in the price level.' },
      { q: 'In the classical model, an increase in AD with no change in LRAS will in the long run…', options: ['Raise real output', 'Only raise the price level', 'Reduce unemployment permanently', 'Shift LRAS left'], answer: 1, explain: 'With vertical LRAS, real output is fixed at potential, so extra demand only causes inflation.' },
    ],
  },

  // ─────────────────────────────────────────────── Multiplier
  {
    id: 'multiplier-circular-flow',
    title: 'The multiplier effect',
    topics: ['2.4.1', '2.4.2', '2.4.4', '2.6.2'],
    summary: 'An injection into the circular flow causes a final increase in national income larger than the initial injection, because one person’s spending is another’s income.',
    xLabel: 'Real national output (Y)',
    yLabel: 'Price level',
    elements: [
      { key: 'AS', kind: 'curve', points: multAS, label: 'AS', tone: 'supply', smooth: true },
      { key: 'AD1', kind: 'curve', points: [[0, 60], [38, 3]], label: 'AD₁', labelAt: 'start', tone: 'demand' },
      { key: 'ADi', kind: 'curve', points: [[10, 60], [48, 3]], label: 'AD′', labelAt: 'start', tone: 'demand', dashed: true },
      { key: 'AD2', kind: 'curve', points: [[25, 60], [63, 3]], label: 'AD₂', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [20, 30] },
      { key: 'g1', kind: 'guide', at: [20, 30], xTick: 'Y₁', yTick: 'P₁' },
      { key: 'Ei', kind: 'point', at: [30, 30], tone: 'muted' },
      { key: 'E2', kind: 'point', at: [45, 30] },
      { key: 'g2', kind: 'guide', at: [45, 30], xTick: 'Y₂' },
      { key: 'inj', kind: 'arrow', from: [3.8, 55], to: [12.8, 55], tone: 'highlight' },
      { key: 'injT', kind: 'text', at: [15, 53.5], text: 'ΔG', anchor: 'start' },
      { key: 'tot', kind: 'arrow', from: [30.5, 15], to: [54.5, 15], tone: 'gain' },
      { key: 'totT', kind: 'text', at: [57, 13.5], text: 'ΔY = k × ΔG', tone: 'gain', anchor: 'start' },
      { key: 'r1', kind: 'text', at: [34, 88], text: 'Round 1: +£10bn (ΔG)', anchor: 'start' },
      { key: 'r2', kind: 'text', at: [34, 81], text: 'Round 2: +£6bn (MPC = 0.6)', anchor: 'start' },
      { key: 'r3', kind: 'text', at: [34, 74], text: 'Round 3: +£3.6bn, and so on …', anchor: 'start' },
      { key: 'r4', kind: 'text', at: [34, 66], text: 'Total: £10bn × 2.5 = £25bn', anchor: 'start', tone: 'gain' },
    ],
    steps: [
      { title: 'Initial equilibrium', text: 'The economy is at Y₁ with plenty of spare capacity (the horizontal part of AS). The circular flow is in equilibrium: injections (I + G + X) equal withdrawals (S + T + M).', show: ['AS', 'AD1', 'E1', 'g1'] },
      { title: 'An injection', text: 'The government spends an extra £10bn on infrastructure (ΔG). AD initially shifts right by exactly this amount, to AD′.', show: ['AS', 'AD1', 'ADi', 'E1', 'g1', 'Ei', 'inj', 'injT'], highlight: ['ADi', 'inj'] },
      { title: 'Successive rounds of spending', text: 'The £10bn becomes income for construction workers and firms. With a marginal propensity to consume of 0.6, they spend £6bn, which becomes someone else’s income; they spend £3.6bn, and so on. Each round is smaller because 40% leaks out as saving, tax and imports.', show: ['AS', 'AD1', 'ADi', 'E1', 'g1', 'Ei', 'inj', 'injT', 'r1', 'r2', 'r3'], highlight: ['r2', 'r3'] },
      { title: 'Final multiplied shift', text: 'The multiplier k = 1 ÷ (1 − MPC) = 1 ÷ MPW = 1 ÷ 0.4 = 2.5. AD shifts all the way to AD₂ and real output rises from Y₁ to Y₂ by £25bn — 2.5 times the original injection.', show: ['AS', 'AD1', 'ADi', 'AD2', 'E1', 'g1', 'E2', 'g2', 'inj', 'tot', 'totT', 'r1', 'r2', 'r3', 'r4'], highlight: ['AD2', 'tot'] },
      { title: 'Evaluation', text: 'The real-world multiplier is smaller in an open economy with high taxes and import spending (UK estimates are often 0.5–1.5). Near full capacity more of the effect is on prices, not output. Time lags, crowding out and confidence also matter. The process works in reverse too: a fall in injections has a negative multiplier effect.', show: ['AS', 'AD1', 'AD2', 'E1', 'g1', 'E2', 'g2', 'tot', 'totT', 'r4'] },
    ],
    explanations: [
      { title: 'Formula', text: 'k = 1 / (1 − MPC) = 1 / MPW, where MPW = MPS + MPT + MPM. The larger the leakages, the smaller the multiplier.' },
      { title: 'Circular flow', text: 'Households supply factors to firms in return for income, which they spend on firms’ output. Injections (I, G, X) add to the flow; withdrawals (S, T, M) leak from it. Income rises until withdrawals again equal injections.' },
      { title: 'Why a horizontal AS here', text: 'The full multiplied shift in AD only shows up as extra real output if there is spare capacity. With an upward-sloping AS part of the effect is higher prices.' },
    ],
    quiz: [
      { q: 'If MPS = 0.1, MPT = 0.2 and MPM = 0.2, the multiplier is…', options: ['2', '5', '0.5', '10'], answer: 0, explain: 'MPW = 0.5, so k = 1 ÷ 0.5 = 2.' },
      { q: 'Government spending rises by £4bn and the multiplier is 1.5. National income rises by…', options: ['£2.67bn', '£4bn', '£6bn', '£5.5bn'], answer: 2, explain: 'ΔY = k × ΔG = 1.5 × £4bn = £6bn.' },
      { q: 'Which would reduce the size of the multiplier?', options: ['A fall in the marginal propensity to import', 'A rise in the marginal rate of income tax', 'A rise in the MPC', 'Lower saving'], answer: 1, explain: 'A higher MPT increases withdrawals, so less of each round of income is re-spent.' },
    ],
  },

  // ─────────────────────────────────────────────── Phillips curve
  {
    id: 'phillips-curve',
    title: 'The Phillips curve',
    topics: ['2.1.2', '2.1.3', '2.6.4'],
    summary: 'The short-run Phillips curve shows a trade-off between inflation and unemployment; the long-run Phillips curve is vertical at the natural rate of unemployment.',
    xLabel: 'Unemployment (%)',
    yLabel: 'Inflation (%)',
    elements: [
      { key: 'SRPC1', kind: 'curve', points: plot(srpc1, 8, 90, 20), label: 'SRPC₁', tone: 'demand', smooth: true },
      { key: 'SRPC2', kind: 'curve', points: plot(srpc2, 12, 90, 20), label: 'SRPC₂', tone: 'loss', smooth: true },
      { key: 'LRPC', kind: 'curve', points: [[45, 0], [45, 92]], label: 'LRPC', tone: 'supply' },
      { key: 'A', kind: 'point', at: [45, 20], label: 'A' },
      { key: 'gA', kind: 'guide', at: [45, 20], xTick: 'Uₙ', yTick: 'π₁' },
      { key: 'B', kind: 'point', at: [25, r(srpc1(25))], label: 'B' },
      { key: 'gB', kind: 'guide', at: [25, r(srpc1(25))], xTick: 'U₂', yTick: 'π₂' },
      { key: 'AB', kind: 'arrow', from: [43, 21.5], to: [27, 30.5], tone: 'highlight' },
      { key: 'C', kind: 'point', at: [45, r(srpc2(45))], label: 'C' },
      { key: 'BC', kind: 'arrow', from: [26.5, 32], to: [43.5, 32], tone: 'highlight' },
      { key: 'D', kind: 'point', at: [25, r(srpc2(25))], label: 'D', tone: 'loss' },
      { key: 'gD', kind: 'guide', at: [25, r(srpc2(25))], yTick: 'π₃' },
    ],
    steps: [
      { title: 'Short-run trade-off', text: 'Phillips (1958) found an inverse relationship between unemployment and wage inflation. On SRPC₁ the economy is at A: unemployment Uₙ and inflation π₁.', show: ['SRPC1', 'A', 'gA'] },
      { title: 'Moving along the SRPC', text: 'Expansionary demand-side policy raises AD. Firms hire more workers and unemployment falls to U₂, but tighter labour markets push up wages and prices: inflation rises to π₂ (A → B). Policymakers appear to face a menu of choices.', show: ['SRPC1', 'A', 'gA', 'B', 'gB', 'AB'], highlight: ['B'] },
      { title: 'Expectations adjust', text: 'Workers realise their real wages have been eroded and build π₂ into wage bargains. Costs rise, firms cut back hiring, and unemployment returns to the natural rate at C — but inflation stays at π₂. The SRPC has shifted up to SRPC₂.', show: ['SRPC1', 'SRPC2', 'A', 'gA', 'B', 'gB', 'C', 'BC'], highlight: ['SRPC2', 'C'] },
      { title: 'Vertical long-run Phillips curve', text: 'Joining A and C gives the vertical LRPC at the natural rate of unemployment. Trying to hold unemployment at U₂ again requires ever-higher inflation (D on SRPC₂): there is no long-run trade-off (Friedman’s expectations-augmented view).', show: ['SRPC1', 'SRPC2', 'LRPC', 'A', 'gA', 'gB', 'C', 'D', 'gD'], highlight: ['LRPC'] },
      { title: 'Evaluation', text: 'The only way to lower unemployment permanently is to reduce the natural rate with supply-side policies (shifting LRPC left). Evidence is mixed: the 1970s saw stagflation (high inflation and unemployment), while in the 2010s the UK Phillips curve appeared very flat, partly due to anchored inflation expectations and globalisation.', show: ['SRPC1', 'SRPC2', 'LRPC', 'A', 'gA', 'C', 'D'] },
    ],
    explanations: [
      { title: 'Why the SRPC slopes down', text: 'As unemployment falls, labour becomes scarce, workers gain bargaining power and firms raise wages to attract staff. Higher wage costs feed into higher prices.' },
      { title: 'Natural rate of unemployment', text: 'The rate of unemployment when the labour market is in equilibrium — made up of frictional and structural unemployment. It is consistent with stable inflation.' },
      { title: 'Conflict of objectives', text: 'The SRPC illustrates the conflict between low unemployment and low inflation, one of the key macroeconomic trade-offs.' },
    ],
    quiz: [
      { q: 'A movement up and to the left along the SRPC is caused by…', options: ['A fall in AD', 'An increase in AD', 'Supply-side policies', 'Higher inflation expectations only'], answer: 1, explain: 'Higher AD reduces unemployment but raises inflation: a movement along the SRPC.' },
      { q: 'What shifts the SRPC upwards?', options: ['Higher expected inflation', 'Lower interest rates', 'A fall in the natural rate', 'Lower oil prices'], answer: 0, explain: 'If workers expect higher inflation they demand higher wages, so each level of unemployment is associated with higher inflation.' },
      { q: 'According to the LRPC, in the long run expansionary demand-side policy…', options: ['Permanently reduces unemployment', 'Only raises inflation', 'Has no effect on inflation', 'Shifts the LRPC left'], answer: 1, explain: 'Unemployment returns to the natural rate, so the only lasting effect is higher inflation.' },
    ],
  },

  // ─────────────────────────────────────────────── Lorenz curve
  {
    id: 'lorenz-curve',
    title: 'Lorenz curve and Gini coefficient',
    topics: ['4.2.2'],
    summary: 'The Lorenz curve shows the cumulative share of income received by cumulative shares of the population. The further it lies from the line of equality, the more unequal the distribution.',
    xLabel: 'Cumulative % of population',
    yLabel: 'Cumulative % of income',
    elements: [
      { key: 'eq', kind: 'curve', points: [[0, 0], [90, 90]], tone: 'neutral' },
      { key: 'eqT', kind: 'text', at: [40, 48], text: 'Line of equality', anchor: 'end' },
      { key: 'g100', kind: 'guide', at: [90, 90], xTick: '100%', yTick: '100%' },
      { key: 'L1', kind: 'curve', points: plot(lorenz1, 0, 90, 18), tone: 'demand', smooth: true },
      { key: 'L1T', kind: 'text', at: [66, 30], text: 'Lorenz curve', tone: 'demand', anchor: 'start' },
      { key: 'g50', kind: 'guide', at: [45, r(lorenz1(45))], xTick: '50%', yTick: '18%' },
      { key: 'Ar', kind: 'area', points: [[0, 0], [90, 90], ...plot(lorenz1, 0, 90, 18).reverse()], label: 'A', labelPos: [57, 44], tone: 'loss' },
      { key: 'Br', kind: 'area', points: [...plot(lorenz1, 0, 90, 18), [90, 0]], label: 'B', labelPos: [78, 14], tone: 'supply' },
      { key: 'gini', kind: 'text', at: [4, 84], text: 'Gini = A ÷ (A + B)', anchor: 'start', tone: 'highlight' },
      { key: 'L2', kind: 'curve', points: plot(lorenz2, 0, 90, 18), tone: 'gain', smooth: true },
      { key: 'L2T', kind: 'text', at: [34, 21], text: 'L₂', tone: 'gain', anchor: 'end' },
      { key: 'g50b', kind: 'guide', at: [45, r(lorenz2(45))], yTick: '33%' },
    ],
    steps: [
      { title: 'Line of equality', text: 'Both axes are cumulative percentages. If income were shared perfectly equally, the poorest 50% of households would receive 50% of income, giving the 45° line of equality.', show: ['eq', 'eqT', 'g100'] },
      { title: 'The Lorenz curve', text: 'In reality the poorest 50% of households receive much less than 50% of income — here only about 18%. The Lorenz curve sags below the line of equality; the bigger the sag, the greater the inequality.', show: ['eq', 'eqT', 'g100', 'L1', 'L1T', 'g50'], highlight: ['L1'] },
      { title: 'The Gini coefficient', text: 'Area A lies between the line of equality and the Lorenz curve; area B lies under the Lorenz curve. Gini = A ÷ (A + B), from 0 (perfect equality) to 1 (one household has all income). Here it is about 0.43 — close to the UK’s disposable income Gini of roughly 0.35.', show: ['eq', 'eqT', 'g100', 'L1', 'g50', 'Ar', 'Br', 'gini'], highlight: ['Ar'] },
      { title: 'Redistribution', text: 'Progressive taxes, means-tested benefits and spending on public services shift the Lorenz curve towards the line of equality (L₂): now the poorest 50% receive about 33% of income and the Gini falls to about 0.23.', show: ['eq', 'eqT', 'g100', 'L1', 'L1T', 'L2', 'L2T', 'g50', 'g50b'], highlight: ['L2'] },
      { title: 'Evaluation', text: 'Lorenz curves and Gini coefficients summarise the whole distribution but can hide where inequality occurs: two curves with the same Gini can cross. They also measure income, not wealth (which is far more unequal), and some inequality may be needed to provide incentives to work, save and take risks.', show: ['eq', 'eqT', 'g100', 'L1', 'L2', 'L1T', 'L2T', 'gini'] },
    ],
    explanations: [
      { title: 'Income vs wealth', text: 'Income is a flow (wages, rent, interest, benefits); wealth is a stock of assets. In the UK wealth is much more unequally distributed than income.' },
      { title: 'Causes of inequality', text: 'Differences in skills and education, wage differentials between occupations, inherited wealth, unemployment, and the structure of taxes and benefits.' },
    ],
    quiz: [
      { q: 'A Gini coefficient of 0 means…', options: ['Perfect inequality', 'Perfect equality', 'Zero income', 'Absolute poverty'], answer: 1, explain: 'With perfect equality the Lorenz curve lies on the line of equality, so area A is zero.' },
      { q: 'If the Lorenz curve moves further from the line of equality, the Gini coefficient…', options: ['Rises', 'Falls', 'Is unchanged', 'Becomes negative'], answer: 0, explain: 'Area A grows relative to A + B, indicating greater inequality.' },
      { q: 'Which policy would most likely shift the Lorenz curve towards the line of equality?', options: ['Cutting the top rate of income tax', 'Raising VAT', 'Increasing means-tested benefits', 'Reducing inheritance tax'], answer: 2, explain: 'Means-tested benefits target low-income households, raising their share of income.' },
    ],
  },

  // ─────────────────────────────────────────────── Short-run cost curves
  {
    id: 'cost-curves',
    title: 'Short-run cost curves',
    topics: ['3.3.2', '3.3.4'],
    summary: 'In the short run, diminishing marginal returns make MC fall then rise. MC cuts AVC and ATC at their minimum points, and the gap between ATC and AVC is AFC.',
    xLabel: 'Output (Q)',
    yLabel: 'Costs',
    elements: [
      { key: 'AFC', kind: 'curve', points: plot(AFC, 7, 95, 24), label: 'AFC', tone: 'muted', smooth: true },
      { key: 'MC', kind: 'curve', points: plot(MCsr, 5, 80, 20), label: 'MC', tone: 'cost', smooth: true },
      { key: 'AVC', kind: 'curve', points: plot(AVC, 5, 88, 20), label: 'AVC', tone: 'supply', smooth: true },
      { key: 'ATC', kind: 'curve', points: plot(ATC, 12, 92, 20), label: 'ATC', tone: 'demand', smooth: true },
      { key: 'dmr', kind: 'text', at: [40, 4], text: 'diminishing returns set in', tone: 'cost' },
      { key: 'mcMin', kind: 'point', at: [33.33, r(MCsr(33.33))], tone: 'cost' },
      { key: 'avcMin', kind: 'point', at: [50, 25], label: 'min AVC' },
      { key: 'gv', kind: 'guide', at: [50, 25], xTick: 'Q₁' },
      { key: 'atcMin', kind: 'point', at: [qATCmin, r(ATC(qATCmin))], label: 'min ATC' },
      { key: 'ga', kind: 'guide', at: [qATCmin, r(ATC(qATCmin))], xTick: 'Q₂' },
      { key: 'afcGap', kind: 'arrow', from: [80, r(AVC(80)) + 0.5], to: [80, r(ATC(80)) - 0.5], tone: 'highlight' },
      { key: 'afcT', kind: 'text', at: [80, 27.5], text: 'gap = AFC' },
    ],
    steps: [
      { title: 'Average fixed cost', text: 'Fixed costs (rent, insurance, capital) do not change with output in the short run. AFC = TFC ÷ Q falls continuously as fixed costs are spread over more units, approaching but never reaching zero.', show: ['AFC'] },
      { title: 'Marginal cost and diminishing returns', text: 'With at least one fixed factor, adding variable inputs (labour) first raises their marginal product through specialisation, so MC falls. Beyond a point the law of diminishing marginal returns sets in: each extra worker adds less output, so MC rises.', show: ['AFC', 'MC', 'mcMin', 'dmr'], highlight: ['MC'] },
      { title: 'MC cuts AVC at its minimum', text: 'When MC is below AVC it pulls the average down; when MC is above AVC it pulls the average up. So MC must cut AVC at its lowest point (Q₁). AVC is U-shaped for the same reason as MC.', show: ['AFC', 'MC', 'AVC', 'avcMin', 'gv'], highlight: ['AVC', 'avcMin'] },
      { title: 'ATC = AVC + AFC', text: 'Average total cost is the vertical sum of AVC and AFC. As AFC shrinks, ATC and AVC converge. MC cuts ATC at its minimum (Q₂), to the right of minimum AVC because AFC is still falling there. Q₂ is the productively efficient output.', show: ['AFC', 'MC', 'AVC', 'ATC', 'avcMin', 'gv', 'atcMin', 'ga', 'afcGap', 'afcT'], highlight: ['ATC', 'atcMin'] },
      { title: 'Why it matters', text: 'Minimum ATC is the break-even price: below it the firm makes a loss. Minimum AVC is the short-run shutdown point: if price cannot cover AVC, the firm should stop producing, because it loses less by paying only its fixed costs. In the long run all factors are variable and the LRAC reflects economies and diseconomies of scale instead.', show: ['AFC', 'MC', 'AVC', 'ATC', 'avcMin', 'gv', 'atcMin', 'ga'] },
    ],
    explanations: [
      { title: 'Short run vs long run', text: 'The short run is the period when at least one factor is fixed, so diminishing returns explain the U-shape. In the long run all factors are variable and the shape of LRAC comes from economies of scale (falling LRAC) and diseconomies of scale (rising LRAC).' },
      { title: 'The marginal–average rule', text: 'If the marginal is below the average, the average falls; if above, the average rises. This is why MC passes through the minimum of every average cost curve.' },
      { title: 'Shifts', text: 'A rise in wages or raw material prices shifts MC, AVC and ATC up. A rise in rent shifts only AFC and ATC — MC is unaffected because fixed costs do not vary with output.' },
    ],
    quiz: [
      { q: 'Why does the short-run MC curve eventually rise?', options: ['Diseconomies of scale', 'The law of diminishing marginal returns', 'Falling AFC', 'Rising demand'], answer: 1, explain: 'With a fixed factor, extra units of a variable factor eventually add less output, so the cost of each extra unit rises.' },
      { q: 'MC cuts ATC…', options: ['At its maximum point', 'At its minimum point', 'Where AFC is zero', 'Never'], answer: 1, explain: 'Below ATC, MC drags the average down; above it, MC pulls it up, so they meet at minimum ATC.' },
      { q: 'An increase in business rates (a fixed cost) will shift…', options: ['MC and AVC', 'AFC and ATC only', 'All cost curves', 'Only MC'], answer: 1, explain: 'Fixed costs do not vary with output, so MC and AVC are unchanged; AFC and therefore ATC rise.' },
    ],
  },

  // ─────────────────────────────────────────────── Perfect competition
  {
    id: 'perfect-competition',
    title: 'Perfect competition: short run to long run',
    topics: ['3.3.4', '3.4.1', '3.4.2'],
    summary: 'The industry sets the price and each firm is a price taker. Short-run supernormal profits attract new entrants until price falls to minimum average cost.',
    xLabel: 'Quantity (industry Q, firm q)',
    yLabel: 'Price',
    elements: [
      { key: 'div', kind: 'curve', points: [[46, 0], [46, 92]], tone: 'muted', dashed: true },
      { key: 'tInd', kind: 'text', at: [22, 95], text: 'Industry', tone: 'muted' },
      { key: 'tFirm', kind: 'text', at: [74, 95], text: 'Firm', tone: 'muted' },
      { key: 'D', kind: 'curve', points: [[4, 88], [42, 12]], label: 'D', tone: 'demand' },
      { key: 'S1', kind: 'curve', points: [[2, 28], [33, 90]], label: 'S₁', tone: 'supply' },
      { key: 'S2', kind: 'curve', points: [[13, 10], [40, 64]], label: 'S₂', tone: 'gain' },
      { key: 'Ei1', kind: 'point', at: [18, 60] },
      { key: 'gi1', kind: 'guide', at: [18, 60], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'Ei2', kind: 'point', at: [28, 40] },
      { key: 'gi2', kind: 'guide', at: [28, 40], xTick: 'Q₂', yTick: 'P₂' },
      { key: 'entry', kind: 'arrow', from: [20, 62], to: [37, 62], tone: 'highlight' },
      { key: 'AR1', kind: 'curve', points: [[50, 60], [86, 60]], label: 'AR=MR₁', tone: 'revenue' },
      { key: 'AR2', kind: 'curve', points: [[50, 40], [86, 40]], label: 'AR=MR₂', labelAt: 'start', tone: 'revenue' },
      { key: 'MC', kind: 'curve', points: plot(pcMC, 53, 91.5, 20), label: 'MC', tone: 'cost', smooth: true },
      { key: 'AC', kind: 'curve', points: plot(pcAC, 56.5, 95, 20), label: 'AC', tone: 'demand', smooth: true },
      { key: 'F1', kind: 'point', at: [pcQ1, 60] },
      { key: 'gf1', kind: 'guide', at: [pcQ1, 60], xTick: 'q₁' },
      { key: 'profit', kind: 'area', points: [[50, pcAC1], [pcQ1, pcAC1], [pcQ1, 60], [50, 60]], label: 'Profit', labelPos: [74, 52], tone: 'gain' },
      { key: 'F2', kind: 'point', at: [78, 40] },
      { key: 'gf2', kind: 'guide', at: [78, 40], xTick: 'q₂' },
    ],
    steps: [
      { title: 'The firm is a price taker', text: 'Market price P₁ is set by industry demand and supply. Each firm is too small to influence it and sells a homogeneous product, so it faces a perfectly elastic demand curve at P₁: AR = MR = P₁.', show: ['div', 'tInd', 'tFirm', 'D', 'S1', 'Ei1', 'gi1', 'AR1'] },
      { title: 'Short-run supernormal profit', text: 'The firm maximises profit where MC = MR (with MC rising), at output q₁. Price P₁ is above average cost at q₁, so the firm earns supernormal profit: (AR − AC) × q₁.', show: ['div', 'tInd', 'tFirm', 'D', 'S1', 'Ei1', 'gi1', 'AR1', 'MC', 'AC', 'F1', 'gf1', 'profit'], highlight: ['profit'] },
      { title: 'New firms enter', text: 'With perfect information and no barriers to entry, supernormal profit attracts new firms. Industry supply shifts right from S₁ to S₂ and the market price falls to P₂.', show: ['div', 'tInd', 'tFirm', 'D', 'S1', 'S2', 'gi1', 'Ei2', 'gi2', 'entry', 'AR1', 'AR2', 'MC', 'AC'], highlight: ['S2', 'AR2'] },
      { title: 'Long-run equilibrium', text: 'Entry continues until price equals minimum AC at q₂. Each firm earns only normal profit (AR = AC). The industry produces more (Q₂) but each firm produces less (q₂).', show: ['div', 'tInd', 'tFirm', 'D', 'S1', 'S2', 'Ei2', 'gi2', 'AR2', 'MC', 'AC', 'F2', 'gf2'], highlight: ['F2', 'AR2'] },
      { title: 'Efficiency and evaluation', text: 'In the long run P = MC (allocative efficiency) and output is at minimum AC (productive efficiency). But with only normal profit firms may lack funds for research, so dynamic efficiency may be low, and few real markets meet all the assumptions — agricultural and foreign exchange markets come closest. If price fell below AC, losses would cause exit until normal profit is restored.', show: ['div', 'tInd', 'tFirm', 'D', 'S2', 'Ei2', 'gi2', 'AR2', 'MC', 'AC', 'F2', 'gf2'] },
    ],
    explanations: [
      { title: 'Assumptions', text: 'Many buyers and sellers, homogeneous products, perfect information, no barriers to entry or exit, and firms are profit maximisers and price takers.' },
      { title: 'Why AR = MR', text: 'Every unit sells at the same market price, so each extra unit adds exactly P to revenue: the demand curve facing the firm is horizontal and AR = MR = P.' },
      { title: 'Shutdown rule', text: 'In the short run a firm continues producing as long as price covers AVC; in the long run it leaves the industry if price is below AC.' },
    ],
    quiz: [
      { q: 'A perfectly competitive firm’s demand curve is…', options: ['Downward sloping', 'Perfectly elastic at the market price', 'Perfectly inelastic', 'The same as the industry demand curve'], answer: 1, explain: 'The firm can sell any quantity at the market price, so its AR = MR line is horizontal.' },
      { q: 'In long-run equilibrium, a perfectly competitive firm earns…', options: ['Supernormal profit', 'Normal profit', 'A loss', 'Monopoly profit'], answer: 1, explain: 'Free entry and exit drive price to minimum AC, so AR = AC.' },
      { q: 'In long-run equilibrium perfect competition is…', options: ['Allocatively but not productively efficient', 'Productively but not allocatively efficient', 'Both allocatively and productively efficient', 'Neither'], answer: 2, explain: 'P = MC (allocative) and output is at minimum AC (productive).' },
    ],
  },
  // ─────────────────────────────────────────────── Monopoly
  {
    id: 'monopoly',
    title: 'Monopoly: profit maximisation and inefficiency',
    topics: ['3.3.1', '3.4.1', '3.4.5'],
    summary: 'A monopolist faces the downward-sloping market demand curve, produces where MC = MR and sets price from the AR curve, earning supernormal profit protected by barriers to entry.',
    xLabel: 'Quantity',
    yLabel: 'Costs and revenue',
    elements: [
      { key: 'AR', kind: 'curve', points: [[0, 90], [90, 18]], label: 'AR=D', tone: 'demand' },
      { key: 'MR', kind: 'curve', points: [[0, 90], [56.25, 0]], label: 'MR', tone: 'revenue' },
      { key: 'MC', kind: 'curve', points: plot(mMC, 3, 71, 20), label: 'MC', tone: 'cost', smooth: true },
      { key: 'AC', kind: 'curve', points: plot(mAC, 14, 88, 20), label: 'AC', tone: 'supply', smooth: true },
      { key: 'pm', kind: 'point', at: [40, 26], tone: 'revenue' },
      { key: 'Em', kind: 'point', at: [40, 58] },
      { key: 'gm', kind: 'guide', at: [40, 58], xTick: 'Qₘ', yTick: 'Pₘ' },
      { key: 'Cm', kind: 'point', at: [40, mAC(40)], tone: 'supply' },
      { key: 'gc', kind: 'guide', at: [40, mAC(40)], yTick: 'AC' },
      { key: 'profit', kind: 'area', points: [[0, mAC(40)], [40, mAC(40)], [40, 58], [0, 58]], label: 'Profit', labelPos: [9, 50.5], tone: 'gain' },
      { key: 'dwl', kind: 'area', points: [[40, 58], [mQa, mPa], ...plot(mMC, mQa, 40, 8)], label: 'DWL', labelPos: [44.5, 35.5], tone: 'loss' },
      { key: 'Ea', kind: 'point', at: [mQa, mPa], tone: 'muted' },
      { key: 'ga', kind: 'guide', at: [mQa, mPa], xTick: 'Qₐ' },
      { key: 'minAC', kind: 'point', at: [50, 41], tone: 'muted' },
    ],
    steps: [
      { title: 'Demand and marginal revenue', text: 'The monopolist is the industry, so it faces the downward-sloping market demand curve (AR). To sell an extra unit it must cut the price on all units, so MR lies below AR. With linear demand, MR has twice the slope and cuts the quantity axis halfway to AR.', show: ['AR', 'MR'] },
      { title: 'Costs', text: 'The firm’s marginal and average cost curves are U-shaped; MC cuts AC at its minimum point.', show: ['AR', 'MR', 'MC', 'AC'], highlight: ['MC', 'AC'] },
      { title: 'Profit maximisation', text: 'Profit is maximised where MC = MR (with MC rising), giving output Qₘ. The firm charges the highest price consumers will pay for that quantity, read off the AR curve: Pₘ.', show: ['AR', 'MR', 'MC', 'AC', 'pm', 'Em', 'gm'], highlight: ['pm', 'Em'] },
      { title: 'Supernormal profit', text: 'At Qₘ average cost is AC, below price. Supernormal profit = (AR − AC) × Qₘ. Barriers to entry (economies of scale, legal protection, control of resources, brand loyalty) stop new firms competing it away, so it persists in the long run.', show: ['AR', 'MR', 'MC', 'AC', 'pm', 'Em', 'gm', 'Cm', 'gc', 'profit'], highlight: ['profit'] },
      { title: 'Inefficiency', text: 'Price exceeds MC at Qₘ, so the monopolist is allocatively inefficient: units between Qₘ and Qₐ (where AR = MC) are valued above their cost but not produced — a deadweight loss. Output is also not at minimum AC (grey point), so it is productively inefficient. Consumers pay more and get less than under competition.', show: ['AR', 'MR', 'MC', 'AC', 'pm', 'Em', 'gm', 'profit', 'dwl', 'Ea', 'ga', 'minAC'], highlight: ['dwl'] },
      { title: 'Evaluation', text: 'Monopoly is not always worse. Economies of scale can give lower costs than many small firms (natural monopoly); supernormal profit can fund research and innovation (dynamic efficiency); and monopolists may face contestable markets that restrain prices. Regulation (price caps, competition policy) can reduce the harm.', show: ['AR', 'MR', 'MC', 'AC', 'Em', 'gm', 'profit', 'dwl'] },
    ],
    explanations: [
      { title: 'Why MR is below AR', text: 'Selling one more unit requires a lower price on every unit, not just the last one. The extra revenue from the extra unit is partly offset by the revenue lost on the others.' },
      { title: 'Monopoly never produces where demand is inelastic', text: 'MR is negative where demand is price inelastic, and MC is always positive, so MC = MR must occur on the elastic part of the demand curve.' },
      { title: 'Legal vs pure monopoly', text: 'A pure monopoly has 100% market share. In the UK a firm with over 25% market share is considered to have monopoly power for regulatory purposes.' },
    ],
    quiz: [
      { q: 'A profit-maximising monopolist produces where…', options: ['AR = AC', 'MC = MR', 'P = MC', 'AC is at its minimum'], answer: 1, explain: 'Profit is maximised where the revenue from the last unit equals its cost: MC = MR.' },
      { q: 'Why is a monopolist allocatively inefficient?', options: ['It makes losses', 'Price is greater than marginal cost', 'It produces at minimum AC', 'It faces a horizontal demand curve'], answer: 1, explain: 'P > MC means consumers value extra units more than they cost to make, but they are not produced.' },
      { q: 'Which best explains why monopoly profits persist in the long run?', options: ['Demand is perfectly elastic', 'Barriers to entry', 'MC = MR', 'Perfect information'], answer: 1, explain: 'Barriers to entry prevent new firms entering and competing profits away.' },
    ],
  },

  // ─────────────────────────────────────────────── Kinked demand
  {
    id: 'kinked-demand',
    title: 'Oligopoly: the kinked demand curve',
    topics: ['3.4.4'],
    summary: 'If rivals match price cuts but ignore price rises, demand is kinked at the current price and MR has a vertical gap, so prices tend to be stable even when costs change.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'AR', kind: 'curve', points: [[0, 70], [40, 60], [90, 10]], label: 'AR=D', tone: 'demand' },
      { key: 'kink', kind: 'point', at: [40, 60], label: 'kink' },
      { key: 'gk', kind: 'guide', at: [40, 60], xTick: 'Q₁', yTick: 'P₁' },
      { key: 'el', kind: 'text', at: [18, 73], text: 'elastic', tone: 'demand' },
      { key: 'inel', kind: 'text', at: [66, 40], text: 'inelastic', tone: 'demand', anchor: 'start' },
      { key: 'MRa', kind: 'curve', points: [[0, 70], [40, 50]], tone: 'revenue' },
      { key: 'gap', kind: 'curve', points: [[40, 50], [40, 20]], tone: 'revenue', dashed: true },
      { key: 'MRb', kind: 'curve', points: [[40, 20], [50, 0]], label: 'MR', tone: 'revenue' },
      { key: 'gapT', kind: 'text', at: [42, 33], text: 'MR gap', tone: 'revenue', anchor: 'start' },
      { key: 'MC1', kind: 'curve', points: [[12, 40], [22, 30], [32, 28], [40, 30], [50, 37], [60, 50], [68, 66], [74, 82]], label: 'MC₁', tone: 'cost', smooth: true },
      { key: 'MC2', kind: 'curve', points: [[12, 52], [22, 42], [32, 40], [40, 42], [50, 49], [60, 62], [68, 78], [74, 94]], label: 'MC₂', tone: 'loss', smooth: true },
      { key: 'm1', kind: 'point', at: [40, 30], tone: 'cost' },
      { key: 'm2', kind: 'point', at: [40, 42], tone: 'loss' },
    ],
    steps: [
      { title: 'The kink', text: 'An oligopolist at price P₁ assumes that if it raises its price rivals will not follow, so it loses many customers: demand above P₁ is price elastic. If it cuts its price, rivals match the cut to protect market share, so it gains few customers: demand below P₁ is price inelastic.', show: ['AR', 'kink', 'gk', 'el', 'inel'] },
      { title: 'Discontinuous MR', text: 'Each section of AR has its own MR curve (twice as steep). At Q₁ the MR jumps from the upper MR to the lower MR, creating a vertical gap — a discontinuity directly below the kink.', show: ['AR', 'kink', 'gk', 'MRa', 'gap', 'MRb', 'gapT'], highlight: ['gap'] },
      { title: 'Profit maximisation', text: 'MC₁ passes through the MR gap, so MC = MR at Q₁ and the profit-maximising price is P₁. Raising price would lose too much revenue; cutting it would start a price war with little gain.', show: ['AR', 'kink', 'gk', 'MRa', 'gap', 'MRb', 'MC1', 'm1'], highlight: ['MC1', 'm1'] },
      { title: 'Price rigidity', text: 'Costs rise and MC shifts up to MC₂, but it still passes through the gap. Output and price stay at Q₁ and P₁: the firm absorbs the cost change. This explains why prices in oligopolistic markets (supermarkets, petrol, mobile networks) are often sticky.', show: ['AR', 'kink', 'gk', 'MRa', 'gap', 'MRb', 'MC1', 'MC2', 'm1', 'm2'], highlight: ['MC2', 'm2'] },
      { title: 'Evaluation', text: 'The model explains price stability but not how P₁ was set in the first place. Large cost increases that push MC above the gap will change price, and in reality firms often raise prices together (e.g. after an industry-wide cost shock). Because price competition is risky, oligopolists rely on non-price competition — advertising, branding, loyalty schemes — or may collude.', show: ['AR', 'kink', 'gk', 'MRa', 'gap', 'MRb', 'MC1', 'MC2'] },
    ],
    explanations: [
      { title: 'Interdependence', text: 'In an oligopoly a few large firms dominate, so each firm’s best strategy depends on how rivals react. The kinked demand curve is one assumption about these reactions.' },
      { title: 'Game theory link', text: 'The fear of a price war is like a prisoners’ dilemma: all firms would gain from stable high prices, but each has an incentive to undercut.' },
    ],
    quiz: [
      { q: 'Above the kink, demand is elastic because…', options: ['Rivals match a price rise', 'Rivals do not follow a price rise', 'Consumers are loyal', 'Costs are rising'], answer: 1, explain: 'If the firm raises price alone, consumers switch to cheaper rivals, so quantity falls a lot.' },
      { q: 'The vertical section of MR explains…', options: ['Why prices change frequently', 'Why price may stay the same when MC changes', 'Why firms make losses', 'Why the firm produces where demand is inelastic'], answer: 1, explain: 'MC can move up or down within the gap without changing the profit-maximising output and price.' },
      { q: 'A key criticism of the kinked demand model is that it…', options: ['Assumes many firms', 'Does not explain how the initial price is determined', 'Assumes homogeneous products', 'Ignores costs'], answer: 1, explain: 'It explains why prices are sticky at P₁ but not how P₁ was reached.' },
    ],
  },

  // ─────────────────────────────────────────────── Competitive labour market
  {
    id: 'labour-market',
    title: 'Competitive labour market',
    topics: ['3.5.1', '3.5.2', '3.5.3'],
    summary: 'In a competitive labour market the wage is set by the demand for labour (the marginal revenue product) and the supply of labour.',
    xLabel: 'Quantity of labour',
    yLabel: 'Wage rate',
    elements: [
      { key: 'D1', kind: 'curve', points: [[5, 86], [88, 19.6]], label: 'D = MRP', tone: 'demand' },
      { key: 'S', kind: 'curve', points: [[5, 14], [88, 80.4]], label: 'S', tone: 'supply' },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'L₁', yTick: 'W₁' },
      { key: 'D2', kind: 'curve', points: [[20, 90], [90, 34]], label: 'MRP₂', tone: 'gain' },
      { key: 'shift', kind: 'arrow', from: [70, 35], to: [80, 41], tone: 'highlight' },
      { key: 'E2', kind: 'point', at: [60, 58], label: 'E₂' },
      { key: 'g2', kind: 'guide', at: [60, 58], xTick: 'L₂', yTick: 'W₂' },
    ],
    steps: [
      { title: 'Demand for labour', text: 'Labour is a derived demand: firms want workers for the output they produce. The demand curve is the marginal revenue product of labour (MRP = marginal product × marginal revenue). It slopes down because of diminishing marginal returns to labour.', show: ['D1'] },
      { title: 'Supply of labour', text: 'The supply curve slopes up: higher wages attract more people into this occupation and encourage longer hours. Supply depends on the wage in alternative jobs, qualifications needed, non-monetary benefits, and the size of the working population.', show: ['D1', 'S'], highlight: ['S'] },
      { title: 'Equilibrium wage', text: 'The market clears at wage W₁ and employment L₁. Each worker is paid W₁, equal to the MRP of the last worker hired, as firms are wage takers in a competitive market.', show: ['D1', 'S', 'E1', 'g1'], highlight: ['E1'] },
      { title: 'Productivity rises', text: 'Better training or new technology raises labour productivity (or the price of the product rises), so MRP increases and demand for labour shifts right to MRP₂. The wage rises to W₂ and employment to L₂.', show: ['D1', 'S', 'E1', 'g1', 'D2', 'shift', 'E2', 'g2'], highlight: ['D2', 'E2'] },
      { title: 'Evaluation', text: 'How much of the change shows up in wages versus employment depends on the elasticity of labour supply: highly skilled occupations with inelastic supply see big wage rises. Real labour markets are often imperfect — trade unions, monopsony employers, discrimination and immobility of labour mean wages can differ from MRP.', show: ['D1', 'S', 'g1', 'D2', 'E2', 'g2'] },
    ],
    explanations: [
      { title: 'Elasticity of demand for labour', text: 'Demand for labour is more wage elastic when labour is a large share of total costs, when capital can easily be substituted for labour, when demand for the product is price elastic, and in the long run.' },
      { title: 'Wage differentials', text: 'Wages differ between occupations because of differences in MRP and in the supply of labour (skills, training, unpleasantness, risk).' },
    ],
    quiz: [
      { q: 'The demand curve for labour is the…', options: ['Average cost of labour', 'Marginal revenue product of labour', 'Supply of labour', 'Total revenue curve'], answer: 1, explain: 'Firms hire workers up to where the extra revenue a worker generates (MRP) equals the wage.' },
      { q: 'Which would shift the supply of nurses to the left?', options: ['A rise in nurses’ wages', 'Higher wages in alternative occupations', 'An increase in demand for healthcare', 'Lower training costs'], answer: 1, explain: 'Better-paid alternatives draw people away, so fewer will work as nurses at each wage.' },
      { q: 'Why is labour described as a derived demand?', options: ['It is derived from the wage rate', 'It depends on demand for the goods and services labour produces', 'Workers derive utility from work', 'It is set by the government'], answer: 1, explain: 'Firms want workers only because consumers want the output they produce.' },
    ],
  },

  // ─────────────────────────────────────────────── Minimum wage
  {
    id: 'minimum-wage',
    title: 'National minimum wage in a competitive market',
    topics: ['3.5.3', '1.4.1'],
    summary: 'A minimum wage set above the equilibrium wage raises pay for those in work but can create an excess supply of labour (unemployment) in a competitive labour market.',
    xLabel: 'Quantity of labour',
    yLabel: 'Wage rate',
    elements: [
      { key: 'D', kind: 'curve', points: [[5, 86], [88, 19.6]], label: 'D = MRP', tone: 'demand' },
      { key: 'S', kind: 'curve', points: [[5, 14], [88, 80.4]], label: 'S', tone: 'supply' },
      { key: 'E', kind: 'point', at: [50, 50], label: 'E' },
      { key: 'gE', kind: 'guide', at: [50, 50], xTick: 'L₁', yTick: 'W₁' },
      { key: 'NMW', kind: 'curve', points: [[0, 65], [86, 65]], label: 'NMW', tone: 'highlight', dashed: true },
      { key: 'pd', kind: 'point', at: [31.25, 65], tone: 'demand' },
      { key: 'ps', kind: 'point', at: [68.75, 65], tone: 'supply' },
      { key: 'gd', kind: 'guide', at: [31.25, 65], xTick: 'Ld' },
      { key: 'gs', kind: 'guide', at: [68.75, 65], xTick: 'Ls' },
      { key: 'unemp', kind: 'arrow', from: [32, 72], to: [68, 72], label: 'unemployment', tone: 'loss' },
      { key: 'gain', kind: 'area', points: [[0, 50], [31.25, 50], [31.25, 65], [0, 65]], label: 'Higher pay', labelPos: [15.6, 57.5], tone: 'gain' },
      { key: 'lost', kind: 'arrow', from: [49.5, 8], to: [32, 8], label: 'jobs lost', tone: 'loss' },
    ],
    steps: [
      { title: 'Free-market wage', text: 'Without intervention the labour market for low-skilled workers clears at wage W₁ and employment L₁.', show: ['D', 'S', 'E', 'gE'] },
      { title: 'Minimum wage imposed', text: 'The government sets a national minimum wage above W₁. It is illegal to pay less. (A minimum wage below W₁ would have no effect.)', show: ['D', 'S', 'E', 'gE', 'NMW'], highlight: ['NMW'] },
      { title: 'Excess supply of labour', text: 'At the higher wage firms demand only Ld workers (a contraction along MRP), while Ls people want to work (an extension of supply). The gap Ls − Ld is unemployment. Employment falls from L₁ to Ld.', show: ['D', 'S', 'gE', 'NMW', 'pd', 'ps', 'gd', 'gs', 'unemp', 'lost'], highlight: ['unemp'] },
      { title: 'Winners and losers', text: 'Workers who keep their jobs earn more, reducing in-work poverty and inequality and possibly raising motivation and productivity. But some lose their jobs, and firms face higher costs that may be passed on as higher prices or lead to substitution of capital for labour.', show: ['D', 'S', 'gE', 'NMW', 'pd', 'ps', 'gd', 'gs', 'gain', 'lost'], highlight: ['gain'] },
      { title: 'Evaluation', text: 'The size of any job losses depends on the wage elasticity of demand for labour and how far the NMW is above equilibrium. UK evidence since 1999 shows little effect on employment. In monopsony labour markets a minimum wage can raise both wages and employment. Higher pay can also boost AD via consumer spending.', show: ['D', 'S', 'gE', 'NMW', 'pd', 'ps', 'gd', 'gs', 'unemp', 'gain'] },
    ],
    explanations: [
      { title: 'Elasticity matters', text: 'If demand for labour is wage inelastic (labour hard to replace, firms with pricing power), the NMW causes few job losses. If elastic, unemployment rises more.' },
      { title: 'Efficiency wage effects', text: 'Higher pay can reduce staff turnover and raise productivity, shifting MRP right and offsetting job losses.' },
    ],
    quiz: [
      { q: 'In a competitive labour market, a minimum wage above equilibrium causes…', options: ['Excess demand for labour', 'Excess supply of labour', 'No change', 'Higher employment'], answer: 1, explain: 'At the higher wage more people want to work but firms want to hire fewer, creating unemployment.' },
      { q: 'Unemployment caused by the NMW will be smaller when demand for labour is…', options: ['Wage elastic', 'Wage inelastic', 'Perfectly elastic', 'Shifting left'], answer: 1, explain: 'Inelastic demand means employment falls little as the wage rises.' },
      { q: 'Which group is most likely to lose from a large rise in the minimum wage?', options: ['Low-paid workers who keep their jobs', 'Low-skilled workers who lose their jobs', 'The government via higher tax revenue', 'Highly skilled workers'], answer: 1, explain: 'Workers whose MRP is below the new wage are no longer profitable to employ.' },
    ],
  },

  // ─────────────────────────────────────────────── Monopsony
  {
    id: 'monopsony',
    title: 'Monopsony in the labour market',
    topics: ['3.4.6', '3.5.3'],
    summary: 'A monopsony employer must raise the wage for all workers to hire one more, so the marginal cost of labour (MCL) lies above the average cost (ALS). It hires fewer workers at a lower wage than a competitive market.',
    xLabel: 'Quantity of labour',
    yLabel: 'Wage rate',
    elements: [
      { key: 'ALS', kind: 'curve', points: [[0, 10], [90, 64]], label: 'ALS = S', tone: 'supply' },
      { key: 'MCL', kind: 'curve', points: [[0, 10], [66.67, 90]], label: 'MCL', tone: 'cost' },
      { key: 'MRP', kind: 'curve', points: [[5, 86], [88, 19.6]], label: 'MRP', tone: 'demand' },
      { key: 'X', kind: 'point', at: [40, 58], label: 'MCL = MRP', tone: 'cost' },
      { key: 'Wm', kind: 'point', at: [40, 34] },
      { key: 'g1', kind: 'guide', at: [40, 34], xTick: 'L₁', yTick: 'W₁' },
      { key: 'drop', kind: 'arrow', from: [40, 57], to: [40, 35.5], tone: 'highlight' },
      { key: 'Ec', kind: 'point', at: [57.14, 44.29], tone: 'gain' },
      { key: 'g2', kind: 'guide', at: [57.14, 44.29], xTick: 'L₂', yTick: 'W₂' },
      { key: 'dwl', kind: 'area', points: [[40, 34], [40, 58], [57.14, 44.29]], label: 'DWL', labelPos: [46, 45.5], tone: 'loss' },
      { key: 'NMW', kind: 'curve', points: [[0, 44.29], [57.14, 44.29]], tone: 'highlight', dashed: true },
      { key: 'nmwT', kind: 'text', at: [3, 47], text: 'NMW', anchor: 'start', tone: 'highlight' },
    ],
    steps: [
      { title: 'Supply and MRP', text: 'A monopsony is a sole (or dominant) buyer of labour — e.g. a large employer in a small town, or the NHS for some medical staff. It faces the upward-sloping market supply of labour, which is its average cost of labour (ALS). Demand is the MRP of labour.', show: ['ALS', 'MRP'] },
      { title: 'Marginal cost of labour', text: 'To attract one more worker the monopsonist must raise the wage — and pay that higher wage to all existing workers too. So the marginal cost of labour exceeds the wage: MCL lies above ALS (with twice its slope for a linear supply curve).', show: ['ALS', 'MRP', 'MCL'], highlight: ['MCL'] },
      { title: 'Employment and wage', text: 'The profit-maximising monopsonist hires where MCL = MRP, at L₁. But it only needs to pay the wage on the supply curve for L₁ workers: W₁, read down to the ALS. Workers are paid well below their MRP.', show: ['ALS', 'MRP', 'MCL', 'X', 'Wm', 'g1', 'drop'], highlight: ['Wm', 'drop'] },
      { title: 'Compared with a competitive market', text: 'A competitive market would settle where ALS = MRP: higher wage W₂ and higher employment L₂. Monopsony reduces both wages and jobs, creating a deadweight welfare loss and transferring surplus from workers to the employer.', show: ['ALS', 'MRP', 'MCL', 'X', 'Wm', 'g1', 'Ec', 'g2', 'dwl'], highlight: ['dwl', 'Ec'] },
      { title: 'Minimum wage or unions', text: 'A minimum wage (or trade union) setting the wage at W₂ makes the MCL horizontal at W₂ up to the supply curve: hiring an extra worker no longer raises existing workers’ pay. The firm now hires L₂ — both wages and employment rise. Evaluation: if set above W₂, employment falls again; employers in reality rarely have complete monopsony power.', show: ['ALS', 'MRP', 'MCL', 'Ec', 'g2', 'g1', 'NMW', 'nmwT'], highlight: ['NMW', 'Ec'] },
    ],
    explanations: [
      { title: 'Why MCL > wage', text: 'Example: 10 workers at £10 = £100; to hire an 11th the wage must rise to £10.50 for all, total £115.50. The marginal cost of the 11th worker is £15.50, not £10.50.' },
      { title: 'Monopsony in product markets', text: 'Large buyers such as supermarkets can use monopsony power to force down prices paid to suppliers such as farmers.' },
    ],
    quiz: [
      { q: 'A monopsonist employs workers up to the point where…', options: ['ALS = MRP', 'MCL = MRP', 'Wage = MCL', 'MCL = ALS'], answer: 1, explain: 'The cost of hiring an extra worker (MCL) must equal the revenue that worker generates (MRP).' },
      { q: 'The wage paid by a monopsonist is read from…', options: ['The MCL curve', 'The MRP curve', 'The supply (ALS) curve at the chosen employment', 'The point where MRP = ALS'], answer: 2, explain: 'The employer pays the lowest wage that will attract L₁ workers, which is on the supply curve.' },
      { q: 'A minimum wage set at the competitive wage in a monopsony market will…', options: ['Reduce employment', 'Increase both employment and the wage', 'Have no effect', 'Increase the wage but reduce employment'], answer: 1, explain: 'It removes the monopsonist’s incentive to restrict hiring, so employment rises to L₂ at wage W₂.' },
    ],
  },

  // ─────────────────────────────────────────────── Exchange rate
  {
    id: 'exchange-rate',
    title: 'Floating exchange rate: appreciation and depreciation',
    topics: ['4.1.8', '4.1.9'],
    summary: 'In a floating system the value of the pound is set by the demand for and supply of sterling on the foreign exchange market.',
    xLabel: 'Quantity of £',
    yLabel: 'Exchange rate ($ per £)',
    elements: [
      { key: 'S1', kind: 'curve', points: [[10, 10], [88, 88]], label: 'S£', tone: 'supply' },
      { key: 'D1', kind: 'curve', points: [[12, 88], [90, 10]], label: 'D£', tone: 'demand' },
      { key: 'E1', kind: 'point', at: [50, 50], label: 'E₁' },
      { key: 'g1', kind: 'guide', at: [50, 50], xTick: 'Q₁', yTick: 'ER₁' },
      { key: 'D2', kind: 'curve', points: [[26, 90], [92, 24]], label: 'D£₂', tone: 'gain' },
      { key: 'shD', kind: 'arrow', from: [66, 34], to: [75, 43], tone: 'highlight' },
      { key: 'E2', kind: 'point', at: [58, 58], label: 'E₂' },
      { key: 'g2', kind: 'guide', at: [58, 58], xTick: 'Q₂', yTick: 'ER₂' },
      { key: 'S2', kind: 'curve', points: [[20, 4], [92, 76]], label: 'S£₂', tone: 'loss' },
      { key: 'shS', kind: 'arrow', from: [70, 70], to: [79, 61], tone: 'highlight' },
      { key: 'E3', kind: 'point', at: [58, 42], label: 'E₃' },
      { key: 'g3', kind: 'guide', at: [58, 42], xTick: 'Q₂', yTick: 'ER₃' },
    ],
    steps: [
      { title: 'The market for sterling', text: 'Demand for £ comes from foreigners buying UK exports, investing in the UK or holding sterling (hot money). Supply of £ comes from UK residents buying imports or investing abroad, who must sell £ for foreign currency. The exchange rate settles at ER₁ dollars per pound.', show: ['S1', 'D1', 'E1', 'g1'] },
      { title: 'Demand for £ rises', text: 'The Bank of England raises interest rates. Saving in UK banks becomes more attractive, so hot money flows in and demand for sterling shifts right to D£₂. Rising UK exports or inward FDI would have the same effect.', show: ['S1', 'D1', 'E1', 'g1', 'D2', 'shD'], highlight: ['D2'] },
      { title: 'Appreciation', text: 'The pound appreciates to ER₂. UK exports become dearer in foreign currency and imports cheaper (SPICED: Strong Pound, Imports Cheap, Exports Dear). This lowers inflation but may worsen the current account and reduce AD.', show: ['S1', 'D1', 'g1', 'D2', 'E2', 'g2'], highlight: ['E2'] },
      { title: 'Depreciation', text: 'Alternatively, if UK residents buy more imports or move money abroad (e.g. after an interest rate cut), the supply of sterling shifts right to S£₂ and the pound depreciates to ER₃. Exports become more competitive, imports dearer — boosting AD but adding imported inflation.', show: ['S1', 'D1', 'g1', 'S2', 'shS', 'E3', 'g3'], highlight: ['S2', 'E3'] },
      { title: 'Evaluation', text: 'Whether a depreciation improves the current account depends on the price elasticities of exports and imports (Marshall–Lerner condition: PEDx + PEDm > 1). In the short run demand is inelastic, so the current account may first worsen before improving — the J-curve effect. Competitiveness also depends on quality, productivity and non-price factors.', show: ['S1', 'D1', 'D2', 'S2', 'E1', 'E2', 'E3', 'g1', 'g2', 'g3'] },
    ],
    explanations: [
      { title: 'Floating vs fixed', text: 'In a floating system market forces set the rate. In a fixed system the central bank buys or sells its currency (using reserves) or changes interest rates to keep the rate at a target.' },
      { title: 'Speculation', text: 'If traders expect the pound to rise, they buy sterling now, increasing demand and causing the appreciation they expected (self-fulfilling expectations).' },
    ],
    quiz: [
      { q: 'Which would cause the pound to appreciate?', options: ['A cut in UK interest rates', 'Higher UK spending on imports', 'An increase in demand for UK exports', 'UK firms investing abroad'], answer: 2, explain: 'Foreigners need pounds to pay for UK exports, so demand for sterling rises.' },
      { q: 'An appreciation of the pound is likely to…', options: ['Raise UK inflation', 'Make UK exports cheaper abroad', 'Make imports cheaper in the UK', 'Increase UK net exports'], answer: 2, explain: 'Each pound buys more foreign currency, so imported goods cost fewer pounds.' },
      { q: 'The J-curve suggests that after a depreciation the current account…', options: ['Improves immediately', 'Worsens first, then improves', 'Never improves', 'Is unaffected'], answer: 1, explain: 'In the short run trade volumes are slow to respond (inelastic), so the higher import bill dominates; later volumes adjust.' },
    ],
  },

  // ─────────────────────────────────────────────── Tariff
  {
    id: 'tariff',
    title: 'Tariff: effects on a domestic market',
    topics: ['4.1.6'],
    summary: 'A tariff raises the domestic price of imports above the world price, increasing domestic production, reducing consumption and imports, raising government revenue and creating deadweight losses.',
    xLabel: 'Quantity',
    yLabel: 'Price',
    elements: [
      { key: 'D', kind: 'curve', points: [[10, 90], [92, 8]], label: 'Dd', tone: 'demand' },
      { key: 'S', kind: 'curve', points: [[5, 5], [88, 88]], label: 'Sd', tone: 'supply' },
      { key: 'Ee', kind: 'point', at: [50, 50], label: 'E' },
      { key: 'gE', kind: 'guide', at: [50, 50], yTick: 'Pe' },
      { key: 'Sw', kind: 'curve', points: [[0, 20], [92, 20]], label: 'Sw', tone: 'neutral' },
      { key: 'Swt', kind: 'curve', points: [[0, 35], [92, 35]], label: 'Sw+t', tone: 'cost' },
      { key: 'g1', kind: 'guide', at: [20, 20], xTick: 'Q₁', yTick: 'Pw' },
      { key: 'g4', kind: 'guide', at: [80, 20], xTick: 'Q₄' },
      { key: 'g2', kind: 'guide', at: [35, 35], xTick: 'Q₂', yTick: 'Pw+t' },
      { key: 'g3', kind: 'guide', at: [65, 35], xTick: 'Q₃' },
      { key: 'imp1', kind: 'arrow', from: [20.5, 12], to: [79.5, 12], label: 'imports', tone: 'highlight' },
      { key: 'imp2', kind: 'arrow', from: [35.5, 27], to: [64.5, 27], label: 'imports', tone: 'highlight' },
      { key: 'csl', kind: 'area', points: [[0, 20], [80, 20], [65, 35], [0, 35]], label: 'Loss of consumer surplus', labelPos: [38, 27.5], tone: 'loss' },
      { key: 'psg', kind: 'area', points: [[0, 20], [20, 20], [35, 35], [0, 35]], label: 'PS gain', labelPos: [13, 27.5], tone: 'supply' },
      { key: 'rev', kind: 'area', points: [[35, 20], [65, 20], [65, 35], [35, 35]], label: 'Revenue', labelPos: [50, 27.5], tone: 'cost' },
      { key: 'dw1', kind: 'area', points: [[20, 20], [35, 35], [35, 20]], label: 'DWL', labelPos: [30.5, 23.5], tone: 'loss' },
      { key: 'dw2', kind: 'area', points: [[65, 20], [65, 35], [80, 20]], label: 'DWL', labelPos: [69.5, 23.5], tone: 'loss' },
    ],
    steps: [
      { title: 'Closed economy', text: 'Without trade the domestic market clears where domestic demand (Dd) meets domestic supply (Sd), at price Pe.', show: ['D', 'S', 'Ee', 'gE'] },
      { title: 'Free trade at the world price', text: 'The country can import unlimited quantities at the world price Pw (world supply Sw is perfectly elastic). Domestic firms supply only Q₁, consumers buy Q₄, and the gap Q₄ − Q₁ is imported. Consumers gain from lower prices and more choice.', show: ['D', 'S', 'Sw', 'g1', 'g4', 'imp1'], highlight: ['Sw', 'imp1'] },
      { title: 'A tariff is imposed', text: 'A tariff (tax on imports) raises the domestic price to Pw + t. Domestic production rises to Q₂ (an extension of domestic supply), consumption falls to Q₃, and imports shrink to Q₃ − Q₂.', show: ['D', 'S', 'Sw', 'Swt', 'g1', 'g4', 'g2', 'g3', 'imp2'], highlight: ['Swt', 'imp2'] },
      { title: 'Consumers lose', text: 'Consumers pay more and buy less: consumer surplus falls by the whole area between Pw and Pw + t up to the demand curve.', show: ['D', 'S', 'Sw', 'Swt', 'g1', 'g4', 'g2', 'g3', 'csl'], highlight: ['csl'] },
      { title: 'Where the loss goes', text: 'Part of the consumer loss goes to domestic producers (PS gain) and part to the government as tariff revenue (tariff × imports). The two triangles are deadweight losses: the left from inefficient domestic firms replacing cheaper imports, the right from consumers no longer buying units they valued above the world price.', show: ['D', 'S', 'Sw', 'Swt', 'g1', 'g4', 'g2', 'g3', 'psg', 'rev', 'dw1', 'dw2'], highlight: ['dw1', 'dw2'] },
      { title: 'Evaluation', text: 'Tariffs may protect infant industries, strategic sectors or jobs, and correct dumping. But they raise prices (often regressively), protect inefficient producers, distort comparative advantage and risk retaliation — trade wars that harm exporters. The size of the effects depends on the elasticities of domestic demand and supply.', show: ['D', 'S', 'Sw', 'Swt', 'g1', 'g4', 'g2', 'g3', 'psg', 'rev', 'dw1', 'dw2'] },
    ],
    explanations: [
      { title: 'Why Sw is horizontal', text: 'The country is assumed to be a small buyer on world markets, so it can import as much as it wants without affecting the world price.' },
      { title: 'Other protectionist tools', text: 'Quotas, export subsidies, non-tariff barriers (regulations, standards) and domestic subsidies have similar aims; quotas raise price without generating government revenue.' },
      { title: 'Net welfare effect', text: 'Net loss to society = consumer surplus lost − producer surplus gained − tariff revenue = the two deadweight triangles.' },
    ],
    quiz: [
      { q: 'After a tariff is imposed, the quantity of imports becomes…', options: ['Q₄ − Q₁', 'Q₃ − Q₂', 'Q₂ − Q₁', 'Q₄ − Q₃'], answer: 1, explain: 'At the higher price domestic demand is Q₃ and domestic supply is Q₂, so imports are the gap between them.' },
      { q: 'Government tariff revenue equals…', options: ['Tariff per unit × Q₄', 'Tariff per unit × (Q₃ − Q₂)', '(Pw + t) × Q₃', 'The two deadweight loss triangles'], answer: 1, explain: 'The tariff is paid only on imported units.' },
      { q: 'Who gains from a tariff?', options: ['Domestic consumers', 'Foreign exporters', 'Domestic producers and the government', 'Nobody'], answer: 2, explain: 'Domestic firms sell more at a higher price, and the government collects revenue — but consumers lose more than these gains combined.' },
    ],
  },
];
