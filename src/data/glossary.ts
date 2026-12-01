export interface GlossaryTerm {
  term: string;
  name: string;
  definition: string;
  citation: string;
  category: 'Counter' | 'Phase' | 'Movement' | 'Fire' | 'Combat' | 'Vehicle' | 'General';
}

export const GLOSSARY_TERMS: Record<string, GlossaryTerm> = {
  'MMC': {
    term: 'MMC',
    name: 'Multi-Man Counter',
    definition: 'Counters representing squads (approx. 9–15 men), half-squads (HS), and crews. They possess Firepower, Normal Range, and Morale.',
    citation: 'ASLSK #3 §1.2.2',
    category: 'Counter'
  },
  'SMC': {
    term: 'SMC',
    name: 'Single-Man Counter',
    definition: 'Elite individual leader or hero counters possessing Morale and a Leadership DRM (-2, -1, 0, +1) applied to morale checks and attacks.',
    citation: 'ASLSK #3 §1.2.1',
    category: 'Counter'
  },
  'MF': {
    term: 'MF',
    name: 'Movement Factor',
    definition: 'Infantry movement capacity (typically 4 MF for MMC, 6 MF for SMC, 3 MF for Inexperienced/Conscripts). Expended per terrain entered.',
    citation: 'ASLSK #3 §3.3.1',
    category: 'Movement'
  },
  'MP': {
    term: 'MP',
    name: 'Movement Point',
    definition: 'Vehicular movement points (e.g., 12 to 17 MP) expended to move, turn VCA, start, stop, or enter difficult terrain.',
    citation: 'ASLSK #3 §3.3.2',
    category: 'Vehicle'
  },
  'MPh': {
    term: 'MPh',
    name: 'Movement Phase',
    definition: 'Third phase of each player turn where the ATTACKER moves units and the DEFENDER may interrupt with Defensive First Fire.',
    citation: 'ASLSK #3 §3.3',
    category: 'Phase'
  },
  'PFPh': {
    term: 'PFPh',
    name: 'Prep Fire Phase',
    definition: 'Second phase of each player turn where the ATTACKER fires unbroken units at full firepower before moving.',
    citation: 'ASLSK #3 §3.2',
    category: 'Phase'
  },
  'DFPh': {
    term: 'DFPh',
    name: 'Defensive Fire Phase',
    definition: 'Fourth phase of each player turn where the DEFENDER fires all remaining non-fired weapons (Final Fire).',
    citation: 'ASLSK #3 §3.4',
    category: 'Phase'
  },
  'AFPh': {
    term: 'AFPh',
    name: 'Advancing Fire Phase',
    definition: 'Fifth phase of the turn where attacker units that did not prep fire may fire at half firepower (or full FP if assault fire).',
    citation: 'ASLSK #3 §3.5',
    category: 'Phase'
  },
  'RtPh': {
    term: 'RtPh',
    name: 'Rout Phase',
    definition: 'Sixth phase where broken units under Desperation Morale (DM) must retreat 6 MF towards the nearest woods or building.',
    citation: 'ASLSK #3 §3.6',
    category: 'Phase'
  },
  'APh': {
    term: 'APh',
    name: 'Advance Phase',
    definition: 'Seventh phase where unbroken attacker infantry may advance 1 hex into any accessible hex, including enemy-occupied hexes.',
    citation: 'ASLSK #3 §3.7',
    category: 'Phase'
  },
  'CCPh': {
    term: 'CCPh',
    name: 'Close Combat Phase',
    definition: 'Eighth and final phase where opposing units in the same hex resolve hand-to-hand melee combat simultaneously.',
    citation: 'ASLSK #3 §3.8',
    category: 'Phase'
  },
  'RPh': {
    term: 'RPh',
    name: 'Rally Phase',
    definition: 'First phase of each player turn to recover support weapons, repair broken weapons, self-rally, and rally broken units.',
    citation: 'ASLSK #3 §3.1',
    category: 'Phase'
  },
  'CX': {
    term: 'CX',
    name: 'Counter Exhausted',
    definition: 'Status marker received after declaring Double Time (+2 MF). Inflicts +1 DRM on fire/CC rolls, IPC decreased by 1, and +1 drm to recovery.',
    citation: 'ASLSK #3 §3.3.1',
    category: 'Movement'
  },
  'IFT': {
    term: 'IFT',
    name: 'Infantry Fire Table',
    definition: 'Combat table cross-referencing combined Firepower columns (1 to 36+) with 2d6 DR to determine combat effects (KIA, K/#, MC, PTC).',
    citation: 'ASLSK #3 §3.2.2 & QRDC',
    category: 'Combat'
  },
  'DRM': {
    term: 'DRM',
    name: 'Dice Roll Modifier',
    definition: 'Numerical adjustment added to or subtracted from a two-dice roll (e.g., +3 TEM for stone building, -1 Leader DRM).',
    citation: 'ASLSK #3 §2.0',
    category: 'General'
  },
  'drm': {
    term: 'drm',
    name: 'Die Roll Modifier',
    definition: 'Numerical adjustment applied to a single-die roll (1d6), such as ambush or repair rolls.',
    citation: 'ASLSK #3 §2.0',
    category: 'General'
  },
  'DR': {
    term: 'DR',
    name: 'Dice Roll',
    definition: 'A roll of two six-sided dice (2d6), consisting of one colored die and one white die.',
    citation: 'ASLSK #3 §1.4',
    category: 'General'
  },
  'dr': {
    term: 'dr',
    name: 'Die Roll',
    definition: 'A roll of a single six-sided die (1d6).',
    citation: 'ASLSK #3 §1.4',
    category: 'General'
  },
  'TEM': {
    term: 'TEM',
    name: 'Terrain Effects Modifier',
    definition: 'Protective modifier added to the firer\'s IFT roll (Open Ground +0, Woods +1, Wood Building +2, Stone Building +3).',
    citation: 'ASLSK #3 §1.1.1',
    category: 'Combat'
  },
  'LOS': {
    term: 'LOS',
    name: 'Line of Sight',
    definition: 'Straight line traced between the center white dots of firer and target hexes. Obstacles block same-level LOS; hindrances add +1 DRM.',
    citation: 'ASLSK #3 §3.2.1',
    category: 'Combat'
  },
  'PBF': {
    term: 'PBF',
    name: 'Point Blank Fire',
    definition: 'Attacking an enemy unit in an adjacent hex. Doubles the attacking unit\'s Firepower factors (x2 FP).',
    citation: 'ASLSK #3 §3.2.2',
    category: 'Combat'
  },
  'TPBF': {
    term: 'TPBF',
    name: 'Triple Point Blank Fire',
    definition: 'Attacking an enemy unit in the same hex. Triples the attacking unit\'s Firepower factors (x3 FP).',
    citation: 'ASLSK #3 §3.2.2.1',
    category: 'Combat'
  },
  'FFMO': {
    term: 'FFMO',
    name: 'First Fire in Open Ground',
    definition: '-1 DRM applied against infantry moving in Open Ground during Defensive First Fire.',
    citation: 'ASLSK #3 §3.3.3',
    category: 'Combat'
  },
  'FFNAM': {
    term: 'FFNAM',
    name: 'First Fire Non-Assault Movement',
    definition: '-1 DRM applied against moving infantry that did NOT declare Assault Movement. Avoided by moving 1 hex via Assault Movement.',
    citation: 'ASLSK #3 §3.3.3',
    category: 'Combat'
  },
  'DM': {
    term: 'DM',
    name: 'Desperation Morale',
    definition: 'Marker placed on newly broken units; inflicts a severe +4 DRM on all rally attempts during RPh.',
    citation: 'ASLSK #3 §3.1 & §3.6',
    category: 'Counter'
  },
  'ROF': {
    term: 'ROF',
    name: 'Rate of Fire',
    definition: 'Boxed number on weapon counter. If the colored die on To Hit or IFT roll <= ROF, the weapon may fire again without penalty.',
    citation: 'ASLSK #3 §1.2.4.1 & §6.10',
    category: 'Combat'
  },
  'AFV': {
    term: 'AFV',
    name: 'Armored Fighting Vehicle',
    definition: 'Fully tracked or armored wheeled vehicles possessing Armor Factors (tanks, armored cars, SPGs).',
    citation: 'ASLSK #3 §1.2.7 & §7.0',
    category: 'Vehicle'
  },
  'VCA': {
    term: 'VCA',
    name: 'Vehicle Covered Arc',
    definition: 'The 60° forward arc of the vehicle hull, defined by the two hexspines in front of the vehicle depiction.',
    citation: 'ASLSK #3 §7.2',
    category: 'Vehicle'
  },
  'TCA': {
    term: 'TCA',
    name: 'Turret Covered Arc',
    definition: 'The 60° forward firing arc of a vehicle turret, which may be aimed independently from the hull VCA.',
    citation: 'ASLSK #3 §7.2',
    category: 'Vehicle'
  },
  'CA': {
    term: 'CA',
    name: 'Covered Arc',
    definition: 'The 60° forward arc of a Gun or vehicle weapon. Firing outside CA incurs TH DRM penalties.',
    citation: 'ASLSK #3 §3.2.4 & §6.0',
    category: 'Combat'
  },
  'ITT': {
    term: 'ITT',
    name: 'Infantry Target Type',
    definition: 'Ordnance To Hit mode targeting infantry and unarmored targets. Hits resolve directly on the IFT.',
    citation: 'ASLSK #3 §3.2.4 & §6.0',
    category: 'Combat'
  },
  'ATT': {
    term: 'ATT',
    name: 'Area Target Type',
    definition: 'Ordnance To Hit mode used by mortars, smoke, and HE area attacks affecting all units in the target hex.',
    citation: 'ASLSK #3 §3.2.4 & §6.0',
    category: 'Combat'
  },
  'VTT': {
    term: 'VTT',
    name: 'Vehicle Target Type',
    definition: 'Ordnance To Hit mode targeting specific vehicles. Hits proceed to the To Kill (TK) Table against Armor Factors.',
    citation: 'ASLSK #3 §3.2.4 & §6.0',
    category: 'Combat'
  },
  'TK': {
    term: 'TK',
    name: 'To Kill',
    definition: 'Armor penetration process: Weapon Base TK# minus Target Armor Factor (AF) = Final TK#. Roll 2d6 < TK# eliminates the AFV.',
    citation: 'ASLSK #3 §7.9',
    category: 'Combat'
  },
  'TH': {
    term: 'TH',
    name: 'To Hit',
    definition: 'Ordnance gunnery roll required by Guns, Mortars, and LATW to score a hit before resolving damage.',
    citation: 'ASLSK #3 §3.2.4 & §6.0',
    category: 'Combat'
  },
  'NMC': {
    term: 'NMC',
    name: 'Normal Morale Check',
    definition: 'Morale check with +0 DRM. A unit must roll <= its morale level on 2d6 or break (flip to broken side).',
    citation: 'ASLSK #3 §3.2.3',
    category: 'Combat'
  },
  'PTC': {
    term: 'PTC',
    name: 'Pin Task Check',
    definition: 'Unit must roll <= morale on 2d6. Failure places a Pin counter, halving firepower and preventing advance.',
    citation: 'ASLSK #3 §3.2.3',
    category: 'Combat'
  },
  'KIA': {
    term: 'KIA',
    name: 'Killed in Action',
    definition: 'Combat result immediately eliminating target squads or personnel counters.',
    citation: 'ASLSK #3 §3.2.3',
    category: 'Combat'
  },
  'ELR': {
    term: 'ELR',
    name: 'Experience Level Rating',
    definition: 'Unit quality rating (1 to 5). Failing a Morale Check by more than ELR replaces squad with lower quality type.',
    citation: 'ASLSK #3 §5.1',
    category: 'Counter'
  },
  'IPC': {
    term: 'IPC',
    name: 'Inherent Portage Capacity',
    definition: 'Equipment points an infantry unit can carry without movement penalties (3 PP for MMC, 1 PP for SMC).',
    citation: 'ASLSK #3 §1.2.4 & §4.0',
    category: 'Movement'
  },
  'SW': {
    term: 'SW',
    name: 'Support Weapon',
    definition: 'Light, Medium, and Heavy Machine Guns, Bazookas, Panzerfausts, Mortars, and Demolition Charges.',
    citation: 'ASLSK #3 §1.2.4 & §4.0',
    category: 'Counter'
  },
  'CC': {
    term: 'CC',
    name: 'Close Combat',
    definition: 'Hand-to-hand combat between opposing units occupying the same hex during the CCPh.',
    citation: 'ASLSK #3 §3.8',
    category: 'Combat'
  },
  'CCV': {
    term: 'CCV',
    name: 'Close Combat Value',
    definition: 'A unit\'s defensive combat value in Close Combat (Squad: 5, Crew: 4, Half-Squad: 3, SMC: 1).',
    citation: 'ASLSK #3 §3.8',
    category: 'Combat'
  },
  'CCT': {
    term: 'CCT',
    name: 'Close Combat Table',
    definition: 'Table cross-referencing attacker:defender odds with 2d6 DR to determine Kill Numbers.',
    citation: 'ASLSK #3 §3.8 & QRDC',
    category: 'Combat'
  },
  'BU': {
    term: 'BU',
    name: 'Buttoned Up',
    definition: 'Vehicle crew protected inside hull/turret (+1 To Hit DRM, immune to small arms fire).',
    citation: 'ASLSK #3 §7.7',
    category: 'Vehicle'
  },
  'CE': {
    term: 'CE',
    name: 'Crew Exposed',
    definition: 'Vehicle crew exposed outside the hatch; enables AAMG fire, but crew is vulnerable to small arms (+2 DRM).',
    citation: 'ASLSK #3 §7.7',
    category: 'Vehicle'
  },
  'FG': {
    term: 'FG',
    name: 'Fire Group',
    definition: 'Combining multiple squads and weapons from the same or adjacent hexes into a single combined attack.',
    citation: 'ASLSK #3 §3.2.2',
    category: 'Combat'
  },
  'DFF': {
    term: 'DFF',
    name: 'Defensive First Fire',
    definition: 'Defensive fire during enemy MPh triggered when a moving unit expends MF/MP in line of sight.',
    citation: 'ASLSK #3 §3.3.3',
    category: 'Combat'
  },
  'COT': {
    term: 'COT',
    name: 'Cost of Terrain',
    definition: 'The base Movement Factor (MF) or Movement Point (MP) expenditure required to enter a specific terrain hex.',
    citation: 'ASLSK #3 §1.1.1',
    category: 'Movement'
  },
  'SFF': {
    term: 'SFF',
    name: 'Subsequent First Fire',
    definition: 'Defensive First Fire option allowing a unit marked with First Fire to fire again at half firepower against adjacent or normal range targets.',
    citation: 'ASLSK #3 §3.3.3',
    category: 'Combat'
  },
  'FPF': {
    term: 'FPF',
    name: 'Final Protective Fire',
    definition: 'Desperate defensive fire against adjacent moving enemies; fires at full strength (PBF doubled) but defender must take an immediate NMC.',
    citation: 'ASLSK #3 §3.3.3',
    category: 'Combat'
  },
  'RFP': {
    term: 'RFP',
    name: 'Residual Firepower',
    definition: 'Firepower left in a hex after Defensive First Fire equal to half the IFT column used (rounded down, max 12); attacks subsequent units entering that hex.',
    citation: 'ASLSK #3 §3.3.5',
    category: 'Combat'
  },
  'LLMC': {
    term: 'LLMC',
    name: 'Leader Loss Morale Check',
    definition: 'Additional Morale Check taken by units stacked with a leader when that leader is killed or wounded.',
    citation: 'ASLSK #3 §3.2.3',
    category: 'Combat'
  },
  'LLTC': {
    term: 'LLTC',
    name: 'Leader Loss Task Check',
    definition: 'Task check taken by Good Order units when a stacked leader breaks, testing whether they remain in Good Order.',
    citation: 'ASLSK #3 §3.2.3',
    category: 'Combat'
  },
  'LMG': {
    term: 'LMG',
    name: 'Light Machine Gun',
    definition: 'Light Support Weapon requiring 1 PP. Adds firepower at range and does not restrict the squad from using its inherent firepower.',
    citation: 'ASLSK #3 §4.1',
    category: 'Counter'
  },
  'MMG': {
    term: 'MMG',
    name: 'Medium Machine Gun',
    definition: 'Crew-served Support Weapon requiring 1 PP. Possesses higher firepower, extended range, and boxed Rate of Fire (ROF).',
    citation: 'ASLSK #3 §4.1',
    category: 'Counter'
  },
  'HMG': {
    term: 'HMG',
    name: 'Heavy Machine Gun',
    definition: 'Heavy Support Weapon requiring 2 PP. Possesses long range (up to 16 hexes) and high ROF, devastating in sustained defensive fire.',
    citation: 'ASLSK #3 §4.1',
    category: 'Counter'
  },
  'ATR': {
    term: 'ATR',
    name: 'Anti-Tank Rifle',
    definition: 'Support weapon used on VTT to damage light armored vehicles or on IFT as 1 FP small arms.',
    citation: 'ASLSK #3 §4.4.4',
    category: 'Counter'
  },
  'BAZ': {
    term: 'BAZ',
    name: 'Bazooka',
    definition: 'American shoulder-fired shaped charge rocket weapon targeting vehicles on the HEAT To Kill Table.',
    citation: 'ASLSK #3 §4.4.1',
    category: 'Counter'
  },
  'PF': {
    term: 'PF',
    name: 'Panzerfaust',
    definition: 'German single-shot disposable anti-tank weapon requiring a PF check dr (1-3) to secure before firing on the HEAT table.',
    citation: 'ASLSK #3 §4.4.2',
    category: 'Counter'
  },
  'PSK': {
    term: 'PSK',
    name: 'Panzerschreck',
    definition: 'German reloadable 88mm anti-tank rocket launcher (Raketenpanzerbüchse) firing shaped-charge rockets on the HEAT table.',
    citation: 'ASLSK #3 §4.4.1',
    category: 'Counter'
  },
  'PIAT': {
    term: 'PIAT',
    name: 'Projector, Infantry, Anti-Tank',
    definition: 'British spring-loaded anti-tank weapon targeting vehicles on the PIAT To Kill table at short range.',
    citation: 'ASLSK #3 §4.4.5',
    category: 'Counter'
  },
  'FT': {
    term: 'FT',
    name: 'Flamethrower',
    definition: 'Devastating support weapon with 24 FP at 1-hex range and 12 FP at 2-hex range; ignores building TEM and negates cowering.',
    citation: 'ASLSK #3 §4.2',
    category: 'Counter'
  },
  'DC': {
    term: 'DC',
    name: 'Demolition Charge',
    definition: 'Support weapon placed or thrown in MPh/AFPh resolving with 30 FP on the IFT, ignoring building TEM.',
    citation: 'ASLSK #3 §4.3',
    category: 'Counter'
  },
  'MTR': {
    term: 'MTR',
    name: 'Mortar',
    definition: 'High-trajectory indirect fire weapon resolving on the Area Target Type (ATT) and firing smoke.',
    citation: 'ASLSK #3 §4.5 & §6.9',
    category: 'Counter'
  },
  'SSR': {
    term: 'SSR',
    name: 'Special Scenario Rule',
    definition: 'Scenario-specific conditions that modify standard rules for that battle. SSRs always supersede rulebook text.',
    citation: 'ASLSK #3 §1.3',
    category: 'General'
  },
  'OB': {
    term: 'OB',
    name: 'Order of Battle',
    definition: 'The complete roster of counters, squads, leaders, guns, and support weapons allocated to each player in a scenario.',
    citation: 'ASLSK #3 §1.3',
    category: 'General'
  }
};
