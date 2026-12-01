import { RuleTopic } from '../types/wargame';

export const RULEBOOK_SECTIONS: RuleTopic[] = [
  {
    id: '1.1.1',
    category: 'Components',
    title: 'Terrain Types & Effects',
    aslskCitation: 'ASLSK #3 §1.1.1',
    summary: 'Rules for Open Ground, Woods, Buildings, Roads, Orchards, Grain, Brush, and Hills.',
    keyMechanics: [
      'Open Ground: 1 MF. -1 FFMO and -1 FFNAM apply to moving infantry during Defensive First Fire.',
      'Stone Building: 2 MF (+3 TEM). Obstacle to same-level LOS.',
      'Wood Building: 2 MF (+2 TEM). Obstacle to same-level LOS.',
      'Woods: 2 MF (+1 TEM). Obstacle to same-level LOS.',
      'Roads: 1 MF. Moving entirely along road hexsides grants +1 MF road bonus if no woods/orchard benefit claimed.',
      'Grain: 1.5 MF (+0 TEM). +1 Hindrance per hex during in-season (June-Sept). Negates FFMO.',
      'Brush: 2 MF (+0 TEM). +1 Hindrance per hex. Negates FFMO.',
      'Hills & Crest Lines: Crossing crest line into higher terrain costs double normal COT + 4 MP for vehicles. Height advantage grants +1 TEM.'
    ],
    fullText: `Terrain can block or hinder Line of Sight (LOS) and can provide cover by modifying fire attacks with its Terrain Effects Modifier (TEM). Open Ground costs 1 MF for Infantry, 1 MP for Tracked Vehicles. Woods cost 2 MF / 1/2 or all MP, TEM +1. Wooden buildings cost 2 MF, TEM +2. Stone buildings cost 2 MF, TEM +3. Roads cost 1 MF / 1/2 MP. Infantry moving continuously on road hexsides gets +1 MF bonus. Grain in-season provides +1 Hindrance DRM per hex. Brush provides +1 Hindrance DRM and negates FFMO. Hills represent elevation: level 1 is an obstacle to units at level 0 unless firing up/down, creating blind hexes.`,
    ruleBleedWarnings: [
      'Hexside Bypass Movement: In full ASL, units can bypass building/woods obstacles along hexsides for 1 MF. In ASLSK, hexside bypass is NOT permitted; units must enter the hex paying full terrain MF.'
    ]
  },
  {
    id: '1.2.1',
    category: 'Components',
    title: 'Unit Counters: SMC (Leaders) & MMC (Squads)',
    aslskCitation: 'ASLSK #3 §1.2.1 - 1.2.3',
    summary: 'Counter anatomy, Firepower, Range, Morale, Class, Leadership DRM, and Broken side.',
    keyMechanics: [
      'MMC: 3 numbers on front: Firepower - Normal Range - Morale (e.g. German 4-6-7, American 6-6-6).',
      'Underlined Firepower indicates Assault Fire capability (AFPh bonus).',
      'Underlined Morale indicates unit is not subject to ELR (Experience Level Rating) replacement.',
      'Superscript on FP is Smoke Exponent (ability to place smoke in MPh).',
      'SMC (Leaders): 2 numbers: Morale and Leadership DRM (e.g., 9-2, 8-1, 8-0). Unbroken leader applies DRM to attacks, MCs, and Rally.',
      'Broken Side: Large number is Broken Morale. Unit loses FP and normal actions until rallied.'
    ],
    fullText: `SMC (Leaders) are elite units with Morale and Leadership DRM (-2, -1, 0, +1). An unbroken leader may apply leadership DRM to infantry fire attacks and morale checks. MMC (Squads, Half-Squads, Crews) possess Firepower (FP), Normal Range, and Morale. When broken, counters flip to their broken side and must rout during RtPh and attempt rally during RPh.`,
    ruleBleedWarnings: [
      'Snipers: Full ASL has a Sniper mechanic triggered by "snake eyes" or "1" on colored die. ASLSK has NO snipers whatsoever.'
    ]
  },
  {
    id: '3.0',
    category: 'Sequence',
    title: 'Sequence of Play',
    aslskCitation: 'ASLSK #3 §3.0',
    summary: 'The eight distinct phases of each Player Turn.',
    keyMechanics: [
      '1. Rally Phase (RPh): Recover SW, repair weapons, self-rally, leader-assisted rally.',
      '2. Prep Fire Phase (PFPh): Good order units fire at full strength; marked with Prep Fire.',
      '3. Movement Phase (MPh): ATTACKER moves units; DEFENDER may fire Defensive First Fire.',
      '4. Defensive Fire Phase (DFPh): DEFENDER fires all remaining eligible units (Final Fire).',
      '5. Advancing Fire Phase (AFPh): ATTACKER fires units that did not fire in PFPh (half FP).',
      '6. Rout Phase (RtPh): Broken units must rout towards nearest woods/building away from enemy.',
      '7. Advance Phase (APh): ATTACKER moves any unbroken infantry 1 hex (even into enemy hex).',
      '8. Close Combat Phase (CCPh): Simultaneous hand-to-hand combat in hexes with opposing units.'
    ],
    fullText: `There are eight distinct phases in each player turn that are resolved in sequence: Rally Phase, Prep Fire Phase, Movement Phase, Defensive Fire Phase, Advancing Fire Phase, Rout Phase, Advance Phase, and Close Combat Phase. A full turn is recorded when both players have completed the entire sequence as the ATTACKER.`
  },
  {
    id: '3.1',
    category: 'Sequence',
    title: 'Rally Phase (RPh)',
    aslskCitation: 'ASLSK #3 §3.1',
    summary: 'Rallying broken units, self-rally, leader direction, and weapon repairs.',
    keyMechanics: [
      'ATTACKER rolls for reinforcements and SSR events first.',
      'Recover unpossessed SW in same hex on dr <= 5 (+1 drm if CX).',
      'Repair broken weapons: dr < repair # repairs; dr = 6 eliminates weapon permanently.',
      'Self-Rally: Both sides may attempt self-rally (ATTACKER first) for units with boxed broken morale (leaders, crews). Only one MMC without box may attempt self-rally per turn at +1 DRM.',
      'Normal Rally: Broken units stacked with an unbroken leader rally if DR <= broken morale with Leader DRM applied.',
      'Desperation Morale (DM): Adds +4 DRM to all rally attempts. Removed at end of RPh unless adjacent to Known Enemy Unit.'
    ],
    fullText: `During RPh, units attempt to rally. Broken units under Desperation Morale (DM) suffer a +4 DRM. Unbroken leaders provide their leadership modifier (-1, -2). A roll of 12 (boxcars) causes Casualty Reduction (squad reduced to half-squad).`
  },
  {
    id: '3.2.1',
    category: 'Fire',
    title: 'Line of Sight (LOS)',
    aslskCitation: 'ASLSK #3 §3.2.1',
    summary: 'Tracing LOS from center dot to center dot, obstacles, hindrances, and blind hexes.',
    keyMechanics: [
      'Trace a straight line from center dot of firer hex to center dot of target hex.',
      'Obstacles (buildings, woods, hills of same/higher elevation) block LOS completely if the thread touches any depiction.',
      'Hindrances (orchard, grain in-season, brush, smoke) add +1 DRM per hex to IFT or To Hit DR.',
      'Total hindrance DRM >= +6 completely blocks LOS.',
      'Firing from higher elevation down to lower elevation creates blind hexes behind obstacles.'
    ],
    fullText: `A unit may only fire at an enemy unit if it has a Line of Sight (LOS) to it. Traced between center dots. If the thread does not cross the depiction of an obstacle, LOS is clear. Grain, brush, orchard, and smoke add +1 Hindrance DRM. Terrain in firer or target hex does not hinder LOS.`
  },
  {
    id: '3.2.2',
    category: 'Fire',
    title: 'Fire Attacks & The Infantry Fire Table (IFT)',
    aslskCitation: 'ASLSK #3 §3.2.2 - 3.2.3',
    summary: 'Cross-referencing combined FP on IFT, applying DRMs, and resolving combat results.',
    keyMechanics: [
      'Total Firepower: Combine squad FP + SW FP (e.g. 4 + 2 = 6 FP). Find column on IFT (round DOWN to nearest column: 1, 2, 4, 6, 8, 12, 16, 20, 24, 30, 36).',
      'PBF (Point Blank Fire): Adjacent hex doubles FP (e.g., 4 FP becomes 8 FP).',
      'TPBF (Triple Point Blank Fire): Units in same hex triple FP (e.g., 4 FP becomes 12 FP).',
      'Long Range: Fire at range > normal range and <= double normal range is at 1/2 FP.',
      'Cowering: An original IFT DR of doubles (without an unbroken leader) causes cowering: shift 1 column left and place Prep Fire / Final Fire counter.',
      'Results: KIA (killed), K/# (casualty reduction + Morale Check for others), NMC (Normal Morale Check), #MC (1MC, 2MC, etc.), PTC (Pin Task Check).'
    ],
    fullText: `Fire attacks are resolved by cross-referencing combined FP with an original 2d6 DR modified by DRMs (TEM, Leader DRM, FFMO, FFNAM, Hindrance). If a non-leader directed MMC rolls doubles on the IFT, it cowers: column shifts left and the unit is marked with a Prep Fire or Final Fire counter.`
  },
  {
    id: '3.3.1',
    category: 'Movement',
    title: 'Infantry Movement (MPh)',
    aslskCitation: 'ASLSK #3 §3.3.1',
    summary: 'Movement Factors (MF), Assault Movement, Double Time (CX), Road bonus, and Leader bonus.',
    keyMechanics: [
      'Normal Infantry MF: 4 MF (Conscript/Inexperienced: 3 MF, SMC: 6 MF).',
      'Assault Movement: Moving only 1 hex and not using all MF prevents First Fire Non-Assault Movement (-1 FFNAM) DRM!',
      'Double Time: Declared at start of movement; adds +2 MF (total 6 MF) but places a CX (Counter Exhausted) counter.',
      'CX Consequences: +1 DRM to all fire attacks, +1 to CC DR, IPC reduced by 1, +1 drm to recovery/ambush/smoke.',
      'Leader Bonus: Any MMC starting and ending movement stacked with an unbroken leader gets +2 MF (up to 6 MF total, or 8 MF with Double Time).',
      'Road Bonus: Moving continuously along road hexsides without claiming woods/orchard benefit grants +1 MF.'
    ],
    fullText: `Infantry expend MF based on terrain entered. Units moving using Assault Movement move only 1 hex and avoid the -1 FFNAM DRM. Double Time grants +2 MF and places CX. Leaders grant +2 MF bonus to stacked MMC that move together throughout the entire MPh.`,
    ruleBleedWarnings: [
      'Bypass Movement: In full ASL, units can bypass building/woods obstacles along hexsides for 1 MF. In ASLSK, hexside bypass is NOT permitted; units must enter the hex paying full terrain MF.'
    ]
  },
  {
    id: '3.3.3',
    category: 'DefensiveFire',
    title: 'Defensive First Fire, Subsequent First Fire & FPF',
    aslskCitation: 'ASLSK #3 §3.3.3 - 3.3.5',
    summary: 'Firing at moving units during opponent MPh, Residual FP, and Final Protective Fire.',
    keyMechanics: [
      'Defensive First Fire (DFF): Good order DEFENDER fires at moving unit in LOS; marked with First Fire counter.',
      'Subsequent First Fire (SFF): Unit already marked with First Fire may fire again at adjacent or closer moving units; FP is halved and marked with Final Fire counter.',
      'Final Protective Fire (FPF): Unit marked with Final Fire firing at an adjacent moving unit. FP is doubled (PBF) and resolved as a Normal Morale Check (NMC) on the FIRER!',
      'FFMO & FFNAM: Moving in Open Ground adds -1 FFMO and -1 FFNAM (total -2 DRM to defense!) unless using Assault Movement.',
      'Residual Fire: Leaves a Residual FP counter equal to half the IFT column used (max 12), triggering attacks on subsequent moving units entering that hex.'
    ],
    fullText: `Defensive First Fire occurs during enemy MPh whenever a moving unit expends MF in LOS. If the moving unit moves in Open Ground without Assault Movement, firer gains -1 FFMO and -1 FFNAM (-2 DRM total). Residual Fire is placed in hex equal to half IFT FP column.`
  },
  {
    id: '3.6',
    category: 'Rout',
    title: 'Rout Phase (RtPh) & Interdiction',
    aslskCitation: 'ASLSK #3 §3.6',
    summary: 'Rout movement of broken units, Desperation Morale, Interdiction, and Failure to Rout.',
    keyMechanics: [
      'Broken units not in melee must rout away from Known Enemy Units (KEU) within normal range and LOS.',
      'Rout Destination: Must rout towards nearest woods or building hex (within 6 MF) that is not closer to a KEU.',
      'Failure to Rout: A broken unit that cannot rout to woods/building without moving closer to enemy or into enemy hex is ELIMINATED.',
      'Low Crawl: Broken unit may use entire 6 MF to move 1 single hex. Low crawl CANNOT be interdicted!',
      'Interdiction: A routing unit entering Open Ground without Low Crawl in LOS and normal range of unbroken armed enemy unit suffers Interdiction: immediate NMC check! If failed, suffers casualty reduction.'
    ],
    fullText: `During RtPh, broken units must rout away from unbroken enemy units. They have 6 MF. They must move toward the nearest woods or building without moving closer to an enemy unit. Entering Open Ground in LOS without Low Crawl triggers Interdiction (NMC).`
  },
  {
    id: '3.8',
    category: 'CloseCombat',
    title: 'Advance & Close Combat Phase (CCPh)',
    aslskCitation: 'ASLSK #3 §3.7 - 3.8',
    summary: 'Advancing into enemy hexes, Ambush rolls, CCV, Odds calculation, Melee markers.',
    keyMechanics: [
      'Advance Phase: Unbroken ATTACKER infantry may advance 1 hex into any accessible hex, including enemy-occupied hexes.',
      'Ambush Check: In woods/building, both roll 1d6. Difference >= 3 results in Ambush (-1 DRM to ambusher, +1 DRM to ambushee, ambusher attacks first).',
      'Odds Ratio: Attacker FP divided by Defender FP (e.g., 8 FP vs 4 FP = 2:1 odds).',
      'Close Combat Table (CCT): Roll 2d6 <= Kill Number to eliminate enemy units. Combat is simultaneous unless ambush occurred.',
      'Melee: Surviving opposing units are locked in Melee and marked with Melee counter.'
    ],
    fullText: `Unbroken infantry advance 1 hex in APh. If entering an enemy hex, Close Combat occurs in CCPh. Attacks are resolved by odds ratio on the CCT. If both sides survive, place a Melee counter.`
  },
  {
    id: '6.0',
    category: 'Ordnance',
    title: 'Ordnance & To Hit Process',
    aslskCitation: 'ASLSK #3 §6.0 - 6.12',
    summary: 'Guns, Mortars, LATW (Bazooka, Panzerfaust), Target Types (ITT, ATT, VTT), ROF, and Critical Hits.',
    keyMechanics: [
      'Three Target Types: Infantry Target Type (ITT - hits infantry), Area Target Type (ATT - mortars/smoke/area), Vehicle Target Type (VTT - hits tanks/vehicles).',
      'To Hit (TH) DR: Firer rolls 2d6 <= Modified TH Number to score a hit. Hits against infantry resolve on IFT; hits against AFVs resolve on To Kill (TK) Table.',
      'Rate of Fire (ROF): If colored die <= ROF, firer maintains ROF and may fire again without penalty!',
      'Critical Hit (CH): Original DR of 2 ("snake eyes") on Area/Vehicle Target Type or matching specific CH# on ITT doubles weapon HE FP or doubles TK number!',
      'Covered Arc (CA): Guns have a 60° Covered Arc (two hex hexspines). Changing CA incurs TH DRM penalty (+1 to +3).'
    ],
    fullText: `Ordnance must first secure a hit using the To Hit Table before rolling on the IFT or To Kill table. Colored die controls ROF retention. Changing Covered Arc adds +1 to +3 DRM to TH roll.`
  },
  {
    id: '7.0',
    category: 'Vehicles',
    title: 'Vehicles, AFV Movement & Combat',
    aslskCitation: 'ASLSK #3 §7.0 - 7.12',
    summary: 'Armor Factors, Motion, Start/Stop MP, Bog Checks, To Kill resolution, Wrecks, Stun, and Shock.',
    keyMechanics: [
      'Armor Factors (AF): Two numbers (Front AF / Side & Rear AF). Circle indicates inferior turret, square indicates superior turret.',
      'Hit Location: If colored die < white die on TH roll = Turret Hit. If colored die >= white die = Hull Hit.',
      'To Kill (TK) Process: Modified TK# = Base TK# - Armor Factor (AF). Final TK DR < TK# = Elimination (Wreck). Final TK DR = TK# = Immobilization. TK# + 1 = Shock/Possible Shock.',
      'Start/Stop MP: Vehicle expends 1 MP to start and 1 MP to stop.',
      'Bog Checks: Entering woods or building costs half MP and requires a Bog Check: DR + DRM >= 12 results in Bog!',
      'Motion Status: A vehicle that did not stop is in Motion (+2 TH DRM to incoming shots).'
    ],
    fullText: `AFVs have Front and Side/Rear Armor Factors. To Kill rolls subtract the target Armor Factor from the weapon TK number. If original colored die < white die, the turret is hit; otherwise the hull is hit. Bog occurs on DR >= 12 when entering difficult terrain.`
  }
];

export const RULE_BLEED_DATABASE = [
  {
    forbiddenTerm: 'bypass movement along hexside',
    alias: ['hexside bypass', 'bypass 1 mf', 'bypass woods hexside'],
    aslRule: 'ASL Rule A4.3 allows infantry to bypass obstacles along a hexside for 1 MF.',
    aslskRuling: 'ASLSK #3 does NOT include hexside bypass movement for infantry. Units must enter the hex paying full terrain MF cost [ASLSK#3 §1.1.1, §3.3.1].'
  },
  {
    forbiddenTerm: 'sniper',
    alias: ['sniper check', 'sniper activation', 'san roll'],
    aslRule: 'Full ASL uses Sniper Activation Numbers (SAN) on IFT rolls.',
    aslskRuling: 'ASLSK completely excludes sniper checks and sniper counters [ASLSK#3 §1.4, §3.2.2].'
  },
  {
    forbiddenTerm: 'small arms critical hit',
    alias: ['critical hit on ift', 'critical hit table for squad'],
    aslRule: 'In some wargames or house rules, squads get critical hits on IFT.',
    aslskRuling: 'In ASLSK, Critical Hits apply ONLY to Ordnance (Guns, LATW, Mortars) securing a hit via the To Hit chart, NEVER to standard infantry small arms IFT attacks [ASLSK#3 §6.1].'
  },
  {
    forbiddenTerm: 'concealment',
    alias: ['concealment loss', '? counter', 'hidden status for infantry'],
    aslRule: 'Full ASL Chapter A extensively uses Concealment ("?") markers for infantry.',
    aslskRuling: 'ASLSK has NO concealment counters for infantry. Only Emplaced Guns may set up using Hidden Initial Placement (HIP) [ASLSK#3 §6.4].'
  },
  {
    forbiddenTerm: 'heat haze / weather / wind',
    alias: ['wind direction', 'breeze', 'heat haze'],
    aslskRuling: 'Environmental weather rules like wind direction, heat haze, and rain are omitted from ASLSK.'
  }
];
