import type { TopicContent } from '../types';

// Theme 1, sections 1.3 (Market failure) and 1.4 (Government intervention)

const t131: TopicContent = {
  code: '1.3.1',
  specOutcomes: [
    { ref: 'a', text: 'Explain what market failure means: a free market allocates resources inefficiently, so society’s welfare is not maximised.' },
    { ref: 'b', text: 'Identify and explain the three main types of market failure in this section: externalities, the under-provision (or non-provision) of public goods, and information gaps.' },
  ],
  summary:
    'Market failure occurs when the price mechanism, left to itself, leads to an inefficient allocation of resources so that society’s welfare is not maximised. The three types studied in Theme 1 are externalities, the under-provision of public goods and information gaps.',
  knowledge: {
    notes: {
      simple: `In a free market, prices act as signals that tell producers what to make and consumers what to buy. Most of the time this works well. **Market failure** happens when the market gets the answer “wrong”: too much of something is produced (like pollution-heavy goods), too little is produced (like education or vaccinations), or something useful is not produced at all (like street lighting).

There are three main types to learn:
1. **Externalities** – effects on third parties that are not reflected in the price.
2. **Public goods** – goods that private firms will not supply because people can use them without paying.
3. **Information gaps** – when buyers or sellers do not have the full facts, so they make poor choices.

When markets fail, there may be a case for the government to step in.`,
      standard: `**Market failure** is a situation in which the free market mechanism leads to a misallocation of resources, so that the outcome is not allocatively efficient and community (social) surplus is not maximised. In a perfectly working market, the price signal ensures that the marginal social benefit (MSB) of the last unit equals its marginal social cost (MSC). Market failure means this condition is not met: either the wrong quantity is produced, or the market is missing entirely.

Economists distinguish **complete market failure** (a “missing market”, where no market exists at all, as with pure public goods such as national defence) from **partial market failure** (where a market exists but the price or quantity is wrong, as with demerit goods being over-consumed).

The Edexcel specification identifies three types in Theme 1:
- **Externalities**: costs or benefits to third parties not involved in the transaction. Negative externalities (e.g. pollution from production) lead to over-production; positive externalities (e.g. vaccinations, education) lead to under-consumption because the market ignores the external benefits.
- **Under-provision of public goods**: goods that are non-rival and non-excludable suffer from the free rider problem, so private firms cannot charge for them and they are under-provided or not provided at all.
- **Information gaps**: where economic agents lack full or accurate information, or where one party knows more than the other (asymmetric information). Consumers may over-consume harmful goods or under-consume beneficial ones because they misjudge private costs and benefits.

In each case the price mechanism’s signalling, incentive and rationing functions break down. Market failure provides the main economic justification for government intervention (1.4.1), although intervention can itself fail (1.4.2). Theme 3 adds further sources of market failure, such as monopoly power and labour market immobility.`,
      advanced: `Market failure is defined relative to a benchmark of allocative efficiency (P = MC, or MSB = MSC), which itself rests on strong assumptions: perfect information, no externalities, rational agents and competitive markets. In reality almost every market departs from this ideal, so the important question is not whether a market fails but by how much, and whether intervention can improve the outcome at a reasonable cost.

The categories also overlap. Merit goods such as education involve both positive externalities and information gaps (people underestimate the private long-term benefits). Climate change is a negative externality on a global scale, made worse by information problems and a free rider problem between countries. Coase argued that externalities arise from poorly defined property rights, and that bargaining could solve them where transaction costs are low, which suggests that “market failure” is sometimes really a failure of legal institutions.

Behavioural economics adds a further dimension: even with full information, people may make choices that do not maximise their own welfare because of bounded rationality, present bias or habit. Finally, the size of the welfare loss matters: a small market failure may not justify intervention if administrative costs and the risk of government failure are larger than the potential gain.`,
    },
    definitions: [
      { term: 'Market failure', definition: 'When the free market mechanism leads to a misallocation of resources, so that the outcome is not allocatively efficient and society’s welfare is not maximised.' },
      { term: 'Complete market failure', definition: 'When a market does not exist at all and a good or service is not supplied (a “missing market”), e.g. pure public goods.' },
      { term: 'Partial market failure', definition: 'When a market exists but produces the wrong quantity or price, e.g. over-consumption of demerit goods.' },
      { term: 'Externality', definition: 'A cost or benefit to a third party, not involved in the economic transaction, which is not reflected in the market price.' },
      { term: 'Public good', definition: 'A good that is non-rival and non-excludable, and which is therefore under-provided or not provided by the free market.' },
      { term: 'Information gap', definition: 'A situation where economic agents do not have full or accurate information to make rational decisions, leading to a misallocation of resources.' },
      { term: 'Allocative efficiency', definition: 'When resources are allocated in line with consumers’ preferences, so that the marginal social benefit of the last unit equals its marginal social cost (P = MC in a market without externalities).' },
    ],
    theories: [
      { name: 'Allocative efficiency benchmark', explanation: 'A free market maximises welfare only when MSB = MSC. Market failure is identified by comparing the market outcome with this social optimum.' },
      { name: 'Coase theorem (extension)', explanation: 'If property rights are clearly defined and transaction costs are low, private bargaining can correct externalities without government. In practice, many parties and high transaction costs prevent this.' },
      { name: 'Merit and demerit goods', explanation: 'Goods that are under- or over-consumed in a free market because of information gaps and externalities; often used as illustrations of market failure.' },
    ],
    equations: [
      { name: 'Social optimum condition', formula: 'MSB = MSC', notes: 'Allocative efficiency for society. Market failure exists when the market quantity is where MPB = MPC but this differs from where MSB = MSC.' },
      { name: 'Marginal social cost', formula: 'MSC = MPC + MEC', notes: 'Marginal external cost is added to the private cost.' },
      { name: 'Marginal social benefit', formula: 'MSB = MPB + MEB', notes: 'Marginal external benefit is added to the private benefit.' },
    ],
    assumptions: [
      'The benchmark for efficiency is allocative efficiency (MSB = MSC).',
      'Consumers and producers act in their own self-interest and consider only private costs and benefits.',
      'External costs and benefits can, at least in principle, be identified and valued.',
      'Other things remain equal (ceteris paribus) when comparing the market outcome with the social optimum.',
    ],
  },
  understanding: {
    explanation: {
      simple: `Markets fail because buyers and sellers only think about themselves. A factory owner thinks about wages and materials, not the smoke that harms people nearby, so too much is produced. A student deciding whether to stay in education may not realise how much it will raise their future pay, and does not count the benefits to society, so too little is consumed. A firm will not build a lighthouse because ships could use the light without paying. In each case the price does not send the right signal, so resources go to the wrong places.`,
      standard: `The price mechanism allocates resources through three functions: **signalling** (prices show where resources are wanted), **incentive** (higher prices encourage more supply) and **rationing** (prices ration scarce goods). Market failure happens when these functions are distorted.

With **externalities**, prices reflect only private costs and benefits. With a negative production externality, MPC < MSC, so the market price is too low and output too high. With a positive consumption externality, MPB < MSB, so output is too low.

With **public goods**, non-excludability means producers cannot stop non-payers from benefiting, so consumers have an incentive to free ride. Effective demand does not reveal the true value people place on the good, so firms cannot make a profit and the market is missing.

With **information gaps**, agents misjudge the costs or benefits of their choices. Consumers may over-estimate the benefits of a demerit good or under-estimate the benefits of a merit good. With asymmetric information, the better-informed party can exploit the other, and in extreme cases markets may shrink or collapse (adverse selection).`,
      advanced: `Identifying the type of market failure matters because it determines the most appropriate remedy. Externalities call for policies that internalise the external effect (taxes, subsidies, tradable permits, regulation). Public goods may require state provision financed through taxation. Information gaps may be tackled most cheaply through information provision or regulation of labelling and advertising. Using the wrong tool can make things worse: for example, a tax on a good where demand is price inelastic because of addiction may raise revenue but barely reduce consumption. Strong answers also recognise that market failure is often a matter of degree and that the social optimum is difficult to identify precisely in practice.`,
    },
    steps: [
      'Start from the idea that a free market reaches equilibrium where private benefits equal private costs (MPB = MPC).',
      'Recognise that society’s welfare is maximised where social benefits equal social costs (MSB = MSC).',
      'Identify why private and social values differ: external costs or benefits, inability to exclude non-payers, or missing/incorrect information.',
      'Show that the market quantity is therefore too high, too low, or zero compared with the social optimum.',
      'Conclude that resources are misallocated and there is a welfare loss to society.',
      'Consider whether government intervention could improve the outcome, and at what cost.',
    ],
    examples: [
      { title: 'Climate change and carbon emissions', body: 'Burning fossil fuels imposes external costs on third parties across the world, including future generations, that are not reflected in the price of energy. This is often described as the largest example of a negative externality.', kind: 'real-world' },
      { title: 'Street lighting', body: 'Once a street light is installed it lights the road for everyone, and it is impractical to exclude people who have not paid. Private firms therefore have no incentive to supply it, so it is usually provided by local authorities.', kind: 'real-world' },
      { title: 'Second-hand cars', body: 'Sellers of used cars usually know more about a car’s condition than buyers do. This asymmetric information can lead buyers to pay too much for poor-quality cars or to avoid the market altogether.', kind: 'real-world' },
      { title: 'Hypothetical town factory', body: 'Imagine a factory produces 1,000 units where MPB = MPC, but because of the pollution it emits, the socially optimal output is only 700 units. The 300 extra units are over-production that reduces society’s welfare. (Figures are illustrative.)', kind: 'illustrative' },
    ],
    diagrams: ['negative-externality', 'positive-externality'],
  },
  analysis: {
    chains: [
      {
        title: 'Negative externality → over-production',
        steps: [
          'A chemical firm considers only its private costs (labour, materials, energy).',
          'It ignores the external cost of pollution on local residents and the environment.',
          'Its supply curve reflects MPC, which lies below MSC.',
          'The market price is lower and output higher than the social optimum (MSB = MSC).',
          'Units are produced where MSC exceeds MSB, creating a welfare loss and a misallocation of resources.',
        ],
      },
      {
        title: 'Public good → missing market',
        steps: [
          'National defence is non-excludable: once provided, everyone in the country is protected.',
          'Each individual has an incentive to free ride and not reveal their willingness to pay.',
          'Private firms cannot collect enough revenue to cover costs, so they do not supply it.',
          'The market is missing even though society places a high value on defence.',
          'This complete market failure justifies state provision financed by taxation.',
        ],
      },
      {
        title: 'Information gap → under-consumption of a merit good',
        steps: [
          'Young people may underestimate the future private benefits of staying in education (higher earnings, better health).',
          'Their perceived MPB is lower than their true MPB.',
          'Demand for education is lower than it would be with full information.',
          'Consumption is below the social optimum, which is also above the private optimum because of external benefits.',
          'Human capital and long-run productivity are lower than they could be, affecting economic growth (2.5).',
        ],
      },
    ],
    shortVsLongRun: 'In the short run, the effects of market failure may seem small, for example a little extra pollution or slightly lower participation in education. In the long run they accumulate: carbon emissions build up in the atmosphere, under-investment in human capital reduces productivity and growth, and missing public goods such as infrastructure constrain the economy’s productive potential. Some market failures may also be self-correcting over time as information improves (e.g. online reviews reduce information gaps), while others, such as climate change, become more severe and harder to reverse.',
    microMacroLinks: [
      'Links to 1.2.7 the price mechanism: market failure occurs when the signalling, incentive and rationing functions of price do not lead to an efficient allocation.',
      'Links to 2.5.1 and 2.5.4 economic growth: under-provision of education, training and infrastructure (positive externalities and public goods) limits long-run growth and its sustainability.',
      'Links to 3.4.5 monopoly: Theme 3 adds market power as a further source of market failure, as monopolists restrict output and raise price above MC.',
      'Links to 3.5.3 labour markets: occupational and geographical immobility of labour are labour market failures studied later.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Degree of failure', body: 'Almost all markets fail to some extent. The key judgement is whether the welfare loss is large enough to justify intervention, given that intervention has costs and risks.' },
      { title: 'Measurement problems', body: 'External costs and benefits, and the value of public goods, are very hard to measure in money terms, so it is difficult to know the size of the market failure or the socially optimal output.' },
      { title: 'Overlap between types', body: 'Many real-world cases combine several failures. Tobacco involves negative externalities (passive smoking), information gaps (underestimating health risks) and addiction, so a single remedy may not be enough.' },
      { title: 'Private solutions', body: 'Markets can sometimes correct themselves: warranties, brand reputation and online reviews reduce information gaps, and Coasian bargaining can resolve some externalities if property rights are clear.' },
      { title: 'Risk of government failure', body: 'The existence of market failure is a necessary but not sufficient condition for intervention. If intervention leads to a net welfare loss (1.4.2), the cure may be worse than the disease.' },
    ],
    stakeholders: [
      { group: 'Consumers', impact: 'May over-consume harmful goods or under-consume beneficial ones; may lose out from missing public goods.' },
      { group: 'Producers', impact: 'Gain from not paying for external costs in the short run but may face future regulation or taxation.' },
      { group: 'Third parties', impact: 'Bear external costs (e.g. pollution, noise) or receive external benefits without paying.' },
      { group: 'Government', impact: 'Faces pressure to intervene, raising questions of cost, information and political trade-offs.' },
    ],
    limitations: [
      'The concept relies on allocative efficiency as the benchmark, which ignores equity; a market can be efficient but very unequal.',
      'Valuing external effects and public goods involves value judgements and imprecise estimates.',
      'Theme 1 focuses on three types of failure; others (monopoly power, factor immobility, inequality) also matter.',
    ],
    advanced: 'A top-band answer does not simply state that a market “fails” and that government should therefore intervene. It identifies the specific type of failure, explains the mechanism by which private and social values diverge, and recognises that the welfare loss depends on factors such as the size of the external effect and the elasticities of demand and supply. It then weighs the potential gains from intervention against the risk of government failure and administrative costs, and judges which type of failure is most significant in the given context, often concluding that the most effective response combines several policies targeted at the different failures present.',
  },
  exam: {
    questions: [
      {
        id: '1.3.1-q1',
        question: 'Explain what is meant by market failure. Illustrate your answer with one example.',
        marks: 5,
        commandWord: 'Explain',
        modelAnswer: `Market failure occurs when the free market mechanism leads to a misallocation of resources, so that the allocation is not allocatively efficient and society’s welfare is not maximised (1 mark). In other words, the market produces where marginal private benefit equals marginal private cost, but this is not where marginal social benefit equals marginal social cost (1 mark).

For example, coal-fired power generation creates air pollution, which is an external cost on third parties such as nearby residents (1 mark). Because firms ignore this cost, MPC is below MSC, so electricity from coal is over-produced and under-priced relative to the social optimum (1 mark). This leads to a welfare loss because units are produced where social cost exceeds social benefit (1 mark).`,
        markScheme: [
          '1 mark: definition – misallocation of resources / not allocatively efficient / welfare not maximised.',
          '1 mark: reference to MSB ≠ MSC at market output or social optimum vs market equilibrium.',
          '1 mark: identification of a relevant type (externality, public good, information gap).',
          '1–2 marks: application to a specific example, explaining why output is too high, too low or zero.',
        ],
        examinerTip: 'Link your definition to resource allocation and welfare, not just “the market goes wrong”. Use a precise, named example.',
      },
      {
        id: '1.3.1-q2',
        question: 'Examine two types of market failure that may arise in the market for healthcare.',
        marks: 8,
        commandWord: 'Examine',
        modelAnswer: `**Positive externalities.** Healthcare, especially vaccinations, generates external benefits for third parties. When one person is vaccinated, others are less likely to catch the disease, and a healthier workforce raises productivity and reduces days lost to sickness. In a free market, individuals consider only their marginal private benefit, so MPB lies below MSB. The market equilibrium output, where MPB = MPC, is therefore below the social optimum where MSB = MPC. Healthcare would be under-consumed, creating a welfare loss equal to the triangle between MSB and MPC from the market quantity to the optimum quantity.

**Information gaps.** Patients usually know far less about their condition and the effectiveness of treatments than doctors do – asymmetric information. This can cause misallocation in two directions. Patients may under-consume preventive care because they underestimate future risks, for example not attending screening. Alternatively, in a private system, providers may induce demand by recommending unnecessary treatments, leading to over-consumption. In private insurance markets, the insured know more about their health than insurers, which can cause adverse selection: premiums rise, healthier people drop out and some people become uninsured.

**Evaluation.** The significance of these failures depends on the type of healthcare. For infectious diseases the external benefits are large, while for cosmetic treatments they are minimal. Information gaps may be reduced by regulation of professional standards and published information. In the UK the NHS provides most healthcare free at the point of use, which removes the price barrier but creates its own problems such as waiting lists, showing that intervention does not eliminate misallocation entirely. Overall, positive externalities are probably the more significant failure for public health measures, while information gaps dominate for specialised treatments.`,
        markScheme: [
          'KAA (6 marks): 2 marks for identifying/defining each of two market failures; 1 mark each for applying them to healthcare with developed explanation (e.g. MPB < MSB → under-consumption; asymmetric information → adverse selection or supplier-induced demand).',
          'Accept: positive externalities, information gaps/asymmetric information, merit good argument, public good aspects of public health.',
          'Evaluation (2 marks): e.g. magnitude varies by type of care; private solutions; existing intervention (NHS) changes the context; which failure is most significant.',
        ],
        examinerTip: '8-mark Examine questions need two well-developed points plus evaluation. A diagram for the externality is credited and saves words.',
      },
      {
        id: '1.3.1-q3',
        question: 'Evaluate the extent to which information gaps are the most significant cause of market failure in the market for sugary drinks.',
        marks: 15,
        commandWord: 'Evaluate',
        modelAnswer: `Market failure occurs when the free market leads to a misallocation of resources and society’s welfare is not maximised. Sugary drinks are often treated as a demerit good: they are over-consumed in a free market. The question is whether this over-consumption is mainly due to information gaps or to other failures such as negative externalities.

**Information gaps.** Many consumers do not fully understand the health effects of high sugar intake, such as tooth decay, obesity and type 2 diabetes. They may also underestimate how much sugar a drink contains. As a result, their perceived marginal private benefit is higher than their true marginal private benefit, so demand is higher than it would be with full information. Children and teenagers, who are heavy consumers, are particularly likely to lack information and to focus on immediate enjoyment rather than long-term health. Advertising may further distort perceptions. This leads to over-consumption relative to the social optimum and a misallocation of resources.

**Negative externalities of consumption.** Consumption of sugary drinks also imposes costs on third parties. In the UK, treating diet-related illness falls largely on the NHS, funded by taxpayers. Obesity may also reduce workforce productivity. These external costs mean that MSB is below MPB, so the free market equilibrium output exceeds the social optimum, creating a welfare loss.

**Evaluation.** First, it is difficult to separate the two causes. Information gaps increase the gap between perceived benefits and true private benefits, while externalities create a gap between private and social benefits; both push consumption above the optimum. However, if consumers were fully informed but still chose to drink large quantities, the remaining over-consumption would be due to externalities, suggesting externalities exist independently of information gaps.

Second, behavioural factors such as habit, present bias and the influence of defaults may matter more than a lack of information. Many people know sugar is unhealthy but still consume it, implying that information alone is not the main problem. This is supported by the observation that labelling has existed for years without eliminating over-consumption.

Third, the significance of each cause varies between groups. For children, information gaps are likely to be large; for adults, externalities and behavioural biases may be more important.

Finally, the UK government’s choice of the Soft Drinks Industry Levy (introduced in 2018), a tax on producers rather than just an information campaign, suggests policymakers believe externalities and behaviour, not only information, drive the problem.

**Conclusion.** Information gaps are an important cause of market failure in the market for sugary drinks, particularly for young consumers, but they are probably not the most significant cause overall. Negative externalities imposed on the health service and behavioural biases mean consumption would remain above the social optimum even with perfect information. The most significant cause therefore depends on the consumer group, but a combination of failures is at work, which is why policy has combined taxation, labelling and education.`,
        markScheme: [
          'KAA L3 (7–9): Accurate definition of market failure and information gaps; well-developed chains explaining how information gaps lead to over-consumption; comparison with negative externalities of consumption; diagram may be used; good application to sugary drinks.',
          'KAA L2 (4–6): Some explanation of information gaps and/or externalities with limited chains or application.',
          'KAA L1 (1–3): Definitions or generic points with little application.',
          'Evaluation L3 (5–6): Balanced judgement on which failure is most significant, e.g. separating information from behavioural biases, variation by consumer group, evidence from policy choice; reasoned conclusion.',
          'Evaluation L2 (3–4): Some evaluative comments with partial support.',
          'Evaluation L1 (1–2): Assertion-based evaluation.',
        ],
        examinerTip: '“Extent” questions require a judgement. Compare information gaps against at least one alternative cause and say which matters more and in what circumstances.',
      },
    ],
    examinerAdvice: [
      'Always define market failure in terms of resource misallocation and welfare, not just as a market “not working”.',
      'Name the type of market failure precisely and explain the mechanism – why private and social values differ.',
      'Use the MSB = MSC condition to identify the social optimum and compare it with the market equilibrium.',
      'Recognise that real markets often suffer more than one failure at once, and use this for evaluation.',
    ],
    commonMistakes: [
      'Defining market failure as “when the market collapses” or “when firms make losses”.',
      'Confusing merit goods with public goods – education is excludable and rival, so it is not a public good.',
      'Stating that market failure automatically justifies intervention, ignoring government failure.',
      'Listing types of market failure without explaining how each causes misallocation.',
      'Using vague examples instead of specific markets with clear third parties or information problems.',
    ],
  },
  flashcards: [
    { id: '1.3.1-f1', front: 'Define market failure.', back: 'When the free market leads to a misallocation of resources, so the outcome is not allocatively efficient and welfare is not maximised.' },
    { id: '1.3.1-f2', front: 'Name the three types of market failure in Theme 1.', back: 'Externalities, under-provision of public goods, information gaps.' },
    { id: '1.3.1-f3', front: 'Complete vs partial market failure?', back: 'Complete: market is missing (e.g. public goods). Partial: market exists but wrong quantity/price (e.g. demerit goods).' },
    { id: '1.3.1-f4', front: 'What is the condition for the social optimum?', back: 'MSB = MSC.' },
    { id: '1.3.1-f5', front: 'Why are public goods under-provided?', back: 'Non-excludability creates a free rider problem, so firms cannot charge and make a profit.' },
    { id: '1.3.1-f6', front: 'How does an information gap cause over-consumption?', back: 'Consumers overestimate benefits or underestimate costs (perceived MPB > true MPB), so demand is too high.' },
    { id: '1.3.1-f7', front: 'Diagram reasoning: negative production externality – where is the market output relative to the optimum?', back: 'Market output (MPC = MPB) is greater than the optimum (MSC = MSB) because MSC lies above MPC.' },
    { id: '1.3.1-f8', front: 'Evaluation: does market failure always justify intervention?', back: 'No – intervention is only worthwhile if the gain exceeds its costs and the risk of government failure.' },
  ],
};

const t132: TopicContent = {
  code: '1.3.2',
  specOutcomes: [
    { ref: 'a', text: 'Tell apart private costs, external costs and social costs, recognising that social cost = private cost + external cost.' },
    { ref: 'b', text: 'Tell apart private benefits, external benefits and social benefits, recognising that social benefit = private benefit + external benefit.' },
    { ref: 'c', text: 'Draw and explain a marginal analysis diagram of external costs of production (MPC and MSC), showing the gap between the market equilibrium and the social optimum and shading the welfare loss triangle.' },
    { ref: 'd', text: 'Draw and explain a marginal analysis diagram of external benefits of consumption (MPB and MSB), showing the gap between the market equilibrium and the social optimum and shading the potential welfare gain triangle.' },
    { ref: 'e', text: 'Analyse how externalities, and government attempts to correct them, affect consumers, producers, third parties and the government in a range of real markets.' },
  ],
  summary:
    'Externalities are costs or benefits to third parties that are not reflected in market prices. Because agents ignore them, goods with external costs are over-produced and goods with external benefits are under-consumed, creating welfare losses that government intervention may try to correct.',
  knowledge: {
    notes: {
      simple: `An **externality** is a side effect of producing or consuming something that affects people who are not part of the deal (third parties), and nobody pays or is paid for it.

- **Negative externality (external cost):** e.g. a factory’s smoke harms local residents. The factory does not pay for this harm.
- **Positive externality (external benefit):** e.g. when you get vaccinated, others are less likely to catch the disease.

Costs and benefits add up like this:
- Social cost = private cost + external cost
- Social benefit = private benefit + external benefit

Because people only think about their own (private) costs and benefits, the market makes **too much** of goods with external costs and **too little** of goods with external benefits. The difference between what the market does and what is best for society is shown as a welfare loss triangle on a diagram.`,
      standard: `**Private costs** are the costs borne by the producer or consumer directly involved in a transaction (e.g. a firm’s wages, raw materials, energy). **External costs** are costs imposed on third parties that are not paid for (e.g. pollution, congestion, noise). **Social costs** are the total costs to society: social cost = private cost + external cost.

Similarly, **private benefits** accrue to the consumer or producer (e.g. the satisfaction or higher income from education); **external benefits** accrue to third parties (e.g. a more productive workforce, lower crime); **social benefits** = private benefits + external benefits.

**Negative production externality (marginal analysis).** The supply curve reflects marginal private cost (MPC). Where production creates external costs, marginal social cost (MSC) lies above MPC; the vertical gap is the marginal external cost (MEC). The market equilibrium is where MPC = MPB (demand), giving output Qm and price Pm. The social optimum is where MSC = MSB, at a lower output Q* and higher price P*. Between Q* and Qm, each unit has MSC > MSB, so there is over-production. The **welfare loss** is the triangle between MSC and MSB from Q* to Qm, with its point at the social optimum.

**Positive consumption externality.** Demand reflects marginal private benefit (MPB). With external benefits, marginal social benefit (MSB) lies above MPB; the gap is the marginal external benefit (MEB). The market equilibrium is where MPB = MPC at Qm, but the social optimum is where MSB = MSC at a higher output Q*. Between Qm and Q*, MSB > MSC, so there is under-consumption. The **welfare gain area** – the triangle between MSB and MSC from Qm to Q* – is the gain society would make by moving to the optimum; it is lost while consumption stays at Qm.

Externalities affect **economic agents** differently: consumers, producers, third parties and the government all gain or lose depending on the market and on how the government intervenes (taxes, subsidies, regulation, permits).`,
      advanced: `The standard diagrams assume that external costs and benefits can be measured and valued in money terms, and that MEC is constant or grows steadily with output. In practice, valuing a human life, biodiversity or future climate damage involves contested methods (willingness to pay, discount rates), so the precise position of MSC or MSB is uncertain. This weakens the case for a precise “Pigouvian” tax or subsidy set equal to MEC or MEB at the optimum.

Externalities can also arise on both sides of a market: production externalities (pollution from factories, external benefits from firm training) and consumption externalities (passive smoking, vaccinations). Some have a global and intergenerational dimension, such as greenhouse gas emissions, where third parties are not yet born and lie in other countries, making negotiation and enforcement difficult.

The welfare loss triangle captures only allocative inefficiency at the margin. It ignores distributional effects: those who bear external costs (often lower-income households near busy roads or industrial sites) may differ from those who gain. Finally, the Coase theorem suggests that externalities reflect missing property rights; where few parties are involved and transaction costs are low, bargaining could reach the optimum without government, although this is rare in practice.`,
    },
    definitions: [
      { term: 'Private costs', definition: 'Costs incurred by the individual producer or consumer directly involved in an economic activity.' },
      { term: 'External costs', definition: 'Costs imposed on third parties outside a transaction that are not paid for by the producer or consumer, e.g. pollution.' },
      { term: 'Social costs', definition: 'The total cost of an activity to society: private costs + external costs.' },
      { term: 'Private benefits', definition: 'Benefits received by the individual consumer or producer directly involved in an economic activity.' },
      { term: 'External benefits', definition: 'Benefits received by third parties outside a transaction for which they do not pay, e.g. reduced disease transmission from vaccination.' },
      { term: 'Social benefits', definition: 'The total benefit of an activity to society: private benefits + external benefits.' },
      { term: 'Social optimum', definition: 'The output at which marginal social benefit equals marginal social cost (MSB = MSC), maximising society’s welfare.' },
      { term: 'Welfare loss', definition: 'The loss of social welfare caused by producing at a quantity where MSC ≠ MSB; shown as a triangle between the social curves from the market to the optimum output.' },
    ],
    theories: [
      { name: 'Pigouvian taxation and subsidies', explanation: 'Arthur Pigou argued that a tax equal to the marginal external cost (or a subsidy equal to the marginal external benefit) at the optimum internalises the externality, moving the market to MSB = MSC.' },
      { name: 'Internalising the externality', explanation: 'Making the producer or consumer take account of the external effect in their decision, e.g. through prices, so that private and social values coincide.' },
      { name: 'Coase theorem', explanation: 'With clearly defined property rights and low transaction costs, affected parties can bargain to an efficient outcome regardless of who holds the rights.' },
    ],
    equations: [
      { name: 'Social cost', formula: 'Social cost = private cost + external cost', notes: 'At the margin: MSC = MPC + MEC. MEC is the vertical gap between MSC and MPC.' },
      { name: 'Social benefit', formula: 'Social benefit = private benefit + external benefit', notes: 'At the margin: MSB = MPB + MEB. MEB is the vertical gap between MSB and MPB.' },
      { name: 'Market equilibrium', formula: 'MPB = MPC', notes: 'Where the free market settles, ignoring externalities.' },
      { name: 'Social optimum', formula: 'MSB = MSC', notes: 'Allocatively efficient output for society.' },
      { name: 'Welfare loss triangle area', formula: 'Area = ½ × base × height', notes: 'Base = difference between market and optimal quantity; height = gap between MSC and MSB at the market quantity (for linear curves). Useful for calculation questions.' },
    ],
    assumptions: [
      'Producers and consumers maximise their own private welfare and ignore third-party effects.',
      'External costs and benefits can be measured and expressed in money terms.',
      'Curves are drawn ceteris paribus; for simplicity many diagrams assume no consumption externality when showing a production externality (MPB = MSB), and vice versa.',
      'The social optimum is the appropriate benchmark for welfare.',
    ],
  },
  understanding: {
    explanation: {
      simple: `Picture a busy road. Each driver thinks about fuel and time (private costs), but not the extra congestion and fumes they cause for everyone else (external costs). Because the price of driving does not include these, too many journeys are made. With education it is the reverse: a student thinks about their own future wages, but society also gains from a more skilled, healthier population. Because the student ignores these extra benefits, fewer people study than would be best. On a diagram, the difference between what happens and what would be best shows up as a triangle – the welfare loss.`,
      standard: `**Drawing the negative production externality diagram:** label P (price, costs, benefits) on the vertical axis and Q on the horizontal axis. Draw demand as MPB = MSB (assuming no consumption externality). Draw supply as MPC. Draw MSC above MPC (often diverging, as pollution grows with output). Mark the market equilibrium (Pm, Qm) where MPC = MPB and the social optimum (P*, Q*) where MSC = MSB. Shade the welfare loss triangle: the area between MSC and MSB from Q* to Qm, with the apex at the social optimum. Explain that for each unit beyond Q*, the cost to society exceeds the benefit.

**Drawing the positive consumption externality diagram:** draw supply as MPC = MSC. Draw demand as MPB, and MSB above it. The market equilibrium is at MPB = MPC (Qm); the social optimum is at MSB = MSC (Q*), with Q* > Qm. Shade the triangle between MSB and MSC from Qm to Q* – the welfare gain that would be achieved by increasing consumption to Q* (equivalently the welfare currently lost by under-consumption).

**Why it happens:** agents respond to the private price signal. Because the external effect is not priced, it does not alter their incentives, so the market quantity differs from the social optimum. Government can internalise the externality through taxes or subsidies, or use regulation, permits or information.`,
      advanced: `The welfare triangles are a static, partial-equilibrium simplification. In reality, MEC may be non-linear (e.g. pollution harmless at low levels but damaging above a threshold), so even small over-production can be very costly, and the optimal level of pollution is rarely zero. The diagrams also do not show stock externalities, such as accumulated greenhouse gases, where damage depends on past as well as current output. Finally, externalities and government responses create winners and losers: a tax to correct the market raises prices for consumers, cuts producer surplus, generates revenue and benefits third parties, so the policy choice involves equity as well as efficiency.`,
    },
    steps: [
      'Identify the third party and whether they bear a cost or receive a benefit.',
      'Decide whether it is a production externality (shifts MSC away from MPC) or a consumption externality (shifts MSB away from MPB).',
      'Locate the market equilibrium where MPB = MPC: the quantity the free market produces.',
      'Locate the social optimum where MSB = MSC.',
      'Compare the two quantities: over-production with external costs, under-consumption with external benefits.',
      'Shade and explain the welfare loss/gain triangle, with its apex at the social optimum.',
      'Analyse the impact on consumers, producers, third parties and government, and possible interventions.',
    ],
    examples: [
      { title: 'Congestion and pollution from road traffic', body: 'Drivers impose external costs of congestion, air pollution and noise on others. London has used a congestion charge since 2003 and an Ultra Low Emission Zone (ULEZ) to try to internalise some of these costs.', kind: 'real-world' },
      { title: 'Vaccination', body: 'Vaccinations create external benefits by reducing transmission to others, contributing to herd immunity. In the UK many vaccinations are provided free by the NHS, reflecting their positive externalities.', kind: 'real-world' },
      { title: 'Landfill Tax', body: 'The UK introduced a Landfill Tax in 1996 to make waste producers pay more of the external cost of sending waste to landfill, encouraging recycling.', kind: 'real-world' },
      { title: 'Illustrative welfare loss calculation', body: 'Suppose the market output of a polluting good is 500 units, the optimum is 300 units and, at 500 units, the gap between MSC and MSB is £8. The welfare loss is ½ × 200 × £8 = £800. (Hypothetical figures.)', kind: 'illustrative' },
    ],
    diagrams: ['negative-externality', 'positive-externality', 'indirect-tax', 'subsidy'],
  },
  analysis: {
    chains: [
      {
        title: 'Negative production externality: airport expansion',
        steps: [
          'An airport expands, increasing the number of flights.',
          'Airlines consider their private costs (fuel, staff) but not noise and emissions affecting local residents and the climate.',
          'MPC lies below MSC, so the market price of flights is too low and quantity too high.',
          'Over-production between Q* and Qm creates a welfare loss.',
          'Residents may suffer lower house prices and poorer health, while airlines and passengers gain from cheaper flights – a distributional as well as efficiency issue.',
        ],
      },
      {
        title: 'Positive consumption externality: education',
        steps: [
          'A student decides whether to take a degree based on expected private benefits (higher earnings).',
          'They do not consider external benefits, such as higher productivity of colleagues, greater tax revenue and lower crime.',
          'MPB lies below MSB, so demand is too low and the market quantity is below the social optimum.',
          'Society misses out on the welfare gain triangle between MSB and MSC.',
          'Lower human capital reduces labour productivity and shifts LRAS less far to the right, limiting long-run growth.',
        ],
      },
      {
        title: 'Government intervention and its impact on agents',
        steps: [
          'Government imposes a tax equal to MEC on a polluting good, shifting MPC up towards MSC.',
          'Price rises and output falls towards the social optimum.',
          'Consumers pay more and lose consumer surplus; producers receive less per unit and lose producer surplus.',
          'Third parties gain from reduced pollution; government gains tax revenue it can use to compensate those affected.',
          'The net effect is a welfare gain if the tax is set accurately and the cost of administration is low.',
        ],
      },
    ],
    shortVsLongRun: 'In the short run, demand for many goods with negative externalities (fuel, cigarettes) is price inelastic, so taxes or charges have limited effect on quantity and mainly raise revenue. In the long run, consumers and firms find substitutes and invest in cleaner technology (electric vehicles, renewable energy), so demand and supply become more elastic and the externality can be reduced more substantially. Positive externalities such as education and training take years to show their full benefits, so the welfare gain from correcting under-consumption is largely long run. Stock externalities like carbon emissions mean today’s over-production imposes costs far into the future.',
    microMacroLinks: [
      'Links to 1.4.1 government intervention: indirect taxes, subsidies, tradable pollution permits and regulation are the main tools to internalise externalities.',
      'Links to 1.4.2 government failure: imperfect information about MEC/MEB may cause taxes or subsidies to be set at the wrong level.',
      'Links to 2.5.4 the environment and sustainable growth: negative externalities of growth such as pollution and resource depletion.',
      'Links to 1.2.3 and 1.2.5 elasticity: the effect of corrective taxes or subsidies on quantity depends on PED and PES.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Measuring external costs and benefits', body: 'It is very difficult to put a monetary value on effects such as health damage, loss of biodiversity or climate change, so the position of MSC/MSB and the size of the welfare loss are uncertain.' },
      { title: 'Elasticity', body: 'The size of the welfare loss and the effectiveness of a corrective tax or subsidy depend on PED and PES. With inelastic demand (e.g. addictive goods), quantity barely falls after a tax.' },
      { title: 'Time period', body: 'External effects may appear only in the long term (e.g. cumulative emissions), and their value depends on the discount rate applied to future generations.' },
      { title: 'Distribution of impacts', body: 'Those who bear external costs may be poorer or politically weaker than those who gain, so the efficiency analysis may understate the importance of the issue.' },
      { title: 'Private solutions', body: 'Where few parties are involved, negotiation or legal action (Coase) may resolve externalities without government, but with many third parties transaction costs are too high.' },
      { title: 'Global externalities', body: 'Cross-border pollution and climate change need international cooperation; unilateral policy may simply shift production to countries with weaker rules (carbon leakage).' },
    ],
    stakeholders: [
      { group: 'Third parties', impact: 'Suffer external costs (health, noise, congestion) or enjoy external benefits; gain when interventions reduce external costs.' },
      { group: 'Consumers', impact: 'Pay lower prices in a free market for goods with external costs; face higher prices if taxes are introduced or lower prices if subsidies are given for merit goods.' },
      { group: 'Producers', impact: 'Avoid external costs in a free market; face lower profits from taxes or regulation, or higher profits from subsidies; may need to invest in cleaner technology.' },
      { group: 'Government', impact: 'Gains revenue from taxes but bears the cost of subsidies and monitoring; reaps long-term savings, e.g. lower healthcare spending.' },
      { group: 'Workers', impact: 'Jobs in polluting industries may be lost when interventions raise costs; new jobs may be created in greener industries.' },
    ],
    limitations: [
      'The diagrams are static and assume linear curves and measurable externalities.',
      'They show efficiency but not equity, ignoring who bears the costs.',
      'Most diagrams assume only one type of externality at a time, although many goods have both production and consumption externalities.',
    ],
    advanced: 'A top-band answer uses accurately labelled MPC/MSC or MPB/MSB diagrams with the welfare triangle correctly identified, then goes beyond the diagram. It questions whether MEC or MEB can be measured, considers how elasticity and time affect outcomes, and identifies who wins and loses from both the externality and any intervention. The strongest answers make a supported judgement on the significance of the externality in a specific market – e.g. arguing that the global, long-term and possibly non-linear external costs of carbon emissions make the welfare loss much larger than the simple triangle suggests, while the external costs of, say, a local café’s noise are minor and better left to private negotiation.',
  },
  exam: {
    questions: [
      {
        id: '1.3.2-q1',
        question: 'A firm’s marginal private cost of producing a tonne of cement is £60. Each tonne causes pollution with an estimated external cost of £25. Calculate the marginal social cost of a tonne of cement and explain what the figure shows.',
        marks: 4,
        commandWord: 'Calculate',
        modelAnswer: `MSC = MPC + MEC = £60 + £25 = **£85 per tonne** (2 marks).

This shows the full cost to society of producing an extra tonne of cement. Because the firm only pays £60, the market price will not reflect the £25 of external cost borne by third parties, such as residents affected by dust and emissions (1 mark). As a result, cement will be over-produced compared with the social optimum, where MSB = MSC (1 mark).`,
        markScheme: [
          '1 mark: correct formula MSC = MPC + MEC.',
          '1 mark: correct answer £85 (with units).',
          '1 mark: explanation that MSC is the total cost to society including third-party costs.',
          '1 mark: implication – over-production / market price too low relative to social optimum.',
        ],
        examinerTip: 'Always show the formula and include units. The explanation marks need you to say what the gap means for resource allocation.',
      },
      {
        id: '1.3.2-q2',
        question: 'With the help of a diagram, examine the impact of external benefits of consumption in the market for apprenticeships.',
        marks: 8,
        commandWord: 'Examine',
        modelAnswer: `[Diagram: vertical axis costs/benefits/price, horizontal axis quantity of apprenticeships. MPC = MSC upward-sloping supply. MPB demand and MSB above it. Market equilibrium at Qm where MPB = MPC; social optimum at Q* where MSB = MSC, Q* > Qm. Triangle between MSB and MSC from Qm to Q* shaded as the welfare gain area.]

An apprenticeship generates private benefits for the apprentice, such as higher future wages and qualifications. However, it also generates external benefits for third parties: other employers gain from a more skilled workforce when apprentices move jobs, productivity across the economy rises, and the government receives more tax revenue and spends less on welfare. Because individuals base their decisions only on marginal private benefit, MPB lies below MSB.

The free market settles at Qm, where MPB = MPC. However, society’s welfare is maximised at Q*, where MSB = MSC. Apprenticeships are therefore under-consumed by Qm–Q*. For each apprenticeship between Qm and Q*, the benefit to society exceeds its cost, so there is a potential welfare gain, shown by the shaded triangle, that is not achieved. Firms may also under-provide training because they fear trained workers will be poached by rivals, reinforcing the under-provision.

The impact affects several agents: individuals earn less over their careers than they could, firms face skills shortages, and the wider economy has lower productivity, which limits long-run aggregate supply.

However, the size of the welfare gain depends on how large the external benefits really are, which is hard to measure. Some apprenticeships provide mostly firm-specific skills, so external benefits may be small. In addition, the UK Apprenticeship Levy, introduced in 2017, already aims to increase provision, so the market is not completely free.`,
        markScheme: [
          'Diagram (up to 2 marks within KAA): correct axes, MPB below MSB, MPC = MSC, Qm and Q* identified, welfare gain triangle correctly shaded.',
          'KAA (6 marks total): explanation of private vs external benefits applied to apprenticeships; MPB < MSB → under-consumption; welfare gain/loss explained; impact on agents.',
          'Evaluation (2 marks): e.g. difficulty measuring MEB; firm-specific vs general skills; existing intervention; time lag before benefits appear.',
        ],
        examinerTip: 'Make sure the welfare triangle points towards the social optimum (Q*) and lies between MSB and MSC – a common error is shading between MPB and MSB.',
      },
      {
        id: '1.3.2-q3',
        question: 'Discuss the impact on different economic agents of negative externalities in the market for fast fashion, and of government intervention to reduce them.',
        marks: 25,
        commandWord: 'Discuss',
        modelAnswer: `“Fast fashion” refers to cheap, frequently changing clothing produced in large volumes. Its production and disposal create negative externalities: water pollution from dyes, carbon emissions from manufacturing and transport, and large volumes of textile waste sent to landfill or incineration. These are external costs borne by third parties who are not part of the transaction.

**The market failure.** Clothing firms base output decisions on marginal private cost – materials, labour, transport. Because external costs are not included, MSC lies above MPC. The market equilibrium is where MPC = MPB at output Qm and price Pm, whereas the social optimum is where MSC = MSB at a lower output Q* and higher price P*. Clothing is over-produced and under-priced, and the units between Q* and Qm cost society more than they are worth, creating a welfare loss triangle between MSC and MSB. [Diagram: negative production externality with welfare loss shaded.]

**Impact of the externality on agents.**
*Consumers* benefit in the short term from very low prices and wide choice, gaining consumer surplus. However, as members of society they also suffer from environmental damage, and quality may be poor so clothes are replaced frequently.
*Producers* gain because they do not pay for the pollution and waste they create, so profits are higher than they would be if external costs were internalised.
*Third parties* lose most clearly: communities near textile factories – often in developing countries – face polluted water, and future generations bear the cost of climate change.
*Government* faces costs of waste management and environmental clean-up, which fall on taxpayers.

**Government intervention.** One option is an indirect tax on clothing or on new textiles, ideally set equal to the marginal external cost. This shifts supply up from MPC towards MSC, raising price and reducing quantity towards Q*. Alternatively, the government could introduce extended producer responsibility, requiring firms to pay for collecting and recycling clothes, or regulate the use of harmful chemicals. Subsidies for repair and second-hand clothing would increase the attractiveness of substitutes.

**Impact of intervention on agents.** Consumers would face higher prices and lose consumer surplus; this is regressive because lower-income households spend a larger share of income on cheap clothing. Producers lose producer surplus and may need to invest in cleaner processes, although firms with sustainable brands may gain market share. Third parties gain from lower pollution. Government gains tax revenue that could fund recycling infrastructure or compensate low-income households.

**Evaluation.** First, the effectiveness of a tax depends on price elasticity of demand. Because there are many substitutes within fast fashion, a tax applied to only some firms would mainly shift demand between brands; a broad tax is needed. Demand for clothing overall is relatively price inelastic, so quantity may fall only modestly, with the tax largely raising revenue.

Second, much of the external cost occurs overseas, where UK policy cannot directly regulate production. A UK tax may reduce consumption but cannot ensure that factories abroad reduce pollution, and firms may simply sell elsewhere. International cooperation would be more effective.

Third, measuring the external cost is difficult. If the government overestimates MEC, the tax will push output below the social optimum, causing government failure. Administrative costs of monitoring imports and enforcing producer responsibility schemes may also be high.

Fourth, the time period matters. In the short run consumers may continue habitual buying, but in the long run higher prices could change attitudes and encourage business models based on renting, resale and repair, so the impact grows over time.

**Conclusion.** Negative externalities in fast fashion create clear winners – consumers enjoying low prices and producers avoiding costs – and losers, particularly third parties overseas and future generations. Government intervention can redistribute these impacts, but its success depends on accurate measurement of external costs, the elasticity of demand and international coordination. On balance, a combination of producer responsibility schemes and better information for consumers is likely to be more effective than a tax alone, because it targets the externality at source while limiting the regressive impact on low-income consumers.`,
        markScheme: [
          'KAA L4 (13–16): Precise definitions; accurate negative externality diagram with welfare loss; developed chains on impact of externality and intervention on several agents (consumers, producers, third parties, government); well applied to fast fashion.',
          'KAA L3 (9–12): Good explanation and diagram with some application; impacts on agents considered but less developed.',
          'KAA L2 (5–8): Some relevant knowledge; limited chains or diagram errors.',
          'KAA L1 (1–4): Mostly descriptive or generic.',
          'Evaluation L3 (7–9): Substantiated evaluation, e.g. PED, overseas externalities/international dimension, measurement of MEC and government failure, time period, regressive effects; supported conclusion.',
          'Evaluation L2 (4–6): Some evaluation, partially supported.',
          'Evaluation L1 (1–3): Generic or asserted evaluation.',
        ],
        examinerTip: 'Organise your answer by agent and cover both the externality itself and the intervention – the question has two parts. Use the diagram early and refer back to it.',
      },
    ],
    examinerAdvice: [
      'Label diagrams fully: MPC, MSC, MPB, MSB, Qm, Q*, Pm, P*, and the welfare triangle.',
      'State whose costs or benefits are external – name the third party specifically.',
      'Distinguish production externalities (MSC ≠ MPC) from consumption externalities (MSB ≠ MPB).',
      'For part (e)-style questions, consider several agents and both winners and losers of intervention.',
      'In calculations, show the formula (MSC = MPC + MEC) and include units.',
    ],
    commonMistakes: [
      'Shading the welfare loss in the wrong place, e.g. between MPC and MSC up to the origin rather than the triangle between Q* and Qm.',
      'Drawing the positive consumption externality with MSB below MPB.',
      'Describing externalities as costs to “society” without identifying third parties.',
      'Confusing social cost with external cost (social cost includes private cost).',
      'Forgetting that the social optimum for a negative externality usually involves some pollution, not zero.',
      'Stating the market price for a negative externality is “too high” – it is too low relative to the social optimum.',
    ],
  },
  flashcards: [
    { id: '1.3.2-f1', front: 'Social cost = ?', back: 'Private cost + external cost (MSC = MPC + MEC).' },
    { id: '1.3.2-f2', front: 'Social benefit = ?', back: 'Private benefit + external benefit (MSB = MPB + MEB).' },
    { id: '1.3.2-f3', front: 'Negative production externality: where is MSC relative to MPC?', back: 'Above it; the vertical gap is the marginal external cost.' },
    { id: '1.3.2-f4', front: 'Positive consumption externality: market output vs optimum?', back: 'Market output (MPB = MPC) is below the optimum (MSB = MSC) → under-consumption.' },
    { id: '1.3.2-f5', front: 'Where is the welfare loss triangle for a negative production externality?', back: 'Between MSC and MSB (demand), from Q* to Qm, with its apex at the social optimum.' },
    { id: '1.3.2-f6', front: 'Give two examples of external benefits of education.', back: 'Higher productivity across the economy; lower crime; more tax revenue; better-informed citizens.' },
    { id: '1.3.2-f7', front: 'Why is it hard to set a Pigouvian tax correctly?', back: 'MEC is hard to measure and value in money terms, especially for health and environmental damage.' },
    { id: '1.3.2-f8', front: 'Evaluation: why might a tax on a good with external costs not reduce quantity much?', back: 'If demand is price inelastic (few substitutes, addiction, habit), quantity falls little; the tax mainly raises revenue.' },
  ],
};

const t133: TopicContent = {
  code: '1.3.3',
  specOutcomes: [
    { ref: 'a', text: 'Use the ideas of non-rivalry and non-excludability to tell the difference between public goods and private goods.' },
    { ref: 'b', text: 'Explain why private firms may not supply public goods, focusing on the free rider problem.' },
  ],
  summary:
    'Public goods are non-rival and non-excludable, so people can benefit without paying. The resulting free rider problem means private firms cannot make a profit from supplying them, so they are under-provided or not provided at all by the market.',
  knowledge: {
    notes: {
      simple: `Most goods are **private goods**: if you eat a sandwich, nobody else can eat it (**rival**), and the shop can stop you having it unless you pay (**excludable**).

**Public goods** are different:
- **Non-rival**: one person using it does not reduce how much is available for others (e.g. a lighthouse’s light).
- **Non-excludable**: once it is provided, you cannot stop people who have not paid from benefiting (e.g. national defence).

Because people can benefit without paying, many will choose not to pay – they become **free riders**. A business cannot make a profit if most people refuse to pay, so it will not provide the good. This is a **missing market** (complete market failure). That is why public goods such as defence, flood defences and street lighting are usually provided by the government and paid for through taxes.`,
      standard: `**Private goods** are both **rival** (consumption by one person reduces the amount available to others) and **excludable** (the supplier can prevent non-payers from consuming). The price mechanism works well for them because consumers reveal their preferences by paying.

**Public goods** have two characteristics:
- **Non-rivalry**: consumption by one person does not reduce the amount available to others; the marginal cost of providing the good to an additional consumer is zero.
- **Non-excludability**: once provided, it is impossible or prohibitively costly to prevent anyone from benefiting.

Examples include national defence, flood defences, street lighting and lighthouses. Some goods are **quasi-public goods** (or impure public goods), which have these characteristics only partly or in some circumstances – e.g. roads are non-rival until they become congested and can be made excludable through tolls; public parks or beaches.

**The free rider problem.** Because a public good is non-excludable, individuals can benefit without paying. Each person has an incentive to under-state their willingness to pay and wait for others to fund it. Consequently, effective demand does not reflect the true social value of the good. Private firms cannot charge enough to cover costs and make a profit, so the good is under-provided or not provided at all – a **missing market**.

Non-rivalry adds a further efficiency argument: since the marginal cost of an extra user is zero, the allocatively efficient price is zero, so even if exclusion were possible, charging would lead to under-use.

Governments therefore usually provide public goods directly (or contract private firms to supply them), financing them through taxation, which overcomes free riding by compelling payment.`,
      advanced: `The public/private distinction is best seen as a spectrum. Technology can change the classification: road pricing using number-plate recognition makes roads excludable, and encryption allows broadcasters to exclude non-subscribers, turning television from a public good into a club good. Goods can also be non-excludable but rival (“common resources”, such as fish stocks in open seas), which suffer from overuse – the tragedy of the commons – rather than under-provision.

State provision solves the free rider problem but creates a new one: how much to provide. Without a price, government lacks information about how much people value the good and must rely on cost–benefit analysis, surveys or the political process, which can lead to over- or under-provision (government failure). Public provision also raises questions of equity and opportunity cost, since tax-funded spending on one public good means less for other services.

Not all public goods are left unprovided by markets: some are funded by philanthropy, advertising (e.g. free-to-air broadcasting) or as a by-product of private activity. Historical research on privately funded lighthouses suggests that, with creative arrangements such as linking charges to port fees, partial private provision is possible. Nevertheless, at a national scale, defence and flood protection are almost always state funded.`,
    },
    definitions: [
      { term: 'Public good', definition: 'A good that is non-rival and non-excludable, so it will be under-provided or not provided at all by the free market.' },
      { term: 'Private good', definition: 'A good that is rival and excludable, so it can be supplied profitably through the price mechanism.' },
      { term: 'Non-rivalry', definition: 'Consumption of a good by one person does not reduce the amount available to others; the marginal cost of an extra consumer is zero.' },
      { term: 'Non-excludability', definition: 'It is impossible, or too costly, to prevent people who have not paid from consuming a good once it has been provided.' },
      { term: 'Free rider problem', definition: 'When people benefit from a good without paying for it, so they have no incentive to reveal their willingness to pay, meaning the good is not provided by the market.' },
      { term: 'Quasi-public good', definition: 'A good that has some but not all the characteristics of a public good, or has them only some of the time, e.g. roads that become rival when congested.' },
    ],
    theories: [
      { name: 'Free rider problem', explanation: 'Non-excludability gives individuals an incentive not to pay, so market demand under-states social value and private provision is unprofitable.' },
      { name: 'Missing market', explanation: 'When the free rider problem is severe, no market forms at all – an example of complete market failure.' },
      { name: 'Tragedy of the commons (extension)', explanation: 'Non-excludable but rival resources are over-used because no one owns them and each user ignores the cost imposed on others.' },
    ],
    equations: [],
    assumptions: [
      'Individuals are self-interested and will avoid paying if they can still benefit.',
      'Firms supply only if they expect to cover costs and make a profit.',
      'Exclusion technology is unavailable or prohibitively expensive for pure public goods.',
    ],
  },
  understanding: {
    explanation: {
      simple: `Imagine a firm offers to build a flood barrier to protect a town and asks each household to pay. Every household knows that if the barrier is built, its home will be protected whether it paid or not. So many decide not to pay and hope others will. The firm cannot raise enough money and the barrier is never built, even though everyone would be better off with it. This is the free rider problem. The government solves it by building the barrier and paying for it through taxes, which everyone must pay.`,
      standard: `The price mechanism relies on consumers paying to obtain a good: payment reveals preferences, and revenue gives firms an incentive to supply. For a public good, non-excludability breaks this link. Because people can consume without paying, they have an incentive to hide their true valuation. Market demand therefore under-states social benefit, firms cannot earn enough revenue, and the market under-provides or fails to provide the good.

Non-rivalry means that once a public good is provided, extra users cost nothing. Even if a firm could charge, any positive price would exclude people whose benefit exceeds the zero marginal cost, which is allocatively inefficient. Together, these characteristics explain why the market fails and why public goods are usually financed through compulsory taxation and supplied by the state or by private contractors paid by the state.`,
      advanced: `Whether a good is public depends on context and technology, so classification should be justified rather than assumed. Roads are non-rival at quiet times but rival when congested; a motorway can be made excludable with tolls. Recognising this allows students to evaluate whether the state needs to provide the good at all, or whether private provision with charges is possible. Equally, once the state provides public goods, the free rider problem is replaced by an information problem: without prices, government must estimate the socially optimal quantity, risking government failure.`,
    },
    steps: [
      'Test the good for rivalry: does one person’s use reduce availability for others?',
      'Test the good for excludability: can non-payers be prevented from consuming it?',
      'If it is non-rival and non-excludable, classify it as a public good (or quasi-public if only partly).',
      'Explain that non-excludability creates an incentive to free ride, so people do not reveal their willingness to pay.',
      'Explain that firms cannot cover their costs, so the market under-provides or does not provide the good.',
      'Conclude that the state may provide it, financed through taxation, and evaluate the difficulties of doing so.',
    ],
    examples: [
      { title: 'National defence', body: 'Protection from the armed forces covers everyone in the country; one person’s protection does not reduce another’s, and residents cannot be excluded. It is funded by the UK government through taxation.', kind: 'real-world' },
      { title: 'Flood defences', body: 'The Thames Barrier protects much of London from tidal flooding. Everyone in the protected area benefits regardless of payment, and it was built and is operated by public bodies.', kind: 'real-world' },
      { title: 'Lighthouses', body: 'Lighthouses are a classic textbook public good. In England and Wales, Trinity House is responsible for lighthouses, funded largely by light dues charged to ships using ports – an example of a creative way to reduce free riding.', kind: 'real-world' },
      { title: 'Illustrative village fireworks display', body: 'A village of 1,000 households would value a fireworks display at £5 each (£5,000 in total), and it costs £3,000. If only 200 households volunteer to pay, the organiser raises £1,000 and cancels it, even though total benefit exceeds cost. (Hypothetical figures.)', kind: 'illustrative' },
    ],
    diagrams: [],
  },
  analysis: {
    chains: [
      {
        title: 'Non-excludability → free riding → missing market',
        steps: [
          'Street lighting is non-excludable: anyone walking down the street benefits.',
          'Each resident realises they will benefit whether or not they contribute.',
          'Residents under-state their willingness to pay and free ride.',
          'A private firm cannot raise enough revenue to cover the cost of installation and maintenance.',
          'The market does not supply street lighting, leading to a welfare loss and a case for local authority provision.',
        ],
      },
      {
        title: 'Non-rivalry → zero marginal cost → efficient price of zero',
        steps: [
          'Once a free-to-air TV broadcast is made, an extra viewer costs nothing to serve.',
          'Allocative efficiency requires P = MC, so the efficient price is zero.',
          'If a private broadcaster charged a positive price, some viewers who value the programme would be excluded.',
          'This reduces welfare even though serving them costs nothing.',
          'This helps justify funding through taxation, licence fees or advertising rather than direct charges.',
        ],
      },
      {
        title: 'State provision → information problem',
        steps: [
          'Government provides flood defences funded by taxation.',
          'There is no price signal revealing how much people value protection in each area.',
          'Government must rely on cost–benefit analysis and political judgement to decide quantity and location.',
          'Lobbying or poor estimates may lead to over- or under-provision in some areas.',
          'This creates a risk of government failure (1.4.2) even though the free rider problem has been overcome.',
        ],
      },
    ],
    shortVsLongRun: 'In the short run, the absence of a public good may not be obvious – a town may go years without a serious flood. In the long run, the costs of under-provision accumulate (e.g. damage from floods, lack of infrastructure that limits productive capacity). Over time, technological change can also alter whether a good is a public good: electronic tolling, digital rights management and subscriptions have made some previously non-excludable goods excludable, enabling private provision.',
    microMacroLinks: [
      'Links to 1.4.1 government intervention: state provision of public goods financed by taxation is a key method of intervention.',
      'Links to 1.4.2 government failure: without price signals, government may misjudge how much of a public good to provide.',
      'Links to 2.6.2 fiscal policy: spending on public goods such as defence and infrastructure is part of government expenditure and affects AD.',
      'Links to 2.3 and 2.5: infrastructure such as flood defences and roads supports productive capacity and LRAS.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Pure vs quasi-public goods', body: 'Few goods are perfectly non-rival and non-excludable. Many are quasi-public, so the case for state provision is weaker and charging may be possible (e.g. road tolls).' },
      { title: 'Technology', body: 'New technology can make goods excludable, allowing private provision. However, even when exclusion is possible, charging may be inefficient because the marginal cost of extra users is zero.' },
      { title: 'Valuing public goods', body: 'Government cannot observe willingness to pay directly, so deciding how much to provide relies on imprecise cost–benefit analysis and political choices.' },
      { title: 'Private and voluntary solutions', body: 'Some public goods are provided by charities, sponsorship, advertising or community groups, so the market failure may not be complete.' },
      { title: 'Opportunity cost', body: 'Tax-funded provision of public goods has an opportunity cost in terms of other spending or higher taxes, which may distort incentives.' },
    ],
    stakeholders: [
      { group: 'Households', impact: 'Benefit from public goods they would not otherwise receive, but pay through taxation regardless of their own valuation.' },
      { group: 'Government', impact: 'Must finance provision and decide quantity without price signals; faces trade-offs with other spending.' },
      { group: 'Private firms', impact: 'Cannot profit from supplying pure public goods directly, but may win contracts to build or operate them.' },
      { group: 'Businesses in general', impact: 'Gain from infrastructure, security and flood protection that reduce costs and risks.' },
    ],
    limitations: [
      'The pure public good is an extreme case; most real goods sit on a spectrum.',
      'The theory assumes everyone free rides, whereas some people contribute voluntarily due to social norms.',
      'It does not tell us how much of a public good should be provided.',
    ],
    advanced: 'Top-band answers justify classification using both characteristics rather than asserting that a good is public because the government provides it. They recognise quasi-public goods and the role of technology, and they evaluate state provision by weighing the elimination of free riding against the loss of price signals, the opportunity cost of taxation and the risk of political misallocation. A strong judgement might be that pure public goods such as national defence require state funding, but for quasi-public goods like motorways the best approach may be mixed – state-funded but with selective charges to manage congestion.',
  },
  exam: {
    questions: [
      {
        id: '1.3.3-q1',
        question: 'Explain why national defence is an example of a public good.',
        marks: 4,
        commandWord: 'Explain',
        modelAnswer: `A public good is non-rival and non-excludable (1 mark). National defence is non-rival because protecting one extra person in the UK does not reduce the protection received by others – the marginal cost of an extra person being protected is zero (1 mark). It is non-excludable because once the armed forces defend the country it is impossible to exclude individuals who have not paid from being protected (1 mark). As a result, people would free ride, so the private sector would not provide it and it is funded by government through taxation (1 mark).`,
        markScheme: [
          '1 mark: definition of public good (non-rival and non-excludable).',
          '1 mark: non-rivalry applied to defence.',
          '1 mark: non-excludability applied to defence.',
          '1 mark: consequence – free riding / not provided by market / state provision.',
        ],
        examinerTip: 'Apply each characteristic separately to the example; do not just define them.',
      },
      {
        id: '1.3.3-q2',
        question: 'Assess whether motorways should be considered public goods.',
        marks: 10,
        commandWord: 'Assess',
        modelAnswer: `A public good is non-rival and non-excludable, and because of the free rider problem it is under-provided or not provided by the free market.

**Arguments that motorways are public goods.** At quiet times motorways are largely non-rival: an extra car does not reduce the ability of other drivers to use the road, so the marginal cost of an extra user is close to zero. They are also, in practice, largely non-excludable in the UK, because most motorways have no toll barriers and anyone with a vehicle can join them. If a private firm tried to build a network of motorways without being able to charge every user, drivers would free ride, so revenue would not cover the very high construction costs. This explains why most UK motorways have been funded by the state through taxation.

**Arguments that motorways are not pure public goods.** First, motorways become rival when congested: at peak times each extra car slows down all other users, imposing an external cost of congestion. Second, motorways can be made excludable. The M6 Toll is a privately operated road that charges users, showing that exclusion is technically possible and that private provision can occur. Number-plate recognition technology makes charging easier still. Motorways are therefore better described as quasi-public goods.

**Evaluation.** The classification depends on time and technology. Off-peak, motorways behave like public goods; at peak times they are rival. This suggests that some form of charging at congested times may improve allocative efficiency by reducing congestion, while charging at quiet times would be inefficient because the marginal cost of an extra user is close to zero. Overall, motorways are best seen as quasi-public goods: there is a case for state funding because of their wide external benefits to the economy, but they do not fully satisfy the definition of a pure public good.`,
        markScheme: [
          'KAA L3 (5–6): Accurate definition of public goods; developed analysis of rivalry and excludability applied to motorways; free rider problem explained.',
          'KAA L2 (3–4): Some application, partially developed.',
          'KAA L1 (1–2): Definitions only.',
          'Evaluation L2 (3–4): Judgement that motorways are quasi-public goods; consideration of congestion, tolls/technology, time of day; supported conclusion.',
          'Evaluation L1 (1–2): Limited or asserted evaluation.',
        ],
        examinerTip: '“Assess” needs both sides and a judgement. Quasi-public goods are often the key evaluative insight.',
      },
      {
        id: '1.3.3-q3',
        question: 'Evaluate the view that public goods can only be provided effectively by the government.',
        marks: 15,
        commandWord: 'Evaluate',
        modelAnswer: `Public goods are non-rival and non-excludable. Examples include national defence, flood defences and street lighting. The view in the question rests on the free rider problem, but there are arguments on both sides.

**Why government provision may be necessary.** Because public goods are non-excludable, individuals can benefit without paying. Each has an incentive to hide their willingness to pay and free ride on others’ contributions. Market demand therefore under-states the true social benefit, and private firms cannot generate enough revenue to cover costs. The result is a missing market – complete market failure – even though the total benefit to society exceeds the cost. Government can overcome this by compulsory taxation, ensuring everyone contributes. In addition, non-rivalry means the marginal cost of an extra user is zero, so the efficient price is zero; government provision free at the point of use achieves this, whereas a private firm would charge a positive price. For national defence there is also a strategic and security argument for state control.

**Why other forms of provision may be possible.** First, provision is not the same as production. Government can fund public goods but contract private firms to build and maintain them, for example private construction companies building flood defences. This may increase efficiency through competition for contracts. Second, technology can make some goods excludable: roads can be tolled, and streaming services exclude non-subscribers, enabling private supply. Third, some public goods are funded by advertising (free-to-air television), charity or community groups, and historical examples suggest lighthouses were partly funded through charges linked to port fees.

**Evaluation.** Government provision also has weaknesses. Without a price signal, government lacks information about how much people value the good, so it may provide the wrong quantity or in the wrong places, leading to government failure. Political pressures may direct spending to marginal constituencies rather than where benefits are greatest. Taxation used to fund provision has an opportunity cost and may distort incentives.

The answer also depends on the type of good. For pure public goods at a national scale, such as defence, voluntary or private provision is unrealistic: the free rider problem is too large. For local or quasi-public goods, partnerships, charges or voluntary funding may be effective.

**Conclusion.** The view is largely correct for pure public goods, where only compulsory taxation can overcome free riding on a large scale. However, “provided by government” should be interpreted as funded by government – private firms can often produce public goods more efficiently under contract. For quasi-public goods, government is not the only effective provider, and mixed approaches may give better outcomes.`,
        markScheme: [
          'KAA L3 (7–9): Accurate explanation of non-rivalry, non-excludability and free rider problem; developed chains on why private provision fails and how government overcomes it; applied examples.',
          'KAA L2 (4–6): Some relevant explanation with limited development.',
          'KAA L1 (1–3): Definitions or descriptive points.',
          'Evaluation L3 (5–6): Distinguishes funding vs production; quasi-public goods; technology; voluntary provision; government failure/information problems; reasoned conclusion.',
          'Evaluation L2 (3–4): Some balanced comments.',
          'Evaluation L1 (1–2): Unsupported assertions.',
        ],
        examinerTip: 'Separate who pays from who produces – this distinction often lifts evaluation into the top level.',
      },
    ],
    examinerAdvice: [
      'Always use both characteristics (non-rival and non-excludable) when defining and classifying public goods.',
      'Explain the free rider problem as a chain: non-excludability → no incentive to pay → firms cannot profit → missing market.',
      'Use quasi-public goods and technology for evaluation.',
      'Distinguish public goods from merit goods and from goods that happen to be provided by the public sector.',
    ],
    commonMistakes: [
      'Calling education or healthcare public goods – they are rival and excludable (merit goods).',
      'Defining a public good as “a good provided by the government”.',
      'Confusing non-rivalry with non-excludability.',
      'Saying public goods are “free” – they are paid for through taxation.',
      'Stating that public goods are never provided privately, ignoring sponsorship, tolls and contracting.',
    ],
  },
  flashcards: [
    { id: '1.3.3-f1', front: 'Two characteristics of a public good?', back: 'Non-rival and non-excludable.' },
    { id: '1.3.3-f2', front: 'Define non-rivalry.', back: 'One person’s consumption does not reduce the amount available to others; MC of an extra user is zero.' },
    { id: '1.3.3-f3', front: 'Define non-excludability.', back: 'Impossible or too costly to stop non-payers from benefiting once the good is provided.' },
    { id: '1.3.3-f4', front: 'What is the free rider problem?', back: 'People benefit without paying, so they do not reveal willingness to pay and the market under-provides the good.' },
    { id: '1.3.3-f5', front: 'Is education a public good?', back: 'No – it is rival and excludable. It is a merit good with positive externalities.' },
    { id: '1.3.3-f6', front: 'What is a quasi-public good? Example?', back: 'A good with public good characteristics only partly or some of the time, e.g. roads (rival when congested, excludable with tolls).' },
    { id: '1.3.3-f7', front: 'Why is a zero price efficient for a non-rival good?', back: 'Because the marginal cost of an extra user is zero, and allocative efficiency requires P = MC.' },
    { id: '1.3.3-f8', front: 'Evaluation: what new problem arises with state provision?', back: 'No price signal, so government must estimate how much to provide – risk of government failure.' },
  ],
};

const t134: TopicContent = {
  code: '1.3.4',
  specOutcomes: [
    { ref: 'a', text: 'Explain the difference between symmetric information (both sides know the same) and asymmetric information (one side knows more than the other).' },
    { ref: 'b', text: 'Analyse how incomplete or inaccurate information can cause consumers and producers to make choices that misallocate resources.' },
  ],
  summary:
    'Information gaps occur when economic agents lack full or accurate information. With asymmetric information, one party knows more than the other. Poor information leads to the over-consumption of demerit goods, the under-consumption of merit goods and inefficient outcomes in markets such as insurance and used cars.',
  knowledge: {
    notes: {
      simple: `To make good choices, people need good information. An **information gap** exists when buyers or sellers do not know everything they need to.

- **Symmetric information**: both buyer and seller know the same things.
- **Asymmetric information**: one side knows more than the other. For example, a mechanic knows more than you about what is wrong with your car, and a seller of a used car knows its history better than the buyer.

When information is missing or wrong, people make poor decisions. They may buy too much of something harmful (e.g. sugary drinks, smoking) because they underestimate the damage, or too little of something good for them (e.g. pensions, education) because they underestimate the benefits. This means resources are not allocated in the best way – a market failure.`,
      standard: `**Symmetric information** exists when all parties to a transaction have access to the same relevant information. **Asymmetric information** exists when one party has more or better information than the other. Free markets assume that agents have perfect information; when they do not, decisions can lead to a misallocation of resources.

**How information gaps cause misallocation:**
- **Demerit goods** (e.g. tobacco, alcohol, gambling) are over-consumed because consumers underestimate the private costs (e.g. long-term health damage) or overestimate the benefits. Their perceived marginal private benefit exceeds the true marginal private benefit.
- **Merit goods** (e.g. education, healthcare, pensions) are under-consumed because consumers underestimate the long-term private benefits.
- **Asymmetric information between buyers and sellers**: sellers of used cars know more about quality than buyers. Buyers, unable to tell good from bad cars, offer only an average price, so owners of good cars withdraw and the market fills with poor-quality cars – Akerlof’s “market for lemons”.
- **Insurance markets**: **adverse selection** occurs when those most likely to claim (higher-risk people) are most keen to buy insurance, because insurers cannot fully identify them. **Moral hazard** occurs when, once insured, people take more risks because they do not bear the full cost.
- **Principal–agent problems**: an agent (e.g. a financial adviser) may act in their own interest rather than the client’s, such as selling products that earn higher commission.

In each case, decisions are not based on true costs and benefits, so the market quantity differs from the socially optimal one. Information gaps help explain why governments regulate advertising and labelling, provide information campaigns, and require disclosures in financial markets.`,
      advanced: `Information gaps overlap with behavioural economics. Even with full information, consumers may choose poorly because of bounded rationality, present bias and habit; distinguishing a lack of information from a failure to act on information is crucial for policy, since information campaigns only fix the former.

Asymmetric information can lead to market collapse rather than simply a wrong quantity. In Akerlof’s model, adverse selection can cause good-quality products to be driven out entirely. The 2007–08 financial crisis illustrated how complex financial products whose risks were poorly understood by buyers can cause severe misallocation.

Markets often generate private responses that reduce information gaps: warranties, brand reputation, independent reviews, inspections and comparison websites (signalling and screening). Insurers use excesses and no-claims discounts to reduce moral hazard and adverse selection. These solutions are imperfect and costly, and some information gaps are intrinsic: future outcomes such as health or pension returns are uncertain for everyone. Government also faces information gaps, which can cause government failure when it intervenes.`,
    },
    definitions: [
      { term: 'Information gap', definition: 'A situation where economic agents lack the full or accurate information needed to make rational decisions.' },
      { term: 'Symmetric information', definition: 'When all parties involved in a transaction have equal access to the same relevant information.' },
      { term: 'Asymmetric information', definition: 'When one party to a transaction has more or better information than the other.' },
      { term: 'Adverse selection', definition: 'When asymmetric information before a transaction means that those with hidden characteristics (e.g. high-risk customers or poor-quality goods) are more likely to participate, worsening market outcomes.' },
      { term: 'Moral hazard', definition: 'When an agent takes greater risks because they do not bear the full costs of those risks, e.g. after being insured.' },
      { term: 'Merit good', definition: 'A good that is under-consumed in a free market, partly because consumers underestimate its private benefits (information gap) and because of positive externalities.' },
      { term: 'Demerit good', definition: 'A good that is over-consumed in a free market, partly because consumers underestimate its private costs (information gap) and because of negative externalities.' },
    ],
    theories: [
      { name: 'Market for lemons (Akerlof)', explanation: 'Where sellers know quality but buyers do not, buyers pay only an average price, so high-quality sellers leave the market and average quality falls, possibly leading to market collapse.' },
      { name: 'Adverse selection and moral hazard', explanation: 'Two consequences of asymmetric information in insurance and finance: hidden characteristics before a contract and hidden actions after it.' },
      { name: 'Principal–agent problem', explanation: 'An agent acting for a principal may pursue their own interests when the principal cannot fully monitor them.' },
    ],
    equations: [],
    assumptions: [
      'Consumers try to maximise utility but their decisions depend on the information available.',
      'Information is costly to acquire and verify.',
      'Sellers may exploit their information advantage when it is profitable.',
    ],
  },
  understanding: {
    explanation: {
      simple: `Suppose you are buying a second-hand phone online. The seller knows if the battery is failing; you do not. Because you cannot tell good phones from bad ones, you only offer a “safe” lower price. Sellers with good phones decide it is not worth selling at that price, so more and more of the phones for sale are poor ones. The market shrinks and people who would have happily bought and sold good phones miss out. In the same way, a teenager may not realise how harmful vaping can be, so they consume more than they would if they knew the full facts.`,
      standard: `Information gaps distort the demand or supply signals in a market. If consumers underestimate the harm of a demerit good, their demand curve (perceived MPB) lies to the right of where it would be with full information, so consumption exceeds the optimum. If they underestimate the benefits of a merit good, perceived MPB lies to the left, so consumption is below the optimum.

With asymmetric information, the better-informed party can exploit the other. Sellers may over-charge for poor quality or recommend unnecessary services (e.g. supplier-induced demand in car repairs or healthcare). In insurance, insurers cannot fully assess risk, so they set premiums based on average risk; low-risk customers find this poor value and leave, raising the average risk and premiums further (adverse selection). Once insured, people may take less care (moral hazard). The result is that trades which would benefit both sides do not happen, or harmful trades do happen, so resources are misallocated.`,
      advanced: `The policy response depends on the nature of the gap. Where consumers simply lack facts, cheap information provision may suffice. Where sellers exploit an information advantage, regulation (e.g. mandatory disclosure, professional standards, consumer rights to refunds) may be needed. Where behaviour is driven by biases rather than ignorance, nudges or taxes may be more effective. Students should also recognise that markets develop their own signalling and screening devices, and that government itself may have poor information, so intervention can create new inefficiencies.`,
    },
    steps: [
      'Identify who lacks information and what they do not know (costs, benefits, quality or risk).',
      'Decide whether the information gap is general (both sides uncertain) or asymmetric (one side knows more).',
      'Explain how this changes perceived benefits or costs and therefore demand or supply.',
      'Show how the resulting quantity is above or below the social optimum, or how trades fail to occur.',
      'Identify the resulting misallocation of resources and welfare loss.',
      'Consider private and government solutions and their limitations.',
    ],
    examples: [
      { title: 'Cigarette health warnings', body: 'UK law requires graphic health warnings on tobacco packaging and, since 2016, standardised (plain) packaging, reflecting the view that smokers underestimate the health costs.', kind: 'real-world' },
      { title: 'Used car market', body: 'Buyers of used cars often cannot verify a car’s history, which is why services such as vehicle history checks and dealer warranties have developed to reduce asymmetric information.', kind: 'real-world' },
      { title: 'Payment protection insurance (PPI)', body: 'In the UK, PPI was widely mis-sold alongside loans and credit cards to customers who often could not claim on it, leading to a large compensation scheme overseen by the regulators – an example of sellers exploiting an information advantage.', kind: 'real-world' },
      { title: 'Illustrative insurance spiral', body: 'Suppose an insurer charges every customer £500 based on average risk. Low-risk customers, whose expected claims are £200, leave. The average risk of those remaining rises, so the premium must rise to £700, pushing out more customers. (Hypothetical figures.)', kind: 'illustrative' },
    ],
    diagrams: ['positive-externality', 'negative-externality'],
  },
  analysis: {
    chains: [
      {
        title: 'Information gap → over-consumption of a demerit good',
        steps: [
          'Consumers underestimate the long-term health risks of alcohol.',
          'Their perceived MPB exceeds the true MPB they would have with full information.',
          'Demand is higher than it would be with full information.',
          'Consumption exceeds the optimum, and negative consumption externalities (e.g. NHS costs, crime) add to the over-consumption.',
          'Resources are misallocated towards alcohol, reducing welfare.',
        ],
      },
      {
        title: 'Asymmetric information → adverse selection in insurance',
        steps: [
          'Customers know more about their own risk than insurers do.',
          'Insurers set premiums based on average risk.',
          'Low-risk customers find insurance poor value and drop out; high-risk customers stay.',
          'The pool becomes riskier, so premiums rise, driving out more low-risk customers.',
          'Fewer people are insured than is efficient, and the market may shrink or collapse.',
        ],
      },
      {
        title: 'Information gap → under-saving for pensions',
        steps: [
          'Young workers underestimate how much income they will need in retirement and how compound returns grow.',
          'They under-value the future benefits of saving for a pension now.',
          'Pension saving is lower than they would choose with full information.',
          'Many reach retirement with inadequate income, increasing reliance on state support.',
          'This helped justify UK automatic enrolment into workplace pensions from 2012 – a nudge using defaults.',
        ],
      },
    ],
    shortVsLongRun: 'In the short run, information gaps may be significant because consumers lack experience of a product. Over time, people learn from experience, reviews and word of mouth, and firms build reputations, so some gaps narrow. However, gaps about long-term consequences, such as the health effects of diet or the adequacy of pension savings, may only become clear when it is too late to change behaviour, making them persistent. New products, such as complex financial instruments or new vaping products, create fresh information gaps that take years to close.',
    microMacroLinks: [
      'Links to 1.2.1 rational decision making and 1.2.10 alternative views of consumer behaviour: bounded rationality, habit and biases may matter as much as missing information.',
      'Links to 1.4.1: provision of information and regulation are policy responses to information gaps.',
      'Links to 1.4.2: government itself faces information gaps, a cause of government failure.',
      'Links to 4.4.2 market failure in the financial sector: asymmetric information, moral hazard and speculation in financial markets.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Information vs behaviour', body: 'Many people know that smoking or gambling is harmful but continue anyway, suggesting behavioural biases and addiction, not just information gaps, drive over-consumption.' },
      { title: 'Private market solutions', body: 'Warranties, brand reputation, inspections, review sites and comparison websites reduce asymmetric information without government intervention.' },
      { title: 'Cost of information', body: 'Acquiring information takes time and money; it may be rational to remain partly uninformed about low-value purchases, so not all information gaps cause significant welfare loss.' },
      { title: 'Magnitude depends on the market', body: 'Information gaps are most serious in markets with complex, infrequent, high-value purchases (pensions, healthcare, housing) and much less so for repeat purchases of simple goods.' },
      { title: 'Government information gaps', body: 'Governments may also lack information about consumers’ true preferences and risks, so their interventions may not improve outcomes.' },
    ],
    stakeholders: [
      { group: 'Consumers', impact: 'May pay too much, buy poor quality, or over-/under-consume, reducing their welfare.' },
      { group: 'Firms', impact: 'Better-informed sellers may profit in the short term, but honest firms with high-quality products may be driven out; reputational damage can follow.' },
      { group: 'Insurers and banks', impact: 'Face adverse selection and moral hazard, raising costs and premiums.' },
      { group: 'Government', impact: 'Bears the costs of consequences (e.g. healthcare, pension shortfalls) and of regulation or information campaigns.' },
    ],
    limitations: [
      'It is hard to identify what consumers “would” choose with full information, so the size of the misallocation is uncertain.',
      'The theory assumes better information leads to better decisions, which behavioural economics questions.',
      'Some uncertainty about the future cannot be removed by any amount of information.',
    ],
    advanced: 'A strong evaluative answer distinguishes between a lack of information, an unequal distribution of information and a failure to act on information, because each implies a different remedy and a different welfare loss. It recognises that markets have developed signalling and screening devices, so the case for intervention depends on how effective these are in the context – e.g. reviews work well for restaurants, but much less well for pensions where feedback comes decades later. The best answers conclude that information gaps are most damaging where purchases are infrequent, complex and high-stakes, and where consequences are delayed.',
  },
  exam: {
    questions: [
      {
        id: '1.3.4-q1',
        question: 'Explain the difference between symmetric and asymmetric information, using an example.',
        marks: 4,
        commandWord: 'Explain',
        modelAnswer: `Symmetric information exists when both parties to a transaction have access to the same relevant information (1 mark). Asymmetric information exists when one party has more or better information than the other (1 mark). For example, in the market for used cars, the seller knows the car’s accident history and mechanical condition but the buyer does not (1 mark). The buyer may therefore pay more than the car is worth, or refuse to buy, so resources are misallocated (1 mark).`,
        markScheme: [
          '1 mark: definition of symmetric information.',
          '1 mark: definition of asymmetric information.',
          '1 mark: relevant example identifying which party knows more.',
          '1 mark: consequence for the market/resource allocation.',
        ],
        examinerTip: 'In your example, say explicitly who has the information advantage.',
      },
      {
        id: '1.3.4-q2',
        question: 'Examine how information gaps may lead to a misallocation of resources in the market for private pensions.',
        marks: 8,
        commandWord: 'Examine',
        modelAnswer: `An information gap exists when economic agents lack the full or accurate information needed to make rational decisions.

**Under-saving.** Many workers, especially younger ones, underestimate the income they will need in retirement, how long they are likely to live, and how much small contributions grow over time through compound returns. Their perceived marginal private benefit of saving into a pension is therefore lower than the true benefit. As a result, they save less than they would with full information, and pensions are under-consumed, like a merit good. In later life they may have inadequate income and rely more on state benefits, imposing costs on taxpayers.

**Asymmetric information between providers and savers.** Pension products are complex and charges can be difficult to compare. Providers and advisers know far more about fees and investment risks than savers. Some savers may choose high-charge products or be advised into unsuitable schemes because the adviser earns commission, a principal–agent problem. Resources therefore flow to inefficient providers rather than those offering the best value, and savers’ eventual pensions are reduced.

**Evaluation.** The significance of information gaps may be smaller than it appears, because behavioural factors such as present bias mean people may under-save even when informed. The UK’s automatic enrolment scheme, which enrols workers by default, increased participation substantially, suggesting inertia rather than a lack of information was a major cause. Regulation, such as caps on charges in default workplace schemes, has also reduced the scope for exploitation, so the misallocation today may be smaller than in the past.`,
        markScheme: [
          'KAA (6 marks): definition of information gap; two developed explanations (e.g. underestimating benefits → under-saving; asymmetric information/complexity → poor choices/principal–agent); clear link to misallocation; application to pensions.',
          'Evaluation (2 marks): e.g. behavioural biases rather than information; automatic enrolment/defaults; regulation already reduces the gap; magnitude varies between groups.',
        ],
        examinerTip: 'Make the final link explicit: how does the poor decision move resources away from the efficient allocation?',
      },
      {
        id: '1.3.4-q3',
        question: 'Evaluate whether asymmetric information is a significant cause of market failure in the market for second-hand goods sold online.',
        marks: 15,
        commandWord: 'Evaluate',
        modelAnswer: `Asymmetric information occurs when one party to a transaction has more information than the other. In online second-hand markets – for clothes, electronics, cars and furniture – the seller usually knows far more about the item’s condition and history than the buyer, who cannot inspect it before purchase.

**How asymmetric information causes market failure.** Because buyers cannot distinguish high-quality items from poor ones, they will only be willing to pay a price reflecting average quality. Sellers of high-quality items find that this price is below their item’s true value, so they withdraw from the market or sell through other channels. This reduces the average quality of goods for sale, so buyers lower their willingness to pay further. This is Akerlof’s “market for lemons”: adverse selection can shrink the market, and in the extreme the market for good-quality second-hand goods can disappear. Mutually beneficial trades fail to occur, which is a misallocation of resources and a welfare loss.

There is also scope for fraud and misrepresentation: sellers may describe items as “like new” when they are damaged. Buyers who are misled pay prices above the true value, reducing consumer surplus and trust in the market. Over time, lower trust reduces demand and increases the transaction costs of checking items.

**Evaluation – private solutions reduce the problem.** Online platforms have developed powerful mechanisms to reduce asymmetric information. Seller ratings and reviews build reputation, so sellers who misrepresent goods lose future sales. Platforms offer buyer protection schemes that refund buyers if items are not as described, shifting risk back onto sellers. Photographs, detailed descriptions and verification services (e.g. vehicle history checks) further narrow the gap. These signalling and screening devices mean the market functions well enough to support very large volumes of trade, suggesting the “lemons” problem is much smaller in practice than in theory.

**Evaluation – depends on the type of good.** For low-value items like second-hand clothes, any loss from information gaps is small and buyers may accept some risk. For high-value, complex goods such as used cars or electronics with hidden faults, the information gap is larger and the potential loss higher, so asymmetric information is more significant. New sellers without ratings may also struggle to signal quality.

**Evaluation – other causes.** Some problems in online markets stem from other sources, such as counterfeit goods or negative externalities from delivery emissions, so asymmetric information is not the only market failure present.

**Conclusion.** Asymmetric information is a genuine and potentially significant cause of market failure in online second-hand markets because buyers cannot inspect goods. However, its significance has been greatly reduced by reputation systems, buyer protection and the low value of many items. It remains most significant for expensive, complex goods where faults are hidden, and this is where regulation and consumer rights are most valuable.`,
        markScheme: [
          'KAA L3 (7–9): Precise definition; developed analysis of adverse selection/market for lemons and misrepresentation; link to misallocation and welfare loss; strong application to online second-hand markets.',
          'KAA L2 (4–6): Some explanation with limited chains or application.',
          'KAA L1 (1–3): Definitions or generic statements.',
          'Evaluation L3 (5–6): Private solutions (ratings, buyer protection), variation by value/complexity of good, other causes, supported judgement.',
          'Evaluation L2 (3–4): Some evaluation, partially developed.',
          'Evaluation L1 (1–2): Assertions.',
        ],
        examinerTip: 'Top answers recognise that markets develop their own responses to information problems and judge how effective they are in the specific context.',
      },
    ],
    examinerAdvice: [
      'Specify who lacks information and what information is missing.',
      'Link the information gap to a change in perceived costs/benefits, then to quantity and misallocation.',
      'Use technical terms such as adverse selection and moral hazard where appropriate, but explain them in context.',
      'Distinguish information gaps from behavioural biases in evaluation.',
    ],
    commonMistakes: [
      'Using “asymmetric information” to mean any lack of information, rather than one side knowing more than the other.',
      'Describing the information gap without explaining how it misallocates resources.',
      'Confusing adverse selection (before the contract) with moral hazard (after the contract).',
      'Assuming that providing information will automatically change behaviour.',
      'Forgetting that producers, not just consumers, can lack information.',
    ],
  },
  flashcards: [
    { id: '1.3.4-f1', front: 'Define asymmetric information.', back: 'When one party to a transaction has more or better information than the other.' },
    { id: '1.3.4-f2', front: 'Define symmetric information.', back: 'When all parties have access to the same relevant information.' },
    { id: '1.3.4-f3', front: 'How do information gaps affect demerit goods?', back: 'Consumers underestimate costs/overestimate benefits → over-consumption.' },
    { id: '1.3.4-f4', front: 'What is adverse selection?', back: 'Hidden information before a deal means high-risk buyers or low-quality goods dominate the market.' },
    { id: '1.3.4-f5', front: 'What is moral hazard?', back: 'Taking more risks because you do not bear the full cost, e.g. after being insured.' },
    { id: '1.3.4-f6', front: 'What is the “market for lemons”?', back: 'Akerlof’s model: buyers can’t judge quality, pay an average price, good sellers leave, quality falls – the market may collapse.' },
    { id: '1.3.4-f7', front: 'Name two private solutions to asymmetric information.', back: 'Warranties, brand reputation, reviews/ratings, independent inspections, buyer protection.' },
    { id: '1.3.4-f8', front: 'Evaluation: why might information provision fail to reduce smoking?', back: 'Addiction and behavioural biases mean people may not act on information; demand is habitual and price inelastic.' },
  ],
};

const t141: TopicContent = {
  code: '1.4.1',
  specOutcomes: [
    { ref: 'a', text: 'Explain why governments intervene to correct market failure, and use diagrams to analyse indirect taxes (both specific and ad valorem), subsidies, and maximum and minimum prices in a range of markets.' },
    { ref: 'b', text: 'Explain and assess other forms of intervention: tradable pollution permits, state provision of public goods, providing information, and regulation.' },
  ],
  summary:
    'Governments intervene to move markets closer to the social optimum when they fail. Tools include indirect taxes, subsidies, maximum and minimum prices, tradable pollution permits, state provision, information provision and regulation – each with distinctive strengths and weaknesses.',
  knowledge: {
    notes: {
      simple: `When markets fail, the government can step in to try to get closer to the best outcome for society. The main tools are:

- **Indirect taxes** – make harmful goods more expensive (e.g. tobacco duty, sugar levy). A **specific** tax is a fixed amount per unit; an **ad valorem** tax is a percentage of the price (e.g. VAT).
- **Subsidies** – payments to producers to make beneficial goods cheaper (e.g. for renewable energy or public transport).
- **Maximum prices** – a legal price ceiling to keep essential goods affordable (e.g. a cap on energy bills or rents).
- **Minimum prices** – a legal price floor to stop goods being too cheap (e.g. minimum price per unit of alcohol in Scotland).
- **Tradable pollution permits** – firms are given or sold permits to pollute, which they can buy and sell.
- **State provision** – government provides public goods like defence and street lighting.
- **Information provision** – campaigns and labels to fill information gaps.
- **Regulation** – rules and laws, such as bans, age limits or emissions standards.

Each tool can help, but each also has costs and side effects.`,
      standard: `The **purpose of intervention** is to correct market failure – to move output and price towards the social optimum where MSB = MSC – and sometimes to achieve equity.

**Indirect taxes.** A **specific (unit) tax** is a fixed amount per unit, shifting supply vertically upward by the tax (parallel shift). An **ad valorem tax** is a percentage of price, so the supply curve pivots upward, with the gap widening as price rises. On a negative externality, a tax equal to the MEC at the optimum shifts MPC to MSC, internalising the externality. The **incidence** of the tax is split between consumers (higher price) and producers (lower price received), depending on PED and PES: the more inelastic side bears more of the burden. Government revenue = tax per unit × quantity after tax.

**Subsidies.** A per-unit payment to producers shifts supply downward/right by the subsidy. Price falls and quantity rises towards the social optimum for goods with positive externalities. The benefit is shared between consumers (lower price) and producers (higher price received). Cost to government = subsidy per unit × new quantity.

**Maximum prices** are set below the equilibrium price to make goods affordable. They create excess demand (shortage) because Qd > Qs at the ceiling, leading to rationing, queues and possibly black markets.

**Minimum prices** are set above equilibrium to discourage consumption of demerit goods or to raise producers’ incomes. They create excess supply (surplus); for demerit goods the aim is reduced consumption, for agricultural products government may need to buy up the surplus.

**Tradable pollution permits** cap total emissions; firms that cut pollution cheaply can sell spare permits to firms for which reducing pollution is more expensive, so the cap is met at minimum cost.

**State provision** overcomes the free rider problem for public goods and ensures access to merit goods, funded by taxation.

**Provision of information** (campaigns, labelling, mandatory disclosure) addresses information gaps.

**Regulation** uses legal rules – bans, limits, standards, licensing – backed by penalties, e.g. emission standards or minimum age laws.`,
      advanced: `Choosing between tools involves trade-offs. Market-based instruments (taxes, subsidies, permits) preserve the price mechanism and allow firms with low abatement costs to cut pollution most, so they tend to be more efficient than uniform regulation. However, they require accurate information about MEC or MEB, and their effect on quantity is uncertain when elasticities are unknown. Permits fix the quantity of pollution with certainty but leave the price uncertain; taxes fix the price but leave the quantity uncertain – a key point when the damage from exceeding a threshold is severe.

Regulation offers certainty and is suitable for very harmful activities (e.g. banning toxic substances), but it provides no incentive to reduce pollution below the standard and can be costly to enforce. Price controls are blunt: maximum prices help those who obtain the good but harm those who cannot, and can reduce supply in the long run (e.g. rent controls reducing rental housing). Minimum prices are regressive if poorer consumers spend a larger share of income on the good.

Distributional effects matter: indirect taxes are often regressive; subsidies may benefit producers more than consumers if supply is inelastic. In practice, governments combine tools – the UK uses taxes, regulation and information together to tackle smoking – because a single instrument rarely addresses all the failures in a market.`,
    },
    definitions: [
      { term: 'Indirect tax', definition: 'A tax on expenditure on goods and services, paid to the government by producers, which increases costs of production and shifts the supply curve upward.' },
      { term: 'Specific (unit) tax', definition: 'An indirect tax of a fixed amount per unit sold, causing a parallel upward shift of the supply curve.' },
      { term: 'Ad valorem tax', definition: 'An indirect tax levied as a percentage of the price, causing the supply curve to pivot upward, with the gap increasing as price rises (e.g. VAT).' },
      { term: 'Subsidy', definition: 'A payment from the government to producers to reduce their costs, shifting supply downward and encouraging higher output and lower prices.' },
      { term: 'Maximum price', definition: 'A legally imposed price ceiling set below the equilibrium price, above which the good cannot be sold.' },
      { term: 'Minimum price', definition: 'A legally imposed price floor set above the equilibrium price, below which the good cannot be sold.' },
      { term: 'Tradable pollution permits', definition: 'Permits allowing a firm to emit a set quantity of pollution; the total is capped and firms can buy and sell permits, creating a market price for pollution.' },
      { term: 'Regulation', definition: 'Rules and laws imposed by government, enforced by penalties, that control the behaviour of producers or consumers.' },
    ],
    theories: [
      { name: 'Internalising externalities (Pigou)', explanation: 'A tax or subsidy equal to the marginal external cost or benefit at the optimum makes agents face the full social cost or benefit, moving the market to MSB = MSC.' },
      { name: 'Tax incidence', explanation: 'The burden of an indirect tax is shared between consumers and producers according to relative elasticities; the more inelastic side bears more of the tax.' },
      { name: 'Cap-and-trade', explanation: 'By fixing total emissions and allowing trading, permits ensure pollution is reduced by the firms that can do so most cheaply, minimising the total cost of meeting the cap.' },
    ],
    equations: [
      { name: 'Tax revenue (specific tax)', formula: 'Tax revenue = tax per unit × quantity sold after tax', notes: 'Shown as the rectangle between the two supply curves up to the new quantity.' },
      { name: 'Consumer incidence', formula: 'Consumer burden per unit = new price paid − original price', notes: 'Total consumer burden = this × new quantity.' },
      { name: 'Producer incidence', formula: 'Producer burden per unit = original price − (new price − tax)', notes: 'Consumer burden + producer burden = tax per unit.' },
      { name: 'Ad valorem tax per unit', formula: 'Tax per unit = tax rate × pre-tax price', notes: 'E.g. at 20% VAT, a good with a pre-tax price of £10 bears £2 of tax.' },
      { name: 'Cost of a subsidy', formula: 'Government cost = subsidy per unit × quantity after subsidy', notes: 'Shared between lower consumer price and higher price received by producers.' },
      { name: 'Excess demand/supply under price controls', formula: 'Shortage = Qd − Qs (maximum price); Surplus = Qs − Qd (minimum price)', notes: 'Measured at the controlled price.' },
    ],
    assumptions: [
      'The government can identify the market failure and estimate the external costs or benefits.',
      'Producers and consumers respond to price signals as predicted by demand and supply analysis.',
      'Interventions can be enforced, with limited evasion (e.g. black markets, smuggling).',
      'Other things remain equal when analysing the effects on price and quantity.',
    ],
  },
  understanding: {
    explanation: {
      simple: `A tax on a harmful good makes it more expensive to produce, so firms supply less at each price, the price goes up and people buy less. A subsidy does the opposite: it lowers costs, so firms supply more, the price falls and people buy more of something good for society. A maximum price keeps the price low, but because firms supply less and people want more, there is a shortage. A minimum price keeps the price high, so people buy less – useful for something like cheap strong alcohol. Permits put a limit on pollution and let firms trade, so the firms that can cut pollution cheaply do so. Rules, information and direct provision fill the gaps that prices cannot.`,
      standard: `**Indirect tax diagram:** supply shifts from S to S + tax (parallel for specific, pivot for ad valorem). Price rises from P1 to P2 and quantity falls from Q1 to Q2. The vertical distance between the curves at Q2 is the tax per unit. The consumer burden is (P2 − P1) × Q2; the producer burden is (P1 − P3) × Q2, where P3 is the price producers receive after tax. Tax revenue is the rectangle (P2 − P3) × Q2. If the tax equals MEC, the new equilibrium is at the social optimum and the welfare loss triangle is removed.

**Subsidy diagram:** supply shifts from S to S + subsidy (downwards). Price falls to P2, producers receive P3 (= P2 + subsidy), quantity rises to Q2. Government cost is the rectangle (P3 − P2) × Q2. For goods with positive externalities, this moves output towards Q*.

**Maximum price diagram:** a horizontal line below equilibrium; at Pmax, Qs falls and Qd rises, giving a shortage. **Minimum price diagram:** a horizontal line above equilibrium; Qd falls and Qs rises, giving a surplus.

**Permits:** the regulator sets a cap and allocates permits. Firms with low costs of abatement cut emissions and sell permits; high-cost firms buy them. Over time, reducing the cap raises the permit price and strengthens the incentive to invest in clean technology.`,
      advanced: `Which side of the market bears a tax matters for both efficiency and fairness. With inelastic demand (tobacco, fuel), most of the tax falls on consumers and quantity changes little, so the tax raises revenue but does little to correct over-consumption, and it is regressive. With elastic demand, quantity falls more but producers bear more of the burden. Subsidies face the mirror-image issue: when supply is inelastic, much of the subsidy raises producers’ prices rather than increasing output. The effectiveness of each tool therefore depends on elasticities, on the accuracy of the government’s information, and on how agents adapt over time (e.g. finding substitutes, evasion, lobbying).`,
    },
    steps: [
      'Identify the market failure and whether output is too high, too low or missing.',
      'Select an appropriate tool: tax/regulation/permits for over-production; subsidy/state provision/information for under-consumption; state provision for public goods.',
      'Draw the diagram: show the original equilibrium, the shift or price control, and the new equilibrium.',
      'Explain the change in price and quantity and compare it with the social optimum.',
      'Calculate or identify revenue/cost and the incidence on consumers and producers.',
      'Analyse impacts on stakeholders, including distributional effects.',
      'Evaluate effectiveness: elasticities, information, enforcement, time period, unintended consequences.',
    ],
    examples: [
      { title: 'Soft Drinks Industry Levy', body: 'Introduced in the UK in 2018, the levy charges producers according to the sugar content of soft drinks. Many manufacturers reformulated drinks to reduce sugar before it came into force, avoiding the higher rates.', kind: 'real-world' },
      { title: 'Minimum unit pricing of alcohol', body: 'Scotland introduced a minimum price per unit of alcohol in 2018, targeting cheap, high-strength drinks; Wales followed in 2020.', kind: 'real-world' },
      { title: 'Energy price cap', body: 'Since 2019 Ofgem has set a cap on the default tariffs charged to most UK household energy customers – a form of maximum price.', kind: 'real-world' },
      { title: 'Emissions trading', body: 'The EU Emissions Trading System began in 2005; after leaving the EU, the UK launched its own UK Emissions Trading Scheme in 2021, covering sectors such as power generation and heavy industry.', kind: 'real-world' },
      { title: 'Illustrative tax incidence', body: 'A £2 specific tax raises the market price from £10 to £11.50 and quantity falls to 800 units. Consumers bear £1.50 per unit (£1,200 in total), producers £0.50 per unit (£400), and tax revenue is £2 × 800 = £1,600. (Hypothetical figures.)', kind: 'illustrative' },
    ],
    diagrams: ['indirect-tax', 'subsidy', 'maximum-price', 'minimum-price', 'negative-externality', 'positive-externality'],
  },
  analysis: {
    chains: [
      {
        title: 'Indirect tax on a negative externality',
        steps: [
          'Government imposes a specific tax equal to the estimated MEC on petrol.',
          'Firms’ costs rise, so supply shifts upward by the amount of the tax.',
          'Price rises and quantity demanded falls, moving output towards the social optimum.',
          'Because demand for petrol is price inelastic in the short run, consumers bear most of the tax and quantity falls only slightly.',
          'The government raises significant revenue that could fund public transport, which increases the PED for car travel in the long run.',
        ],
      },
      {
        title: 'Maximum price on rents',
        steps: [
          'Government sets a maximum rent below the market equilibrium to improve affordability.',
          'Existing tenants benefit from lower rents, increasing their disposable income.',
          'Quantity demanded rises while landlords supply fewer properties, creating a shortage.',
          'Rationing occurs through waiting lists, and some landlords may let property informally or under-maintain it.',
          'In the long run, supply becomes more elastic as landlords exit, so the shortage worsens – an unintended consequence.',
        ],
      },
      {
        title: 'Tradable pollution permits',
        steps: [
          'Regulator caps total emissions and issues permits.',
          'Firm A can cut emissions cheaply, so it reduces pollution and sells surplus permits.',
          'Firm B faces high abatement costs, so it buys permits rather than cutting emissions.',
          'The cap is met at the lowest total cost to the economy.',
          'As the cap is tightened over time, permit prices rise, increasing incentives to invest in cleaner technology.',
        ],
      },
    ],
    shortVsLongRun: 'In the short run, demand and supply are usually more price inelastic, so taxes and minimum prices change quantities only modestly and mostly change prices and revenues; maximum prices create relatively small shortages. In the long run, consumers find substitutes and firms change technology, so taxes have larger effects on quantity, subsidies stimulate new investment and capacity, but maximum prices can cause much larger shortages as supply falls (e.g. landlords leaving the rental market). Permits and regulation can induce innovation over time, lowering the cost of meeting environmental targets. Information campaigns often work slowly by changing social norms.',
    microMacroLinks: [
      'Links to 1.2.9 indirect taxes and subsidies: incidence and the use of supply and demand diagrams to calculate revenue and burden.',
      'Links to 1.2.3 and 1.2.5: PED and PES determine the incidence and effectiveness of taxes and subsidies.',
      'Links to 1.4.2 government failure: each tool can cause distortion of price signals, unintended consequences or excessive administrative costs.',
      'Links to 2.6.2 fiscal policy: indirect tax revenues and subsidy spending affect the government budget; 4.5.2 covers taxation more broadly.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Information problems', body: 'To set a tax or subsidy correctly, government must know MEC or MEB. Over- or under-estimating them pushes output away from the optimum.' },
      { title: 'Elasticities', body: 'With inelastic demand, taxes raise revenue but cut consumption little and are regressive; with inelastic supply, subsidies largely raise producer prices rather than output.' },
      { title: 'Unintended consequences', body: 'Maximum prices create shortages and black markets; minimum prices may lead to surpluses or encourage switching to illegal substitutes; high taxes encourage smuggling.' },
      { title: 'Administrative and enforcement costs', body: 'Regulation and permit schemes need monitoring and enforcement; these costs can outweigh the benefits if the market failure is small.' },
      { title: 'Equity', body: 'Indirect taxes and minimum prices tend to be regressive; subsidies can be poorly targeted and benefit those who would have consumed anyway.' },
      { title: 'Combination of policies', body: 'Market failures often have several causes, so a mix (e.g. tax plus information plus regulation) is usually more effective than a single tool.' },
    ],
    stakeholders: [
      { group: 'Consumers', impact: 'Pay higher prices under taxes and minimum prices; benefit from subsidies, maximum prices (if they can buy) and information.' },
      { group: 'Producers', impact: 'Face higher costs from taxes and regulation, lower revenue under maximum prices; gain from subsidies; may profit from selling permits.' },
      { group: 'Government', impact: 'Gains revenue from taxes and auctioned permits; bears the cost of subsidies, state provision, information campaigns and enforcement.' },
      { group: 'Third parties', impact: 'Gain from reduced external costs or increased external benefits.' },
      { group: 'Low-income households', impact: 'Often bear a larger proportional burden of indirect taxes and minimum prices.' },
    ],
    limitations: [
      'Diagrams assume linear curves and a known social optimum.',
      'Static analysis ignores dynamic effects such as innovation and changes in behaviour over time.',
      'Policies interact with other markets (substitutes and complements) which simple diagrams do not show.',
    ],
    advanced: 'A top-band response chooses the appropriate tool for the specific type of market failure, uses accurate diagrams to show the movement towards (or away from) the social optimum, and then evaluates in context. It recognises that market-based tools are efficient but information-hungry, that regulation provides certainty but weak incentives, and that price controls are blunt instruments with predictable unintended consequences. The strongest answers weigh effectiveness against equity and administrative cost, consider elasticity in the short and long run, and conclude that the best policy is often a combination tailored to the market, with any judgement explicitly conditional on factors such as PED, enforceability and the accuracy of government information.',
  },
  exam: {
    questions: [
      {
        id: '1.4.1-q1',
        question: 'Before a specific tax, the equilibrium price of a good was £4 and 10,000 units were sold. After a tax of £1.50 per unit, the price rises to £5 and 8,000 units are sold. Calculate the tax revenue and the share of the tax paid by consumers.',
        marks: 4,
        commandWord: 'Calculate',
        modelAnswer: `Tax revenue = tax per unit × quantity after tax = £1.50 × 8,000 = **£12,000** (2 marks).

Consumer burden per unit = new price − old price = £5 − £4 = £1. Total consumer burden = £1 × 8,000 = £8,000. Share paid by consumers = £8,000 ÷ £12,000 = **2/3 (about 66.7%)** (2 marks). Producers pay the remaining £0.50 per unit (£4,000).`,
        markScheme: [
          '1 mark: correct method for tax revenue (tax × new quantity).',
          '1 mark: £12,000.',
          '1 mark: consumer burden per unit £1 or total £8,000.',
          '1 mark: correct share – 2/3 or 66.7% (accept £8,000 if framed as consumers’ share).',
        ],
        examinerTip: 'Use the quantity AFTER the tax, not before. Show your workings for method marks.',
      },
      {
        id: '1.4.1-q2',
        question: 'Assess the effectiveness of a minimum price per unit of alcohol in reducing the market failure associated with alcohol consumption.',
        marks: 12,
        commandWord: 'Assess',
        modelAnswer: `Alcohol is a demerit good: it is over-consumed because consumers underestimate the private costs (information gaps) and because consumption creates negative externalities such as NHS treatment costs, crime and lost productivity. MSB lies below MPB, so the free market quantity exceeds the social optimum.

**How a minimum price works.** A minimum price per unit of alcohol is a price floor set above the equilibrium price of cheap, high-strength drinks. [Diagram: minimum price above equilibrium, Qd falls from Qe to Q1, excess supply Qs–Qd.] Because the price can no longer fall below the floor, the price of the cheapest products rises and quantity demanded falls. It is targeted: products priced above the floor (most drinks in pubs, more expensive wines) are unaffected, so the policy focuses on the cheap, strong alcohol most associated with harmful drinking. Unlike a tax, it does not raise revenue for the government; the extra revenue goes to retailers and producers.

**Arguments that it is effective.** Heavy drinkers disproportionately buy cheap, strong alcohol, so the policy targets those generating the greatest external costs. It cannot be undercut by supermarkets using alcohol as a loss leader, which a tax can be if retailers absorb it. Scotland introduced minimum unit pricing in 2018, and Wales followed in 2020, indicating policymakers judged it likely to be effective.

**Evaluation.** First, demand for alcohol among dependent drinkers is highly price inelastic, so quantity may fall only slightly; drinkers may instead cut spending on food or other essentials, harming welfare. Second, the policy is regressive: low-income moderate drinkers pay more, while wealthier drinkers buying premium products are largely unaffected. Third, there are unintended consequences, such as cross-border purchases or switching to illicit alcohol, although these are limited if the price difference is small. Fourth, the extra revenue goes to retailers rather than the government, so it cannot fund treatment services, unlike a duty increase. Finally, its effectiveness depends on setting the floor at the right level and adjusting it for inflation; if not uprated, its real value erodes.

**Judgement.** A minimum price is likely to be more effective than a general tax at targeting harmful drinking, but its impact is limited by inelastic demand among the heaviest drinkers. It is most effective when combined with information campaigns and treatment services.`,
        markScheme: [
          'KAA L3 (6–8): Explains market failure in alcohol; accurate minimum price diagram; developed analysis of how the floor reduces consumption of cheap alcohol; comparison with tax; application.',
          'KAA L2 (3–5): Some analysis, possibly with diagram errors or limited development.',
          'KAA L1 (1–2): Basic knowledge only.',
          'Evaluation L2 (3–4): Substantiated evaluation, e.g. PED of heavy drinkers, regressive effects, revenue to retailers, unintended consequences, need to uprate, combination of policies; judgement.',
          'Evaluation L1 (1–2): Limited or unsupported evaluation.',
        ],
        examinerTip: 'Use the diagram but focus on effectiveness – who is affected and how much consumption actually changes.',
      },
      {
        id: '1.4.1-q3',
        question: 'Evaluate whether tradable pollution permits are a better method than indirect taxation for reducing carbon emissions.',
        marks: 25,
        commandWord: 'Evaluate',
        modelAnswer: `Carbon emissions are a negative externality: firms and consumers burning fossil fuels impose external costs, such as climate change, on third parties now and in the future. Because MSC exceeds MPC, the free market over-produces carbon-intensive goods, creating a welfare loss. Two market-based ways to internalise this externality are indirect taxation (a carbon tax) and tradable pollution permits (cap-and-trade).

**Indirect taxation.** A carbon tax charges firms a fixed amount per tonne of CO₂ emitted. This raises their costs, shifting supply upward from MPC towards MSC. Price rises and output falls towards the social optimum. [Diagram: negative externality with tax shifting S = MPC up to MSC; new equilibrium at Q*.] If the tax equals the marginal external cost at the optimum, the welfare loss triangle is removed. Taxes give a clear and predictable price signal, are relatively simple to administer through the existing tax system, and raise revenue that could fund green investment or compensate low-income households.

**Tradable permits.** Under cap-and-trade, the government sets a cap on total emissions and issues permits equal to the cap, either free or by auction. Each permit allows one tonne of emissions. Firms that can cut emissions cheaply do so and sell spare permits; firms with high abatement costs buy permits. This means the target is met at the lowest total cost to the economy. The key advantage is certainty over quantity: emissions cannot exceed the cap. The cap can be lowered over time, raising the permit price and strengthening incentives to invest in clean technology. The EU Emissions Trading System has operated since 2005, and the UK launched its own scheme in 2021.

**Evaluation of permits.** First, permits fix quantity but not price, so the carbon price can be volatile. In the first phase of the EU ETS, too many permits were issued, and the price fell sharply, weakening incentives – an example of government failure caused by information gaps. Second, if permits are given free (grandfathering), firms may receive windfall gains and government receives no revenue. Third, administration and monitoring costs are high, as emissions must be measured and verified for every participating firm, so permits are best suited to large emitters such as power stations and heavy industry rather than households and transport.

**Evaluation of taxes.** A tax fixes price but not quantity. If demand for energy is price inelastic, emissions may fall only slightly while the tax mainly raises revenue, so climate targets may be missed. Taxes on energy are regressive, as poorer households spend a larger share of income on heating and fuel. Setting the right rate requires knowledge of MEC, which is highly uncertain for climate change, given its global and long-term nature. Taxes can also be politically unpopular, making governments reluctant to raise them, as illustrated by repeated freezes in UK fuel duty.

**Further evaluation – the nature of the externality.** Because climate damage is linked to the total stock of carbon in the atmosphere and there may be dangerous thresholds, certainty over quantity is particularly valuable, which favours permits. However, in sectors with many small emitters, a tax is easier to implement. Both instruments face the problem of carbon leakage: if firms face higher costs in the UK, production may shift to countries without carbon pricing, so global emissions may not fall. Border carbon adjustments may be needed for either tool to be fully effective.

**Conclusion.** Neither instrument is unambiguously better. Permits are better where certainty over the total level of emissions matters and where a small number of large, measurable emitters can be monitored – making them well suited to power generation and heavy industry. Taxes are better where emitters are numerous and dispersed, such as road transport and domestic heating, and where a predictable price is needed for long-term investment. The most effective approach is therefore likely to be a combination: permits for large industrial emitters with a price floor to reduce volatility, and taxes or regulation for other sectors, together with measures to protect low-income households and prevent carbon leakage.`,
        markScheme: [
          'KAA L4 (13–16): Precise explanation of carbon emissions as a negative externality; accurate diagram; developed analysis of both carbon taxes and permits, including cap-and-trade mechanism and cost-minimising property; strong application (e.g. EU/UK ETS).',
          'KAA L3 (9–12): Good analysis of both methods but less developed or less applied.',
          'KAA L2 (5–8): Some relevant analysis, mainly of one method or with diagram errors.',
          'KAA L1 (1–4): Descriptive answer with little analysis.',
          'Evaluation L3 (7–9): Weighs price certainty vs quantity certainty, information problems (e.g. over-allocation), administrative costs, regressive effects, PED, carbon leakage, sector suitability; reasoned conclusion.',
          'Evaluation L2 (4–6): Some evaluation with partial support.',
          'Evaluation L1 (1–3): Assertions or generic evaluation.',
        ],
        examinerTip: 'A comparative question needs explicit comparison throughout, not two separate essays. The tax-fixes-price/permits-fix-quantity contrast is a strong evaluative hook.',
      },
    ],
    examinerAdvice: [
      'Match the intervention to the market failure and say how it moves the market towards MSB = MSC.',
      'Draw diagrams accurately: specific tax = parallel shift; ad valorem = pivot; maximum price below equilibrium; minimum price above.',
      'Use the incidence of taxes and subsidies, and link it to elasticity.',
      'Always consider unintended consequences and administrative costs – this is where evaluation marks are found.',
      'Compare at least two interventions when asked for the “best” policy, and reach a conditional judgement.',
    ],
    commonMistakes: [
      'Drawing a maximum price above equilibrium or a minimum price below it (these would have no effect).',
      'Shifting demand rather than supply when showing an indirect tax or producer subsidy.',
      'Calculating tax revenue using the original quantity instead of the post-tax quantity.',
      'Drawing an ad valorem tax as a parallel shift.',
      'Assuming a tax will eliminate consumption, or that consumers pay all of the tax.',
      'Describing tradable permits without explaining why trading minimises the cost of reducing pollution.',
    ],
  },
  flashcards: [
    { id: '1.4.1-f1', front: 'Specific vs ad valorem tax – how does each shift supply?', back: 'Specific: parallel upward shift. Ad valorem: pivots upward, gap widens as price rises.' },
    { id: '1.4.1-f2', front: 'Formula: tax revenue?', back: 'Tax per unit × quantity sold after the tax.' },
    { id: '1.4.1-f3', front: 'Who bears more of a tax when demand is price inelastic?', back: 'Consumers.' },
    { id: '1.4.1-f4', front: 'Where is a maximum price set and what does it cause?', back: 'Below equilibrium; causes excess demand (shortage).' },
    { id: '1.4.1-f5', front: 'Where is a minimum price set and what does it cause?', back: 'Above equilibrium; causes excess supply (surplus) and lower consumption.' },
    { id: '1.4.1-f6', front: 'Why do tradable permits minimise the cost of cutting pollution?', back: 'Firms that can abate cheaply cut emissions and sell permits; high-cost firms buy them, so the cap is met at least total cost.' },
    { id: '1.4.1-f7', front: 'Diagram reasoning: what happens with a subsidy on a good with positive externalities?', back: 'Supply shifts down/right, price falls, quantity rises towards Q* where MSB = MSC.' },
    { id: '1.4.1-f8', front: 'Evaluation: taxes vs permits in one line?', back: 'Taxes give price certainty but uncertain quantity; permits give quantity certainty but uncertain price.' },
  ],
};

const t142: TopicContent = {
  code: '1.4.2',
  specOutcomes: [
    { ref: 'a', text: 'Understand government failure as government intervention that makes society worse off overall – a net welfare loss compared with not intervening, or with a different intervention.' },
    { ref: 'b', text: 'Explain the causes of government failure: distorting price signals, unintended consequences, excessive administrative costs, and governments having incomplete or inaccurate information.' },
    { ref: 'c', text: 'Apply the idea of government failure to a range of real markets, such as housing, agriculture, energy, transport and the environment.' },
  ],
  summary:
    'Government failure occurs when intervention in a market leads to a net welfare loss – a worse allocation of resources than before. It is caused by distorted price signals, unintended consequences, excessive administrative costs and information gaps, and it means that market failure does not automatically justify intervention.',
  knowledge: {
    notes: {
      simple: `Governments step in to fix market failures, but sometimes their actions make things worse. This is called **government failure**: when intervention leads to a **net welfare loss** – society ends up worse off than if the government had done nothing (or had chosen a better policy).

Main causes:
- **Distortion of price signals** – taxes, subsidies or price controls stop prices showing what people really want, so resources go to the wrong places.
- **Unintended consequences** – policies have side effects nobody planned for, e.g. high cigarette taxes encouraging smuggling.
- **Excessive administrative costs** – running, monitoring and enforcing a policy costs more than the benefit it brings.
- **Information gaps** – the government does not know enough (e.g. how big an external cost is), so it sets the policy at the wrong level.

So, before intervening, governments should ask: will this actually make things better?`,
      standard: `**Government failure** occurs when government intervention in a market results in a **net welfare loss**: the costs of intervention exceed the benefits, or the allocation of resources becomes less efficient than the free market outcome. It can occur even when the original market failure is real.

**Causes of government failure:**
1. **Distortion of price signals.** Intervention changes prices so they no longer reflect relative scarcity and consumer preferences. Subsidies can lead to over-production (e.g. agricultural surpluses); maximum prices cause shortages; taxes set too high push output below the social optimum.
2. **Unintended consequences.** Agents respond in unexpected ways: high taxes encourage smuggling and black markets; rent controls reduce the supply and quality of rental housing; bans may push activity underground; a policy targeting one problem may worsen another (e.g. incentives for diesel cars reduced CO₂ but increased local air pollution).
3. **Excessive administrative costs.** Designing, monitoring and enforcing policies uses scarce resources. If these costs exceed the welfare gain from correcting the market failure, there is a net loss. Complex schemes, such as permits or means-tested subsidies, can be costly.
4. **Information gaps.** Governments often lack accurate information about MEC, MEB, consumer preferences or elasticities. A tax set above MEC over-corrects; a permit scheme with too many permits fails to reduce pollution.

Other causes discussed in wider reading include **political self-interest** (short-termism around elections, lobbying and regulatory capture), **conflicting objectives** and **policy myopia**, though the spec focuses on the four above.

Government failure can be shown on a diagram: if a tax pushes output below Q* (the social optimum), a new welfare loss triangle appears – this time from under-production.`,
      advanced: `Government failure reframes the policy debate from “markets fail, so government should act” to a comparison of imperfect alternatives: an imperfect market versus imperfect intervention. Public choice theory explains why: politicians and bureaucrats may pursue votes, budgets or careers rather than social welfare, and concentrated interest groups lobby more effectively than dispersed consumers, leading to regulatory capture.

Identifying government failure is difficult. It requires a counterfactual – what would have happened without the policy – and a valuation of welfare effects, both of which are contested. A policy can be a partial success (it reduces the market failure) but still fail on cost-effectiveness. Some apparent failures reflect deliberate trade-offs, for example accepting some inefficiency to achieve equity, which is a value judgement rather than a failure.

Government failure is also dynamic. Policies can become outdated (e.g. price floors not uprated), and agents adapt to exploit loopholes over time. Good policy design responds with sunset clauses, evaluation, pilots and independent bodies (e.g. the OBR for fiscal forecasts, Ofgem and the CMA for regulation) to reduce information gaps and political bias. The most robust conclusion is usually that the risk of government failure argues for careful, well-targeted and reviewable intervention rather than for no intervention at all.`,
    },
    definitions: [
      { term: 'Government failure', definition: 'When government intervention in a market results in a net welfare loss, leading to a less efficient allocation of resources than would otherwise occur.' },
      { term: 'Net welfare loss', definition: 'A situation where the total costs of an action (including administrative and unintended costs) exceed its total benefits to society.' },
      { term: 'Distortion of price signals', definition: 'When intervention causes prices to stop reflecting true scarcity and preferences, so that resources are misallocated.' },
      { term: 'Unintended consequences', definition: 'Unplanned and unforeseen effects of a policy that arise as economic agents change their behaviour in response to it.' },
      { term: 'Administrative costs', definition: 'The costs of designing, implementing, monitoring and enforcing a policy.' },
      { term: 'Regulatory capture', definition: 'When a regulator comes to act in the interests of the firms it regulates rather than the public interest.' },
    ],
    theories: [
      { name: 'Public choice theory', explanation: 'Politicians, civil servants and voters act in their own self-interest, which can lead to policies that serve particular groups or electoral cycles rather than social welfare.' },
      { name: 'Law of unintended consequences', explanation: 'Because agents adapt to policies, interventions often produce effects that were not anticipated, some of which offset the intended benefits.' },
      { name: 'Comparing imperfect alternatives', explanation: 'Policy should be judged by comparing the imperfect market outcome with the realistic (imperfect) outcome of intervention, not an ideal.' },
    ],
    equations: [
      { name: 'Net welfare effect of intervention', formula: 'Net welfare change = welfare gain from correcting market failure − (new welfare losses + administrative costs + costs of unintended consequences)', notes: 'Government failure exists when this is negative.' },
    ],
    assumptions: [
      'There is a measurable social optimum against which outcomes can be compared.',
      'The counterfactual (what would happen without intervention) can be estimated.',
      'Economic agents respond to incentives created by policy, sometimes in unexpected ways.',
      'Governments may have imperfect information and may face political pressures.',
    ],
  },
  understanding: {
    explanation: {
      simple: `Imagine the government wants to cut pollution and puts a very high tax on a product. If the tax is too high, firms make far less than society actually wants, and some might move abroad, costing jobs while the pollution simply happens somewhere else. Or imagine the government caps rents to help tenants: landlords sell up, so there are fewer homes to rent and people wait longer. In both cases the government tried to help but people reacted in ways that made the overall result worse. That is government failure.`,
      standard: `Government failure usually arises through one of four channels. **Information gaps** mean the policy is mis-calibrated – a tax or subsidy set at the wrong level moves the market past the social optimum, creating a new welfare loss. **Distorted price signals** mean producers and consumers respond to artificial prices: subsidies encourage over-production and dependence; maximum prices discourage supply. **Unintended consequences** arise because agents adapt: they evade taxes, switch to substitutes that may be more harmful, or exploit loopholes. **Administrative costs** absorb resources: enforcement agencies, compliance costs for firms and monitoring systems. If these combined costs exceed the gain from correcting the original market failure, the intervention causes a net welfare loss.

On a diagram, government failure can be illustrated by showing a tax that shifts supply beyond MSC so that output falls below Q*, or a subsidy that pushes output beyond Q*. The resulting triangle shows the new welfare loss caused by over-correction.`,
      advanced: `Government failure is not simply the opposite of market failure; the two can coexist. A policy might reduce a market failure while creating a smaller government failure, producing a net gain overall. The analytical task is to weigh the magnitudes. Evaluation should also consider whether the failure is inherent in the type of policy (e.g. price controls always create shortages or surpluses) or due to poor design that could be fixed (e.g. over-allocation of permits, failure to uprate a minimum price). This distinction determines whether the remedy is to abandon intervention or to improve it.`,
    },
    steps: [
      'Identify the original market failure and the government’s intended outcome.',
      'Describe the intervention and how it was supposed to move the market towards the social optimum.',
      'Identify which cause(s) of government failure apply: price distortion, unintended consequences, administrative costs or information gaps.',
      'Explain how agents responded and what new inefficiency or cost arose.',
      'Compare the welfare gain from correcting the market failure with the new costs.',
      'Judge whether there is a net welfare loss, and whether better policy design could avoid it.',
    ],
    examples: [
      { title: 'Common Agricultural Policy surpluses', body: 'In the 1970s and 1980s, guaranteed minimum prices for farmers under the EU’s Common Agricultural Policy led to large surpluses, popularly known as “butter mountains” and “wine lakes”, which had to be stored or disposed of at public expense.', kind: 'real-world' },
      { title: 'Over-allocation of permits in the EU ETS', body: 'In the first phase of the EU Emissions Trading System (2005–2007), too many permits were allocated, and the permit price fell to near zero, so the scheme gave little incentive to reduce emissions – a government failure caused by information gaps.', kind: 'real-world' },
      { title: 'Diesel car incentives', body: 'UK vehicle taxation based on CO₂ emissions, introduced in the early 2000s, encouraged a shift to diesel cars, which emit less CO₂ but more nitrogen oxides and particulates, worsening urban air quality – an unintended consequence.', kind: 'real-world' },
      { title: 'Illustrative over-taxation', body: 'Suppose the true marginal external cost of a good is £3 per unit, but the government sets a tax of £6. Output falls well below the social optimum, and the lost units whose social benefit exceeded social cost create a new welfare loss. (Hypothetical figures.)', kind: 'illustrative' },
    ],
    diagrams: ['negative-externality', 'indirect-tax', 'maximum-price', 'minimum-price', 'subsidy'],
  },
  analysis: {
    chains: [
      {
        title: 'Information gap → over-correction',
        steps: [
          'Government wants to reduce pollution from a product and estimates MEC.',
          'It over-estimates MEC and sets a tax well above the true marginal external cost.',
          'Supply shifts up beyond MSC, so the price rises above P* and output falls below Q*.',
          'Units whose social benefit exceeds their social cost are no longer produced.',
          'A new welfare loss from under-production replaces the original loss, possibly larger than before.',
        ],
      },
      {
        title: 'Unintended consequences of high tobacco taxes',
        steps: [
          'Government raises tobacco duty to reduce smoking.',
          'The price of legal cigarettes rises substantially.',
          'Some smokers switch to smuggled or counterfeit tobacco, which is cheaper and untaxed.',
          'Tax revenue is lost, criminal activity increases and counterfeit products may be more harmful.',
          'Consumption falls less than intended, and enforcement costs rise – reducing the net welfare gain.',
        ],
      },
      {
        title: 'Distorted price signals from subsidies',
        steps: [
          'Government guarantees farmers a minimum price above equilibrium.',
          'Farmers respond to the artificial price signal by increasing output.',
          'Quantity supplied exceeds quantity demanded, creating a surplus.',
          'Government must buy, store or dump the surplus at taxpayers’ expense.',
          'Resources are over-allocated to agriculture, and dumping surpluses abroad can harm farmers in developing countries.',
        ],
      },
    ],
    shortVsLongRun: 'Some government failures appear quickly – shortages after a maximum price, or administrative costs when a scheme is launched. Others emerge only in the long run as agents adapt: landlords gradually leave a rent-controlled market, firms learn to exploit loopholes, interest groups lobby to keep subsidies that are no longer needed, and policies such as fixed price floors become outdated as inflation erodes them. On the other hand, governments can learn over time: the EU ETS was reformed after its early over-allocation, and policies can be redesigned once evidence becomes available, so some short-run failures can be corrected in the long run.',
    microMacroLinks: [
      'Links to 1.4.1: each method of intervention (taxes, subsidies, price controls, permits, regulation) can cause government failure.',
      'Links to 1.3.4 information gaps: governments, like consumers, suffer from imperfect information.',
      'Links to 3.6.2 the impact of government intervention: regulatory capture and the limits of competition policy.',
      'Links to 2.6.3 supply-side policies and 2.6.4 conflicts: macroeconomic interventions can also suffer from time lags, unintended consequences and conflicts between objectives.',
    ],
  },
  evaluation: {
    points: [
      { title: 'Net effect, not just presence', body: 'A policy may cause some government failure but still produce a net welfare gain if the reduction in market failure is larger. Government failure requires a net loss.' },
      { title: 'Design vs inherent failure', body: 'Many failures stem from poor design (e.g. too many permits, a tax set at the wrong level) and can be fixed by reform, rather than proving intervention should be abandoned.' },
      { title: 'Measurement and counterfactuals', body: 'It is hard to know what would have happened without the policy, and to value welfare effects, so claims of government failure are often disputed.' },
      { title: 'Equity trade-offs', body: 'Some interventions sacrifice efficiency to achieve fairness (e.g. affordable housing). Labelling this as failure involves a value judgement.' },
      { title: 'Time period', body: 'Failures may emerge only in the long run, but governments can also learn and adjust policies over time.' },
      { title: 'Size of the original market failure', body: 'Where the market failure is very large (e.g. climate change), the risk of some government failure may be worth accepting.' },
    ],
    stakeholders: [
      { group: 'Taxpayers', impact: 'Bear the cost of administration, subsidies and dealing with surpluses or unintended effects.' },
      { group: 'Consumers', impact: 'May face shortages, higher prices or reduced choice as a result of poorly designed intervention.' },
      { group: 'Producers', impact: 'May gain from subsidies or capture regulators, or lose from excessive taxes and compliance costs.' },
      { group: 'Government and politicians', impact: 'Face reputational costs and the need to reform or reverse failed policies.' },
      { group: 'Third parties', impact: 'May continue to suffer external costs if policy is ineffective, or face new harms from unintended consequences.' },
    ],
    limitations: [
      'Defining a net welfare loss requires measuring welfare, which is subjective and imprecise.',
      'Hindsight bias: some failures were only predictable after the event.',
      'The concept can be used politically to argue against any intervention, ignoring the costs of market failure.',
    ],
    advanced: 'A top-band answer treats government failure as a matter of degree and compares realistic alternatives. It identifies the specific cause of failure in the context, explains the mechanism through agents’ responses, and weighs the new costs against the welfare gain from correcting the original market failure. It distinguishes failures inherent in a policy type from failures of design that could be fixed, and recognises that some apparent inefficiency is the price of meeting equity goals. The best conclusions avoid the simplistic “the government should not intervene” and instead argue that the risk of government failure calls for well-targeted, evidence-based and reviewable policies, possibly piloted first, with the judgement depending on the size of the original market failure and the quality of the government’s information.',
  },
  exam: {
    questions: [
      {
        id: '1.4.2-q1',
        question: 'Explain one cause of government failure, using an example.',
        marks: 4,
        commandWord: 'Explain',
        modelAnswer: `Government failure occurs when intervention results in a net welfare loss (1 mark). One cause is unintended consequences – effects of a policy that were not planned because agents change their behaviour (1 mark). For example, if the government imposes very high taxes on cigarettes to reduce smoking, some smokers may switch to buying smuggled or counterfeit tobacco (1 mark). This reduces tax revenue, increases crime and means consumption falls by less than intended, so the policy may cause a net welfare loss (1 mark).`,
        markScheme: [
          '1 mark: definition of government failure (net welfare loss).',
          '1 mark: identification and explanation of a cause (e.g. unintended consequences, information gaps, price distortion, administrative costs).',
          '1 mark: relevant example.',
          '1 mark: explanation of how the example leads to a net welfare loss/misallocation.',
        ],
        examinerTip: 'Do not stop at “the policy did not work”; explain why it led to a net welfare loss.',
      },
      {
        id: '1.4.2-q2',
        question: 'With the help of a diagram, examine how a maximum price on rents could lead to government failure.',
        marks: 8,
        commandWord: 'Examine',
        modelAnswer: `[Diagram: rental housing market with price (rent) on vertical axis and quantity of rental properties on horizontal axis. Equilibrium at Pe, Qe. Maximum rent Pmax set below Pe. At Pmax, quantity supplied falls to Qs and quantity demanded rises to Qd; shortage = Qd − Qs.]

A government may impose a maximum rent to make housing more affordable, particularly where rents are high relative to incomes. The maximum price is set below the equilibrium rent.

**Distortion of price signals.** At the lower rent, quantity demanded rises from Qe to Qd as more people want to rent, while quantity supplied falls from Qe to Qs as some landlords find renting less profitable and sell or convert properties. A shortage of Qd − Qs emerges. The price no longer rations housing, so it must be allocated by waiting lists, connections or chance, which may not reflect need.

**Unintended consequences.** Landlords facing lower returns may cut spending on maintenance, so housing quality falls. Informal side payments or “key money” may appear, effectively a black market. Tenants in controlled properties may be reluctant to move, reducing labour mobility. In the long run, supply of rental housing becomes more elastic as landlords exit and new investment falls, so the shortage grows.

If the losses from reduced supply, lower quality and misallocation exceed the gains to tenants who secure cheaper housing, the policy causes a net welfare loss – government failure.

**Evaluation.** The extent of failure depends on PES: if supply is very inelastic in the short run, the reduction in rental housing is small. It also depends on how far below equilibrium the cap is set; a modest cap combined with policies to increase housing supply may avoid significant failure. Some consider the redistribution to tenants worth a small efficiency loss, which is a value judgement.`,
        markScheme: [
          'Diagram (within KAA): maximum price below equilibrium, Qs and Qd correctly shown, shortage labelled.',
          'KAA (6 marks): explanation of maximum price; shortage via distorted price signals; unintended consequences (quality, black market, immobility, long-run supply fall); link to net welfare loss.',
          'Evaluation (2 marks): e.g. PES/time period, size of cap, combination with supply-side housing policies, equity value judgement.',
        ],
        examinerTip: 'Explicitly link each consequence to the causes of government failure listed in the specification.',
      },
      {
        id: '1.4.2-q3',
        question: 'Discuss the view that the risk of government failure means governments should not intervene to correct market failure.',
        marks: 25,
        commandWord: 'Discuss',
        modelAnswer: `Market failure occurs when the free market leads to a misallocation of resources, for example because of externalities, public goods or information gaps. Government failure occurs when intervention to correct this leads to a net welfare loss. The view in the question suggests that, because intervention can make things worse, governments should leave markets alone.

**Why the risk of government failure is significant.**
*Information gaps.* To correct an externality using a tax, government must know the marginal external cost at the social optimum. These costs are very difficult to measure – for example, valuing health damage or the long-term effects of climate change. If the tax is set too high, output falls below Q* and a new welfare loss from under-production arises. [Diagram: negative externality with tax shifting supply beyond MSC; output below Q*; new welfare loss triangle shown.] The over-allocation of permits in the first phase of the EU Emissions Trading System, which caused the permit price to collapse, shows how information gaps can undermine policy.

*Distortion of price signals.* Interventions such as guaranteed minimum prices for farmers under the EU’s Common Agricultural Policy led to large surpluses, as producers responded to artificially high prices. Resources were over-allocated to agriculture and taxpayers paid to store surpluses.

*Unintended consequences.* UK vehicle taxation that favoured lower-CO₂ cars encouraged a shift towards diesel, which increased nitrogen oxide and particulate pollution in cities. High tobacco taxes encourage smuggling. Rent controls can reduce the supply and quality of rental housing.

*Administrative costs.* Regulation, enforcement and monitoring require resources. Where the market failure is small, these costs may exceed the gains.

Public choice theory adds that politicians may pursue short-term electoral gains and that regulators may be captured by the industries they oversee, increasing the likelihood of failure.

**Why governments should still intervene.**
First, the costs of not intervening can be very large. Without state provision, public goods such as national defence and flood defences would not be supplied at all, as the free rider problem creates a missing market. The government is the only realistic provider, so the risk of some inefficiency is clearly outweighed by the benefit.

Second, for large externalities such as carbon emissions, the welfare loss from inaction is potentially enormous and long-lasting. Even an imperfect carbon price or emissions cap is likely to improve on a free market that ignores these costs entirely.

Third, many government failures result from poor design rather than from intervention itself. The EU ETS was reformed by reducing the number of permits and introducing a reserve to stabilise prices. Policies can be piloted, evaluated and adjusted. Independent bodies, such as the CMA and sector regulators, and better data can reduce information gaps.

Fourth, some interventions carry little risk of serious failure – for instance, information provision and labelling are low cost and preserve consumer choice, while the Soft Drinks Industry Levy encouraged reformulation with limited evidence of major unintended effects.

**Evaluation.** The key question is the relative size of market and government failure in each case. Where market failure is large and the government has reasonably good information (e.g. public goods, major externalities), intervention is justified. Where market failure is small, information is poor and agents can easily evade the policy (e.g. very high taxes on easily smuggled goods), the risk of government failure may outweigh the benefits. The choice of tool also matters: market-based instruments that work with price signals, such as permits, may be less distorting than blunt price controls. Finally, judgements about intervention often involve equity as well as efficiency, so a policy that causes some inefficiency may still be worthwhile if it achieves a fairer outcome – a normative judgement.

**Conclusion.** The risk of government failure does not mean that governments should never intervene; it means they should intervene carefully. Since both markets and governments are imperfect, the right comparison is between realistic alternatives. Intervention is most justified where the market failure is large, the government has good information and the policy can be monitored and revised. Rather than abandoning intervention, the risk of government failure is an argument for well-designed, targeted and evidence-based policy.`,
        markScheme: [
          'KAA L4 (13–16): Precise definitions of market and government failure; developed chains on several causes of government failure with accurate diagram; balanced analysis of why intervention is still needed (public goods, large externalities); strong application to real examples.',
          'KAA L3 (9–12): Good analysis with some application; one side may be less developed.',
          'KAA L2 (5–8): Some relevant knowledge with limited chains or application.',
          'KAA L1 (1–4): Descriptive or generic.',
          'Evaluation L3 (7–9): Weighs relative size of market vs government failure; design vs inherent failure; choice of tool; equity/value judgements; time period; clear, supported conclusion.',
          'Evaluation L2 (4–6): Some evaluation with partial support.',
          'Evaluation L1 (1–3): Limited, asserted evaluation.',
        ],
        examinerTip: 'The strongest answers frame the issue as a comparison of imperfect alternatives and make the conclusion conditional on the context.',
      },
    ],
    examinerAdvice: [
      'Define government failure precisely as a net welfare loss – not simply a policy that “does not work”.',
      'Name the specific cause (price distortion, unintended consequences, administrative costs, information gaps) and explain the mechanism.',
      'Use a diagram to show over-correction (output below Q* after a tax) or price-control shortages/surpluses.',
      'Evaluate by comparing the size of the government failure with the original market failure.',
    ],
    commonMistakes: [
      'Defining government failure as any policy that does not fully solve the problem – partial success is not government failure.',
      'Listing causes without explaining how they lead to a net welfare loss.',
      'Assuming government failure means governments should never intervene.',
      'Confusing government failure with a policy being unpopular or politically controversial.',
      'Ignoring administrative and compliance costs when judging the net effect.',
    ],
  },
  flashcards: [
    { id: '1.4.2-f1', front: 'Define government failure.', back: 'When government intervention results in a net welfare loss and a less efficient allocation of resources.' },
    { id: '1.4.2-f2', front: 'Four causes of government failure in the spec?', back: 'Distortion of price signals, unintended consequences, excessive administrative costs, information gaps.' },
    { id: '1.4.2-f3', front: 'Example of an unintended consequence?', back: 'High tobacco taxes encouraging smuggling; diesel incentives worsening air pollution; rent controls reducing rental supply.' },
    { id: '1.4.2-f4', front: 'Diagram reasoning: tax set above MEC – what happens?', back: 'Output falls below Q*, creating a new welfare loss from under-production.' },
    { id: '1.4.2-f5', front: 'What is regulatory capture?', back: 'When regulators act in the interests of the firms they regulate rather than the public.' },
    { id: '1.4.2-f6', front: 'Why did the EU ETS initially fail?', back: 'Too many permits were allocated (information gap), so the permit price collapsed and incentives to cut emissions were weak.' },
    { id: '1.4.2-f7', front: 'Net welfare test for government failure?', back: 'Gain from correcting market failure − (new welfare losses + admin costs + unintended costs) < 0.' },
    { id: '1.4.2-f8', front: 'Evaluation: does the risk of government failure mean no intervention?', back: 'No – compare imperfect alternatives; intervene when market failure is large, information good and policy reviewable.' },
  ],
};

export const topics: TopicContent[] = [t131, t132, t133, t134, t141, t142];
