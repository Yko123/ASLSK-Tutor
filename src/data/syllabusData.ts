import { CourseSyllabus } from '../types/syllabus';

export const COURSE_SYLLABUS: CourseSyllabus = {
  courseTitle: 'ASLSK #3 Infantry Tactical Masterclass',
  courseSubtitle: 'Ground-Up, Rule-by-Rule Curriculum (Strictly Grounded in ASLSK #3)',
  overview: `Welcome to the official Adaptive Rule Tutor for Advanced Squad Leader Starter Kit #3 (ASLSK #3). Structured into guided progressive lessons, this curriculum takes you from absolute foundational components to advanced infantry tactical doctrine. Every lesson pairs authoritative rulebook articles with interactive comprehension checks and live hexboard simulation drills.`,
  targetAudience: 'Wargamers, tacticians, and students of military simulation seeking to master tactical WWII squad-level combat without confusing Starter Kit rules with 600-page full ASL rules.',
  antiBleedCommitment: `Standard LLMs and digital aids frequently confuse the Starter Kit with full Advanced Squad Leader (ASL). This course enforces 100% strict adherence to the 54-page ASLSK #3 booklet: hexside bypass movement does not exist, snipers are completely omitted, and infantry cannot hide under concealment ('?') counters.`,
  rulebookSource: 'Multi-Man Publishing (MMP) Advanced Squad Leader Starter Kit #3 (2007 Edition)',
  learningObjectives: [
    'Analyze geomorphic mapboards, calculate exact infantry Movement Factor (MF) expenditures, and evaluate Terrain Effects Modifiers (TEM).',
    'Decode any Single-Man Counter (SMC) or Multi-Man Counter (MMC), identifying Firepower, Normal Range, Morale, Class, and Support Weapon parameters.',
    'Execute the complete 8-phase Sequence of Play (RPh, PFPh, MPh, DFPh, AFPh, RtPh, APh, CCPh) without illegal moves or phase bleeding.',
    'Master Line of Sight (LOS) raycasting, intervening obstacles vs. hindrances, and Height Advantage crest lines.',
    'Form coordinated Fire Groups, apply Point Blank Fire (PBF), resolve dice rolls on the Infantry Fire Table (IFT), and audit cowering on non-leader doubles.',
    'Execute defensive reactions: Defensive First Fire (DFF), -1 FFMO and -1 FFNAM DRM audits, and proper placement of Residual Firepower (RFP) markers.',
    'Navigate the Rout Phase safely using Low Crawl to prevent Interdiction Normal Morale Checks.',
    'Advance into enemy-occupied hexes during the Advance Phase and resolve Close Combat using Ambush dr checks and Close Combat Table (CCT) odds.'
  ],
  chapters: [
    {
      id: 'ch1',
      chapterCode: '1.0',
      title: 'Game Components',
      subtitle: 'The Anatomy of the Battlefield, Counters, Scenarios & Dice',
      ruleCitation: 'ASLSK #3 §1.0 - §2.0',
      description: 'Master the physical foundation of the simulation: geomorphic mapboards, terrain characteristics, counter statistics, scenario cards, and dice mechanics.',
      lessons: [
        {
          id: 'lesson-1-1',
          code: '1.1',
          chapterId: 'ch1',
          title: 'Mapboard & Terrain Types',
          subtitle: 'Hexagonal Coordinates, Center Dots, MF Costs, and TEM',
          ruleCitation: 'ASLSK #3 §1.1 & §1.1.1',
          interactiveToolType: 'TERRAIN_EXPLORER',
          article: {
            id: 'art-1-1',
            title: '1.1 Mapboard & 1.1.1 Terrain Types',
            ruleCitation: 'ASLSK #3 §1.1 & §1.1.1',
            readTimeMinutes: 5,
            contentSections: [
              {
                heading: '1.1 Geomorphic Mapboard & Coordinate System',
                paragraphs: [
                  'ASLSK #3 contains three geomorphic mapboards (t, u, and v). These represent the battlefield and can be butted end-to-end or side-to-side to form different playing surfaces.',
                  'Superimposed over the map is a hex grid used to measure distance and regulate movement. Each hex contains a coordinate indicating its location on the map (e.g. Hex K4). Listing the mapboard letter in front of the coordinate (e.g. uK4) provides a unique identifier across multi-board setups.',
                  'Every hex contains a white center dot that marks the exact optical center of the hex. This white dot is used for all Line of Sight (LOS) raycasting. If a straight line between the firer center dot and target center dot is blocked by an obstacle, LOS does not exist.'
                ],
                calloutTip: 'Always trace LOS strictly from white center dot to white center dot. Half-hexes along board edges are playable hexes equivalent to full hexes.'
              },
              {
                heading: '1.1.1 Terrain Types & Infantry Effects',
                paragraphs: [
                  'For aesthetic purposes, terrain symbology may extend marginally into adjacent hexes, but most hexes are dominated by one specific terrain type governed by that terrain’s rules. Terrain affects movement through Movement Factors (MF) and modifies fire attacks with its Terrain Effects Modifier (TEM).',
                  'Note: Vehicles interact with terrain using Movement Points (MP) and bog checks; vehicles will be introduced in subsequent advanced study and are omitted here.'
                ],
                table: {
                  headers: ['Terrain Type', 'Infantry MF Cost', 'TEM (Cover DRM)', 'Hindrance DRM', 'LOS Obstacle?'],
                  rows: [
                    ['Open Ground', '1 MF', '+0 TEM', 'None', 'No (Clear LOS)'],
                    ['Stone Building', '2 MF', '+3 TEM', 'None', 'Yes (Blocks same-level LOS)'],
                    ['Wood Building', '2 MF', '+2 TEM', 'None', 'Yes (Blocks same-level LOS)'],
                    ['Woods', '2 MF', '+1 TEM', 'None', 'Yes (Blocks same-level LOS)'],
                    ['Road', '1 MF', '+0 TEM', 'None', 'No (+1 MF Road Bonus if entire MPh)'],
                    ['Woods-Road', '1 MF (on road) / 2 MF (woods)', '+0 on road / +1 in woods', 'None', 'Road does not block LOS; woods part does'],
                    ['Grain (In Season)', '1.5 MF', '+0 TEM', '+1 Hindrance / hex', 'No (Hinders LOS, negates FFMO)'],
                    ['Brush', '2 MF', '+0 TEM', '+1 Hindrance / hex', 'No (Hinders LOS, negates FFMO)'],
                    ['Orchard', '1 MF', '+0 TEM', '+1 Hindrance / hex', 'Obstacle to different elevations only'],
                    ['Hills / Crest Line', '2x Normal COT crossing crest', '+1 Height Advantage', 'None', 'Hill terrain blocks same/lower level LOS']
                  ]
                },
                ruleBleedWarning: 'In full ASL, units can use "hexside bypass" to move along hexsides of buildings or woods for 1 MF. In ASLSK, hexside bypass DOES NOT EXIST! Units must always pay the full terrain MF cost to enter the hex.'
              },
              {
                heading: 'Key Terrain Tactical Nuances',
                paragraphs: [
                  'Open Ground is any hex devoid of other printed terrain features. Open Ground presents no obstruction to LOS and makes moving infantry subject to the lethal -1 First Fire Open Ground (FFMO) DRM during Defensive First Fire.',
                  'Buildings represent man-made dwellings of gray (stone, +3 TEM) or brown (wood, +2 TEM). Entering a building costs 2 MF. Buildings provide supreme defensive cover.',
                  'Roads allow rapid infantry transit: an infantry unit that moves exclusively along road hexsides throughout its entire MPh receives a +1 MF Road Bonus (5 MF total instead of 4 MF), provided it claims no woods/orchard protection along the way.',
                  'Crest Lines: A Crest Line forms wherever two different elevation levels meet. When infantry crosses a crest line into higher terrain, it must expend double the Cost of Terrain (COT) of the entered hex (e.g. entering open ground on a hill costs 1 x 2 = 2 MF).'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-1-1-1',
              question: 'How many Movement Factors (MF) does an infantry squad expend to enter a Stone Building hex in normal movement?',
              options: ['1 MF', '2 MF', '3 MF', '4 MF'],
              correctIndex: 1,
              explanation: 'Entering any building hex (wood or stone) costs an infantry unit 2 Movement Factors (MF) [ASLSK#3 §1.1.1].',
              ruleCitation: 'ASLSK #3 §1.1.1'
            },
            {
              id: 'q-1-1-2',
              question: 'What is the Terrain Effects Modifier (TEM) protecting an infantry unit in a Stone Building against small-arms IFT fire?',
              options: ['+1 TEM', '+2 TEM', '+3 TEM', '+4 TEM'],
              correctIndex: 2,
              explanation: 'A stone building (gray overhead depiction) provides a +3 TEM DRM on the IFT. Wood buildings (brown) provide +2 TEM [ASLSK#3 §1.1.1].',
              ruleCitation: 'ASLSK #3 §1.1.1'
            },
            {
              id: 'q-1-1-3',
              question: 'Which of the following terrain features is an Obstacle that completely blocks same-level Line of Sight (LOS)?',
              options: ['In-season Grain', 'Brush', 'Woods', 'Open Ground'],
              correctIndex: 2,
              explanation: 'Woods and buildings are full obstacles that block same-level LOS. Grain, brush, and orchards are hindrances adding +1 DRM per hex, but do not block LOS unless cumulative hindrances reach +6 [ASLSK#3 §1.1.1, §3.2.1].',
              ruleCitation: 'ASLSK #3 §1.1.1 & §3.2.1'
            },
            {
              id: 'q-1-1-4',
              question: 'Under what condition does an infantry unit receive the +1 MF Road Bonus during the Movement Phase?',
              options: [
                'Whenever it enters at least one road hex',
                'If it moves exclusively across road hexsides for its entire Movement Phase',
                'Only when accompanied by a leader on a paved road',
                'Whenever it enters open ground adjacent to a road'
              ],
              correctIndex: 1,
              explanation: 'Infantry that crosses only road hexsides throughout its entire MPh receives one extra MF (road bonus), provided it claims no woods/orchard protection [ASLSK#3 §1.1.1].',
              ruleCitation: 'ASLSK #3 §1.1.1'
            },
            {
              id: 'q-1-1-5',
              question: 'Can an infantry unit bypass a stone building obstacle along its hexside for 1 MF in ASLSK?',
              options: [
                'Yes, any infantry may bypass for 1 MF per hexside',
                'Yes, but only if declaring Assault Movement',
                'No! Hexside bypass movement does not exist in ASLSK; units must pay the full 2 MF terrain cost',
                'Only American and German elite units can bypass'
              ],
              correctIndex: 2,
              explanation: 'Rule Bleed Warning: Hexside bypass movement is an advanced ASL rule (ASL §A4.3) completely omitted from ASLSK. In ASLSK, units must pay full terrain entry cost [ASLSK#3 §1.1.1].',
              ruleCitation: 'ASLSK #3 §1.1.1 Rule Bleed'
            }
          ]
        },
        {
          id: 'lesson-1-2',
          code: '1.2',
          chapterId: 'ch1',
          title: 'Counters & Counter Anatomy',
          subtitle: 'Single-Man Counters (SMC), Multi-Man Counters (MMC), and Support Weapons',
          ruleCitation: 'ASLSK #3 §1.2',
          interactiveToolType: 'COUNTER_INSPECTOR',
          article: {
            id: 'art-1-2',
            title: '1.2 Counters: Reading and Processing Playing Pieces',
            ruleCitation: 'ASLSK #3 §1.2',
            readTimeMinutes: 6,
            contentSections: [
              {
                heading: '1.2 Types of Counters in ASLSK',
                paragraphs: [
                  'There are five primary types of counters used in the infantry game: Single-Man Counters (SMC / Leaders), Multi-Man Counters (MMC / Squads & Half-Squads), Support Weapons (SW), Guns, and Informational Markers (Prep Fire, First Fire, DM, Pin, CX, Residual FP).',
                  'Vehicle counters (AFVs) represent armored fighting vehicles and will be studied in a dedicated vehicle chapter later.'
                ]
              },
              {
                heading: '1.2.1 Single-Man Counters (SMC / Leaders)',
                paragraphs: [
                  'Leaders are elite individual officers represented by a single soldier silhouette. Leaders have a two-number strength factor:',
                  '1. Morale (the bottom number, e.g. 9 or 8): The quality and mental fortitude of the leader.',
                  '2. Leadership DRM (the top number, e.g. -2, -1, 0, or +1): The modifier the leader applies to attacks, morale checks, and rally attempts of personnel in his hex.',
                  'An unbroken, unpinned leader in Good Order directs fire attacks (subtracting his negative DRM from IFT rolls) and rallies broken units. Leadership modifiers are not cumulative with other leaders in the same hex.'
                ],
                calloutTip: 'A negative leadership DRM (e.g. -1 or -2) is beneficial! It subtracts from dice rolls, making fire attacks deadlier and rally attempts easier.'
              },
              {
                heading: '1.2.2 Multi-Man Counters (MMC / Squads & Half-Squads)',
                paragraphs: [
                  'Multi-Man Counters bear the silhouettes of more than one soldier. Three silhouettes represent a full Squad (9-15 men); two silhouettes represent a Half-Squad (HS) or a two-man Gun Crew.',
                  'Each MMC contains a three-digit strength factor: Firepower - Normal Range - Morale (e.g., 7-4-7, 4-6-7, 4-4-7, 6-6-6):',
                  '• Firepower (Left Number): The inherent combat strength of the squad prior to any modifiers.',
                  '• Normal Range (Middle Number): The distance in hexes up to which the squad can fire at full firepower. Beyond normal range (up to double range), firepower is halved (Long Range).',
                  '• Morale (Right Number): The rating of a unit’s ability to withstand punishment before breaking.',
                  '• Class Letter (Upper Right): E (Elite), 1 (First Line), 2 (Second Line), G (Green), C (Conscript).',
                  '• Smoke Exponent (Superscript on FP): Indicates the maximum die roll needed to place infantry smoke grenades in adjacent hexes during the MPh.',
                  '• Underlined Firepower: Indicates Assault Fire capability (bonus in the Advancing Fire Phase).',
                  '• Underlined Morale: Indicates the unit is immune to Experience Level Rating (ELR) quality replacement.'
                ]
              },
              {
                heading: '1.2.3 Broken Side & 1.2.4 Support Weapons (SW)',
                paragraphs: [
                  'Broken Side: The reverse side of each MMC and SMC is its broken side. The large number in the lower right corner is its Broken Morale Level. If the broken morale is enclosed in a white square, the unit is capable of Self-Rally without requiring a leader.',
                  'Support Weapons (SW): 1/2" counters including Light Machine Guns (LMG), Medium Machine Guns (MMG), Heavy Machine Guns (HMG), Flamethrowers (FT), Demolition Charges (DC), and Light Anti-Tank Weapons (LATW: Bazooka, Panzerschreck, Panzerfaust, PIAT).',
                  'SW attributes include Firepower (FP), Normal Range, Portage Points (PP), Breakdown Number (B#), and Rate of Fire (ROF).',
                  'Rate of Fire (ROF): A boxed number (e.g. boxed 2 or 3). If the colored die in a fire attack DR is less than or equal to the ROF, the firing unit retains Rate of Fire and does not receive a First Fire counter, allowing it to fire again!'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-1-2-1',
              question: 'In the Russian 4-4-7 squad counter, what do the three numbers 4-4-7 represent in order?',
              options: [
                'Range - Firepower - Morale',
                'Firepower - Normal Range - Morale',
                'Morale - Firepower - Movement',
                'Firepower - Movement - Armor'
              ],
              correctIndex: 1,
              explanation: 'Every MMC lists: Left = Inherent Firepower (4 FP), Center = Normal Range (4 hexes), Right = Morale (7) [ASLSK#3 §1.2.2].',
              ruleCitation: 'ASLSK #3 §1.2.2'
            },
            {
              id: 'q-1-2-2',
              question: 'On an unbroken German 9-1 Leader counter, what does the "-1" signify?',
              options: [
                'Penalty to the leader’s movement',
                'Leadership Dice Roll Modifier (DRM) applied to fire attacks, morale checks, and rallies',
                'Number of wounds the leader has sustained',
                'Rate of Fire for the leader’s pistol'
              ],
              correctIndex: 1,
              explanation: 'The top number is the Leadership DRM (-1). In ASL, negative DRMs are advantageous, improving combat attacks and rally attempts [ASLSK#3 §1.2.1].',
              ruleCitation: 'ASLSK #3 §1.2.1'
            },
            {
              id: 'q-1-2-3',
              question: 'What special capability does an underlined Firepower number (e.g. the 7 on an American 7-4-7 squad) indicate?',
              options: [
                'Double Time capability',
                'Assault Fire capability in the Advancing Fire Phase (AFPh)',
                'Immunity to Cowering',
                'Ability to fire at triple range'
              ],
              correctIndex: 1,
              explanation: 'An underlined Firepower number indicates Assault Fire: during the AFPh, the unit adds +1 FP before halving, rounded up [ASLSK#3 §1.2.2, §3.5].',
              ruleCitation: 'ASLSK #3 §1.2.2 & §3.5'
            },
            {
              id: 'q-1-2-4',
              question: 'A squad fires a Machine Gun with a boxed ROF of 2. The 2d6 attack roll shows a colored die of 2 and a white die of 4. What happens regarding Rate of Fire?',
              options: [
                'The weapon breaks permanently',
                'The squad maintains Rate of Fire (ROF) and may fire again without receiving a First Fire marker',
                'The squad cowers and shifts two columns left',
                'ROF is lost because the total DR was 6'
              ],
              correctIndex: 1,
              explanation: 'Because the colored die (2) is less than or equal to the boxed ROF (2), the weapon retains Rate of Fire and is not marked with First Fire [ASLSK#3 §1.2.4.1].',
              ruleCitation: 'ASLSK #3 §1.2.4.1'
            },
            {
              id: 'q-1-2-5',
              question: 'What does a white square box enclosing a broken unit’s Morale number on its reverse side mean?',
              options: [
                'The unit is permanently immobilized',
                'The unit has Self-Rally capability without needing a leader present in its hex',
                'The unit cannot rout during the Rout Phase',
                'The unit is eliminated on any future attack'
              ],
              correctIndex: 1,
              explanation: 'A box around broken morale denotes Self-Rally capability (found on all leaders, crews, and select elite squads) [ASLSK#3 §1.2.3, §3.1].',
              ruleCitation: 'ASLSK #3 §1.2.3 & §3.1'
            }
          ]
        },
        {
          id: 'lesson-1-3',
          code: '1.3',
          chapterId: 'ch1',
          title: 'Scenario Cards & Dice Mechanics',
          subtitle: 'Orders of Battle, SSR Precedence, and the Colored Die',
          ruleCitation: 'ASLSK #3 §1.3 & §1.4',
          article: {
            id: 'art-1-3',
            title: '1.3 Scenario Cards & 1.4 Dice Mechanics',
            ruleCitation: 'ASLSK #3 §1.3 & §1.4',
            readTimeMinutes: 4,
            contentSections: [
              {
                heading: '1.3 Anatomy of an ASLSK Scenario Card',
                paragraphs: [
                  'Every ASLSK scenario is governed by a dedicated scenario card containing critical mission parameters:',
                  '• Board Configuration: Shows which geomorphic boards to use and how they abut.',
                  '• Victory Conditions: Explicit objectives (e.g. control all multi-hex buildings, amass casualty victory points, or exit off a map edge).',
                  '• Order of Battle (OB): The exact forces allocated to the ATTACKER and DEFENDER, including squads, leaders, support weapons, and reinforcement schedules.',
                  '• Special Scenario Rules (SSR): Authoritative scenario-specific modifications (e.g. seasonal grain, ammo restrictions, or altered ELR). SSRs take precedence over standard rulebook text!'
                ]
              },
              {
                heading: '1.4 Dice: Colored Die Significance',
                paragraphs: [
                  'ASLSK uses two six-sided dice: one colored die (typically red) and one white die, summed as a 2d6 Dice Roll (DR). A single die roll is termed a "dr".',
                  'The colored die serves essential secondary mechanical functions beyond the 2d6 sum:',
                  '1. Rate of Fire (ROF): Colored die ≤ boxed ROF maintains rate.',
                  '2. Cowering: When an IFT attack without an unbroken leader rolls doubles (same number on both dice), the firing unit cowers. Firepower shifts one column left on the IFT, and the unit is immediately marked with Prep Fire or Final Fire!',
                  '3. Critical Events: Snake Eyes (1,1 = 2 DR) often triggers critical hits, while Boxcars (6,6 = 12 DR) causes weapon breakdowns or casualty reduction.'
                ],
                ruleBleedWarning: 'In full ASL, rolling a "1" on the colored die triggers a Sniper Check (SAN). In ASLSK, snipers DO NOT EXIST. Rolling a 1 on the colored die has no sniper effect whatsoever.'
              }
            ]
          },
          quiz: [
            {
              id: 'q-1-3-1',
              question: 'If a Special Scenario Rule (SSR) directly contradicts a rule in the rulebook, which takes precedence?',
              options: [
                'The printed rulebook always takes precedence',
                'The Special Scenario Rule (SSR) takes precedence for that scenario',
                'The players must roll a die to decide',
                'The defender chooses which rule applies'
              ],
              correctIndex: 1,
              explanation: 'Special Scenario Rules (SSR) take precedence over the rule booklet found in both ASLSK #1, #2, and #3 [ASLSK#3 §1.3].',
              ruleCitation: 'ASLSK #3 §1.3'
            },
            {
              id: 'q-1-3-2',
              question: 'What penalty occurs when an MMC fires on the IFT without leader direction and rolls doubles (e.g. 3,3)?',
              options: [
                'The squad breaks immediately',
                'The squad cowers: attacks resolve on the next lower IFT column and the squad is marked with Prep Fire or Final Fire',
                'The squad attacks at double firepower',
                'The target is automatically pinned'
              ],
              correctIndex: 1,
              explanation: 'Whenever a non-leader directed MMC attack rolls doubles as the IFT resolution DR, it cowers, resolving on the next lower column and receiving a Prep Fire or Final Fire counter [ASLSK#3 §3.2.2].',
              ruleCitation: 'ASLSK #3 §3.2.2'
            },
            {
              id: 'q-1-3-3',
              question: 'Does rolling a 1 on the colored die trigger a Sniper Activation in ASLSK #3?',
              options: [
                'Yes, the opponent rolls for sniper placement',
                'Yes, but only in scenarios with elite leaders',
                'No! Snipers do not exist in ASLSK',
                'Only if snake eyes (1,1) is rolled'
              ],
              correctIndex: 2,
              explanation: 'Rule Bleed Warning: Sniper checks (SAN) exist only in full ASL (ASL §A14). ASLSK has no snipers [ASLSK#3 §1.4, §3.2.2].',
              ruleCitation: 'ASLSK #3 §1.4'
            },
            {
              id: 'q-1-3-4',
              question: 'What occurs when an original 12 (boxcars) is rolled on an IFT attack using a Support Weapon with a breakdown number B# of 12?',
              options: [
                'The weapon scores a critical hit',
                'The weapon malfunctions and is flipped to its broken side',
                'The target squad is eliminated',
                'The weapon gains +2 Rate of Fire'
              ],
              correctIndex: 1,
              explanation: 'If the original IFT DR is greater than or equal to the B#, the SW malfunctions and is flipped to its broken side [ASLSK#3 §1.2.4, §4.0].',
              ruleCitation: 'ASLSK #3 §1.2.4 & §4.0'
            }
          ]
        },
        {
          id: 'lesson-1-4',
          code: '1.4',
          chapterId: 'ch1',
          title: 'Key Definitions & Foundational States',
          subtitle: 'Good Order, Broken, Desperation Morale (DM), Pin, and CX',
          ruleCitation: 'ASLSK #3 §2.0',
          article: {
            id: 'art-1-4',
            title: '2.0 Foundational Definitions & Tactical Statuses',
            ruleCitation: 'ASLSK #3 §2.0',
            readTimeMinutes: 5,
            contentSections: [
              {
                heading: '2.0 Core Tactical Definitions',
                paragraphs: [
                  'Section 2.0 of the ASLSK rulebook defines the exact vocabulary required to resolve rules correctly without ambiguity:',
                  '• Good Order: An infantry unit that is neither broken nor marked with a Melee counter.',
                  '• Broken: A unit that failed a Morale Check and was inverted to its broken side. Broken units have 0 FP, cannot move normally (they rout in the RtPh), and must attempt rally in the RPh.',
                  '• Desperation Morale (DM): A state suffered by broken units that adds a harsh +4 DRM to all rally attempts. A broken unit is marked with DM whenever broken or when fired upon by enough FP in LOS. Removed at the end of RPh if not adjacent to enemy units.',
                  '• Pinned: A unit that passed a Pin Task Check (PTC) or suffered an exact-roll MC result. Pinned units have their firepower halved, cannot advance or use assault fire, and suffer -1 CCV.',
                  '• Counter Exhausted (CX): A unit that declared Double Time or advanced into difficult terrain. CX incurs: +1 DRM to all fire attacks and Close Combat DRs, -1 Inherent Portage Capacity (IPC), and +1 DRM to rally, ambush, and smoke checks.',
                  '• Fire Group (FG): Two or more units/SW in adjacent hexes combining their firepower into one consolidated attack against the same target hex.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-1-4-1',
              question: 'Which of the following units is considered in "Good Order" under ASLSK #3 §2.0?',
              options: [
                'A pinned squad with unbroken morale',
                'An unbroken squad not locked in Melee',
                'A broken leader under Desperation Morale',
                'A squad marked with a Melee counter'
              ],
              correctIndex: 1,
              explanation: 'Good Order: An infantry unit that is neither broken nor marked with a Melee counter. Pinned units are technically in Good Order unless broken/melee [ASLSK#3 §2.0].',
              ruleCitation: 'ASLSK #3 §2.0'
            },
            {
              id: 'q-1-4-2',
              question: 'What is the Dice Roll Modifier (DRM) penalty imposed by a Desperation Morale (DM) counter on a rally attempt in the Rally Phase?',
              options: ['+1 DRM', '+2 DRM', '+3 DRM', '+4 DRM'],
              correctIndex: 3,
              explanation: 'Desperation Morale (DM) imposes a severe +4 DRM on all rally attempts [ASLSK#3 §2.0, §3.1].',
              ruleCitation: 'ASLSK #3 §2.0 & §3.1'
            },
            {
              id: 'q-1-4-3',
              question: 'Which of the following penalties applies to a unit marked with a Counter Exhausted (CX) counter?',
              options: [
                'Unit cannot fire in any phase',
                '+1 DRM to all fire attacks and CC rolls, and -1 Inherent Portage Capacity',
                'Unit must immediately rout to woods',
                'Firepower is permanently reduced to 1'
              ],
              correctIndex: 1,
              explanation: 'CX adds a +1 DRM to fire attacks, CC DRs, and recovery/ambush checks, and reduces Inherent Portage Capacity by 1 [ASLSK#3 §2.0, §3.3.1].',
              ruleCitation: 'ASLSK #3 §2.0 & §3.3.1'
            },
            {
              id: 'q-1-4-4',
              question: 'What happens to the inherent firepower of an infantry squad when it becomes Pinned?',
              options: [
                'Its firepower is unchanged',
                'Its firepower is halved',
                'Its firepower becomes zero',
                'It may only fire during the Advance Phase'
              ],
              correctIndex: 1,
              explanation: 'Pinned infantry has its firepower halved for all fire attacks [ASLSK#3 §2.0, §3.2.3].',
              ruleCitation: 'ASLSK #3 §2.0 & §3.2.3'
            }
          ]
        }
      ]
    },
    {
      id: 'ch3',
      chapterCode: '3.0',
      title: 'Sequence of Play',
      subtitle: 'The 8 Distinct Phases of Tactical Combat (Infantry & Support Weapons)',
      ruleCitation: 'ASLSK #3 §3.0 - §3.9',
      description: 'Master the rigorous 8-phase turn sequence: Rally, Prep Fire, Movement, Defensive Fire, Advancing Fire, Rout, Advance, and Close Combat.',
      lessons: [
        {
          id: 'lesson-3-1',
          code: '3.1',
          chapterId: 'ch3',
          title: 'Rally Phase (RPh)',
          subtitle: 'SW Recovery, Weapon Repairs, Self-Rally, Leader Rallies, and DM Removal',
          ruleCitation: 'ASLSK #3 §3.1',
          interactiveToolType: 'RALLY_CALCULATOR',
          article: {
            id: 'art-3-1',
            title: '3.1 Rally Phase (RPh) Step-by-Step Execution',
            ruleCitation: 'ASLSK #3 §3.1',
            readTimeMinutes: 5,
            contentSections: [
              {
                heading: '3.1 The 7 Mandatory Steps of the Rally Phase',
                paragraphs: [
                  'During the RPh, both players attempt to rally broken units, fix malfunctioning equipment, and transfer weapons in the following strict order (ATTACKER performs each step first, then DEFENDER):',
                  'a) ATTACKER rolls for reinforcements / SSR events.',
                  'b) Recover unpossessed SW in the same hex on a single die roll dr <= 5 (+1 drm if CX).',
                  'c) Repair broken SW / Guns: Roll 1d6. A dr of 1 repairs the weapon; a dr of 6 permanently eliminates it from play.',
                  'd) Transfer SW between Good Order units in the same location (free action).',
                  'e) Self-Rally Attempts: Units with boxed broken morale (leaders, crews) may attempt self-rally. Only ONE MMC without a box may attempt self-rally per turn, suffering an extra +1 DRM penalty.',
                  'f) Leader-Assisted Rally: An unbroken leader in the hex rallies broken units. The leader applies his leadership DRM (e.g. -1). Woods/buildings grant a -1 DRM rally bonus. Units under Desperation Morale (DM) suffer a +4 DRM penalty. A roll of 12 (boxcars) causes Casualty Reduction (squad reduced to half-squad).',
                  'g) Marker Removal: All DM counters are removed at the end of RPh unless the broken unit is adjacent to a Known Enemy Unit.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-1-1',
              question: 'A broken Russian 4-4-7 squad (broken morale 8) under Desperation Morale (+4 DM) is in a Stone Building with an unbroken 9-1 Leader (-1 DRM). What 2d6 DR is needed to rally?',
              options: [
                'DR <= 8',
                'DR <= 5 (since 8 - 4 DM + 1 Leader + 1 Building = 6)',
                'DR <= 6 (Net DRM is +4 DM - 1 Leader - 1 Building = +2 DRM; 8 - 2 = 6)',
                'DR <= 4'
              ],
              correctIndex: 2,
              explanation: 'Target Morale is 8. Net DRM = +4 (DM) - 1 (Leader) - 1 (Building terrain bonus) = +2 DRM. To rally, final DR + 2 <= 8, meaning the original 2d6 roll must be <= 6 [ASLSK#3 §3.1].',
              ruleCitation: 'ASLSK #3 §3.1'
            },
            {
              id: 'q-3-1-2',
              question: 'When attempting to repair a malfunctioning Medium Machine Gun (MMG) during the Rally Phase, what happens if the player rolls a "6" on 1d6?',
              options: [
                'The weapon remains broken until next turn',
                'The weapon is permanently eliminated from play',
                'The weapon is repaired with half firepower',
                'The possessing squad breaks'
              ],
              correctIndex: 1,
              explanation: 'A repair dr of 1 repairs the weapon; a dr of 6 eliminates the weapon permanently [ASLSK#3 §3.1].',
              ruleCitation: 'ASLSK #3 §3.1'
            },
            {
              id: 'q-3-1-3',
              question: 'How many broken squads without a boxed morale number may attempt Self-Rally per player turn if no leader is present in their hex?',
              options: [
                'All broken squads may attempt self-rally',
                'Up to two squads per turn',
                'Only ONE squad per player turn (at an additional +1 DRM penalty)',
                'Zero; squads without leaders can never rally'
              ],
              correctIndex: 2,
              explanation: 'Only ONE MMC without a boxed broken morale may attempt to self-rally per player turn, and that unit suffers a +1 DRM penalty [ASLSK#3 §3.1].',
              ruleCitation: 'ASLSK #3 §3.1'
            },
            {
              id: 'q-3-1-4',
              question: 'Under what condition is a Desperation Morale (DM) counter NOT removed at the end of the Rally Phase?',
              options: [
                'If the unit failed its rally roll',
                'If the broken unit is adjacent to a Known Enemy Unit',
                'If the unit is in Open Ground',
                'If the player did not attempt to rally'
              ],
              correctIndex: 1,
              explanation: 'All DM counters are removed at the end of the RPh unless the DM unit is adjacent to a Known Enemy Unit [ASLSK#3 §3.1].',
              ruleCitation: 'ASLSK #3 §3.1'
            }
          ]
        },
        {
          id: 'lesson-3-2',
          code: '3.2',
          chapterId: 'ch3',
          title: 'Prep Fire Phase (PFPh) & Fire Attacks',
          subtitle: 'LOS Raycasting, Fire Groups, Point Blank Fire (PBF), and IFT Resolution',
          ruleCitation: 'ASLSK #3 §3.2 - §3.2.3',
          drillStepId: 'step-3-fire-tem',
          drillStepIds: ['step-3-fire-tem', 'step-4-fire-groups'],
          interactiveToolType: 'HEXBOARD_DRILL',
          article: {
            id: 'art-3-2',
            title: '3.2 Prep Fire Phase & The Anatomy of a Fire Attack',
            ruleCitation: 'ASLSK #3 §3.2 - §3.2.3',
            readTimeMinutes: 7,
            contentSections: [
              {
                heading: '3.2.1 Line of Sight (LOS)',
                paragraphs: [
                  'A unit may only fire at an enemy unit if a clear Line of Sight (LOS) exists between their white center dots. Buildings and woods on the same level are obstacles that completely block LOS.',
                  'Hindrances (orchards, grain in-season, brush, smoke) do not block LOS individually; each adds a +1 DRM to the IFT roll. If cumulative hindrances equal or exceed +6, LOS is blocked.'
                ]
              },
              {
                heading: '3.2.2 Fire Groups & Point Blank Fire (PBF)',
                paragraphs: [
                  'Units in the same or adjacent hexes may combine their firepower into a multi-unit Fire Group (FG) targeting the same enemy hex.',
                  'Point Blank Fire (PBF): Firing at an adjacent enemy hex doubles the attacking firepower (e.g. 13 FP x 2 = 26 FP, resolving on the 24 FP column).',
                  'Cowering: An attack without an unbroken leader that rolls doubles cowers, shifting one column left on the IFT and marking all firing units with Prep Fire.'
                ]
              },
              {
                heading: '3.2.3 Combat Resolution & Effects',
                paragraphs: [
                  'Attacks are resolved on the Infantry Fire Table (IFT). Cross-reference the FP column with the 2d6 DR (adjusted by TEM and leadership DRM):',
                  '• KIA: Direct elimination of target units.',
                  '• K/#: One unit suffers casualty reduction; all other units take a # Morale Check (#MC).',
                  '• #MC: Target units must roll 2d6 <= Morale + # DRM. Failure causes the unit to break and gain a DM counter.',
                  '• PTC: Pin Task Check. Failure marks the unit with a Pin counter.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-2-1',
              question: 'Two adjacent American squads (7 FP and 6 FP) form a Fire Group and fire at an adjacent German squad in a building. What IFT column is used?',
              options: ['12 FP column', '16 FP column', '24 FP column', '36 FP column'],
              correctIndex: 2,
              explanation: 'Base FP is 7 + 6 = 13 FP. At adjacent range, Point Blank Fire (PBF) doubles firepower: 13 x 2 = 26 FP. On the IFT, 26 FP drops to the nearest lower column: the 24 FP column [ASLSK#3 §3.2.2].',
              ruleCitation: 'ASLSK #3 §3.2.2'
            },
            {
              id: 'q-3-2-2',
              question: 'What occurs if an infantry squad fires without an unbroken leader and rolls doubles (e.g. colored 3, white 3) on the IFT?',
              options: [
                'The weapon breaks',
                'The attack cowers: shifts one column to the left on the IFT and the squad is marked with Prep Fire',
                'The attack gains a -2 DRM bonus',
                'The defender must roll twice for morale'
              ],
              correctIndex: 1,
              explanation: 'Doubles on non-leader directed IFT attacks trigger Cowering: the attack shifts one column left and units are marked with Prep Fire [ASLSK#3 §3.2.2].',
              ruleCitation: 'ASLSK #3 §3.2.2'
            },
            {
              id: 'q-3-2-3',
              question: 'A German squad with Morale 7 suffers a "2MC" result on the IFT. What original 2d6 roll is required to pass the Morale Check?',
              options: ['DR <= 7', 'DR <= 5', 'DR <= 9', 'DR <= 2'],
              correctIndex: 1,
              explanation: 'A 2MC adds +2 to the defender’s 2d6 morale check. To equal or beat Morale 7, the dice roll must be <= 5 (5 + 2 = 7) [ASLSK#3 §3.2.3].',
              ruleCitation: 'ASLSK #3 §3.2.3'
            },
            {
              id: 'q-3-2-4',
              question: 'Does the terrain in the firer’s own hex or the target’s own hex add a +1 Hindrance DRM to the fire attack?',
              options: [
                'Yes, all terrain in the firer hex hinders the attack',
                'No! Terrain in the firer’s hex or target’s hex does not hinder LOS (target terrain provides TEM instead)',
                'Only if the firer is in woods',
                'Only during the Movement Phase'
              ],
              correctIndex: 1,
              explanation: 'Terrain in the firer’s hex or target hex does not hinder LOS to the center dot (target hex terrain provides TEM instead) [ASLSK#3 §3.2.1].',
              ruleCitation: 'ASLSK #3 §3.2.1'
            }
          ]
        },
        {
          id: 'lesson-3-3',
          code: '3.3',
          chapterId: 'ch3',
          title: 'Movement Phase (MPh)',
          subtitle: 'Infantry MF Allowance, Leader Bonus, Double Time (CX), and Assault Movement',
          ruleCitation: 'ASLSK #3 §3.3.1',
          drillStepId: 'step-1-movement-assault',
          drillStepIds: ['step-1-movement-assault', 'step-2-leader-bonus-cx'],
          interactiveToolType: 'HEXBOARD_DRILL',
          article: {
            id: 'art-3-3',
            title: '3.3 Movement Phase: Movement Factors & Mechanics',
            ruleCitation: 'ASLSK #3 §3.3.1',
            readTimeMinutes: 6,
            contentSections: [
              {
                heading: '3.3.1 Infantry Movement Factors (MF)',
                paragraphs: [
                  'Good Order infantry squads have a base allowance of 4 MF. Conscript squads have 3 MF; wounded SMCs have 3 MF.',
                  'Units move hex-to-hex, expending the terrain cost of each entered hex. MF cannot be transferred between units or saved for later turns.'
                ]
              },
              {
                heading: 'Leader Movement Bonus (+2 MF)',
                paragraphs: [
                  'Any Multi-Man Counter (MMC) that begins and ends its MPh stacked with an unbroken leader receives a +2 MF bonus (for a total of 6 MF), provided they move together as a stack throughout the entire movement [ASLSK#3 §3.3.1].'
                ]
              },
              {
                heading: 'Double Time & Counter Exhaustion (CX)',
                paragraphs: [
                  'A unit or stack may declare Double Time at the start of its movement, adding +2 MF (up to 6 MF alone, or 8 MF with a leader).',
                  'Declaring Double Time immediately marks the unit with a Counter Exhausted (CX) counter (+1 DRM to fire/CC, -1 IPC).'
                ]
              },
              {
                heading: 'Assault Movement: Negating FFNAM',
                paragraphs: [
                  'Moving in Open Ground normally subjects an infantry unit to the devastating -1 First Fire Non-Assault Movement (FFNAM) DRM and -1 First Fire Open Ground (FFMO) DRM.',
                  'To avoid the -1 FFNAM DRM, a unit that moves only ONE hex and does not expend all its MF may declare ASSAULT MOVEMENT [ASLSK#3 §3.3.1].'
                ],
                ruleBleedWarning: 'In full ASL, units can bypass building hexsides for 1 MF. In ASLSK, hexside bypass DOES NOT EXIST! Units must always pay full terrain MF.'
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-3-1',
              question: 'How many total Movement Factors (MF) does a standard squad have when moving as a stack with an unbroken leader without declaring Double Time?',
              options: ['4 MF', '5 MF', '6 MF', '8 MF'],
              correctIndex: 2,
              explanation: 'A squad has 4 base MF + 2 MF leader movement bonus = 6 MF total [ASLSK#3 §3.3.1].',
              ruleCitation: 'ASLSK #3 §3.3.1'
            },
            {
              id: 'q-3-3-2',
              question: 'What defensive fire DRM modifier is eliminated when an infantry squad uses Assault Movement?',
              options: [
                '-1 FFMO (First Fire in Open Ground)',
                '-1 FFNAM (First Fire Non-Assault Movement)',
                '+3 Stone Building TEM',
                'All leader modifiers'
              ],
              correctIndex: 1,
              explanation: 'Assault Movement protects against the -1 FFNAM modifier. It does not eliminate -1 FFMO if entering open ground [ASLSK#3 §3.3.1].',
              ruleCitation: 'ASLSK #3 §3.3.1'
            },
            {
              id: 'q-3-3-3',
              question: 'What are the two conditions required to legally declare Assault Movement?',
              options: [
                'Moving at least 3 hexes and rolling under leader morale',
                'Moving only ONE hex and not expending the unit’s entire MF allotment',
                'Moving only along road hexsides with a leader',
                'Declaring Double Time before moving'
              ],
              correctIndex: 1,
              explanation: 'A unit may declare Assault Movement only if it moves exactly ONE hex and that move does not take all of the unit’s MF allotment [ASLSK#3 §3.3.1].',
              ruleCitation: 'ASLSK #3 §3.3.1'
            },
            {
              id: 'q-3-3-4',
              question: 'What is the maximum MF allowance for a squad moving with a leader and declaring Double Time?',
              options: ['6 MF', '7 MF', '8 MF', '10 MF'],
              correctIndex: 2,
              explanation: '4 Base MF + 2 Leader Bonus + 2 Double Time = 8 MF total (the unit receives a CX counter) [ASLSK#3 §3.3.1].',
              ruleCitation: 'ASLSK #3 §3.3.1'
            }
          ]
        },
        {
          id: 'lesson-3-4',
          code: '3.4',
          chapterId: 'ch3',
          title: 'Defensive Fire Phase (DFPh & DFF during MPh)',
          subtitle: 'Defensive First Fire (DFF), Residual Firepower (RFP), SFF, and FPF',
          ruleCitation: 'ASLSK #3 §3.3.3, §3.3.5 & §3.4',
          drillStepId: 'step-5-defensive-fire',
          interactiveToolType: 'HEXBOARD_DRILL',
          article: {
            id: 'art-3-4',
            title: '3.4 Defensive Fire Phase & Defensive First Fire (DFF)',
            ruleCitation: 'ASLSK #3 §3.3.3, §3.3.5 & §3.4',
            readTimeMinutes: 6,
            contentSections: [
              {
                heading: '3.3.3 Defensive First Fire (DFF) During Opponent MPh',
                paragraphs: [
                  'Defensive fire can occur DURING the enemy Movement Phase (Defensive First Fire - DFF) or after the MPh ends (Defensive Fire Phase - DFPh).',
                  'Any time an enemy unit expends MF in LOS of a Good Order defender, the defender may temporarily halt movement to declare DFF.',
                  'Moving infantry in Open Ground without Assault Movement suffers both -1 FFMO and -1 FFNAM (total -2 DRM!).'
                ]
              },
              {
                heading: '3.3.5 Residual Firepower (RFP) Placement',
                paragraphs: [
                  'When a unit is attacked by DFF, the location in which the attack is resolved is marked with a Residual FP counter equal to HALF (rounded down, maximum 12) of the IFT column used for the attack [ASLSK#3 §3.3.5].',
                  'For example, an attack resolved on the 8 FP column leaves a 4 Residual FP counter in that hex. Any subsequent enemy unit entering that hex is immediately attacked on the 4 FP column.'
                ]
              },
              {
                heading: 'Subsequent First Fire (SFF) & Final Protective Fire (FPF)',
                paragraphs: [
                  'A unit marked with First Fire may fire again as Subsequent First Fire (SFF) at half firepower against adjacent or normal range targets.',
                  'If enemy units move adjacent, defenders may declare Final Protective Fire (FPF), attacking at full strength while the defender rolls a Normal Morale Check (NMC) against themselves!'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-4-1',
              question: 'A German squad fires Defensive First Fire using the 8 FP column at an American squad entering Open Ground without Assault Movement. What Residual FP counter is placed in that hex?',
              options: ['2 Residual FP', '4 Residual FP', '6 Residual FP', '8 Residual FP'],
              correctIndex: 1,
              explanation: 'Residual Firepower is equal to half (rounded down) of the IFT column used. Half of 8 FP is 4 Residual FP [ASLSK#3 §3.3.5].',
              ruleCitation: 'ASLSK #3 §3.3.5'
            },
            {
              id: 'q-3-4-2',
              question: 'What total defensive fire DRM modifier applies to a moving squad entering Open Ground without declaring Assault Movement?',
              options: ['+0 DRM', '-1 DRM', '-2 DRM (-1 FFMO and -1 FFNAM)', '-3 DRM'],
              correctIndex: 2,
              explanation: 'The unit suffers -1 First Fire Open Ground (FFMO) and -1 First Fire Non-Assault Movement (FFNAM), for a lethal total of -2 DRM [ASLSK#3 §3.3.1, §3.3.3].',
              ruleCitation: 'ASLSK #3 §3.3.3'
            },
            {
              id: 'q-3-4-3',
              question: 'Can a unit already marked with a First Fire counter fire again during the enemy Movement Phase?',
              options: [
                'No, First Fire units can never fire again that turn',
                'Yes, as Subsequent First Fire (SFF) at halved firepower against adjacent or closer targets',
                'Yes, at triple firepower using PBF',
                'Only if directed by a 10-2 leader'
              ],
              correctIndex: 1,
              explanation: 'A unit with a First Fire counter may declare Subsequent First Fire (SFF) with its firepower halved, provided targets are within normal range and no closer known enemy exists [ASLSK#3 §3.3.3].',
              ruleCitation: 'ASLSK #3 §3.3.3'
            },
            {
              id: 'q-3-4-4',
              question: 'When does a unit using Final Protective Fire (FPF) suffer a penalty to itself?',
              options: [
                'It is automatically eliminated',
                'The firing unit must immediately take a Normal Morale Check (NMC) using the attack DR',
                'It loses all Support Weapons',
                'It is marked with a Melee counter'
              ],
              correctIndex: 1,
              explanation: 'FPF attacks resolve with the original IFT DR also applied as an immediate Normal Morale Check (NMC) against the firing defending unit [ASLSK#3 §3.3.3].',
              ruleCitation: 'ASLSK #3 §3.3.3'
            }
          ]
        },
        {
          id: 'lesson-3-5',
          code: '3.5',
          chapterId: 'ch3',
          title: 'Advancing Fire Phase (AFPh)',
          subtitle: 'Area Fire (Half FP) and Assault Fire Rounding',
          ruleCitation: 'ASLSK #3 §3.5',
          article: {
            id: 'art-3-5',
            title: '3.5 Advancing Fire Phase: Area Fire & Assault Fire',
            ruleCitation: 'ASLSK #3 §3.5',
            readTimeMinutes: 4,
            contentSections: [
              {
                heading: '3.5 Purpose and Limitations of the AFPh',
                paragraphs: [
                  'The ATTACKER’s units and weapons that did not fire in the PFPh may fire in the AFPh.',
                  'Area Fire: Non-ordnance firepower is HALVED in the AFPh (e.g. a 4 FP German squad fires with 2 FP). Fractions are retained and added to other units in the same fire group, but dropped if unresolved.',
                  'Guns firing in the AFPh do not have their FP halved, but instead add a +2 To Hit DRM.'
                ]
              },
              {
                heading: 'Assault Fire Bonus',
                paragraphs: [
                  'A squad with an underlined Firepower factor (such as an American 7-4-7 or British 4-5-8) possesses Assault Fire capability [ASLSK#3 §3.5].',
                  'When using Assault Fire, the squad adds +1 to its own FP before halving, and then rounds up to the nearest whole number (e.g. (7 + 1) / 2 = 4 FP). Assault fire is not applicable beyond normal range.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-5-1',
              question: 'How is the inherent firepower of a standard infantry squad modified when firing in the Advancing Fire Phase (AFPh)?',
              options: [
                'It fires at full strength',
                'It is halved (Area Fire)',
                'It is doubled (PBF)',
                'It may only fire Support Weapons'
              ],
              correctIndex: 1,
              explanation: 'Non-ordnance attacks in the AFPh are Area Fire, meaning their firepower is halved [ASLSK#3 §3.5].',
              ruleCitation: 'ASLSK #3 §3.5'
            },
            {
              id: 'q-3-5-2',
              question: 'An American 7-4-7 squad (with underlined FP) fires alone at normal range during the AFPh. What is its resulting firepower?',
              options: ['3.5 FP', '4 FP (7 + 1 = 8; 8 / 2 = 4 FP)', '7 FP', '2 FP'],
              correctIndex: 1,
              explanation: 'Assault Fire allows any squad with underlined FP to add +1 to its own FP prior to halving, and then round up: (7 + 1) / 2 = 4 FP [ASLSK#3 §3.5].',
              ruleCitation: 'ASLSK #3 §3.5'
            },
            {
              id: 'q-3-5-3',
              question: 'Can a unit that fired during the Prep Fire Phase (marked Prep Fire) fire again during the Advancing Fire Phase?',
              options: [
                'Yes, at quarter firepower',
                'No! A unit marked with Prep Fire may not fire in the AFPh',
                'Yes, if directed by a leader',
                'Only if rolling under leader morale'
              ],
              correctIndex: 1,
              explanation: 'Units that fired in the PFPh are marked with Prep Fire and cannot fire in the AFPh [ASLSK#3 §3.5].',
              ruleCitation: 'ASLSK #3 §3.5'
            },
            {
              id: 'q-3-5-4',
              question: 'What happens to all Prep Fire and Bounding Fire counters at the end of the Advancing Fire Phase?',
              options: [
                'They are flipped to Final Fire',
                'They are removed from the board',
                'They remain on the board until the Rally Phase',
                'They cause Desperation Morale'
              ],
              correctIndex: 1,
              explanation: 'Remove all Prep Fire and Bounding Fire counters at the end of the AFPh [ASLSK#3 §3.5].',
              ruleCitation: 'ASLSK #3 §3.5'
            }
          ]
        },
        {
          id: 'lesson-3-6',
          code: '3.6',
          chapterId: 'ch3',
          title: 'Rout Phase (RtPh)',
          subtitle: 'Routing Destinations, Avoiding Interdiction, and Low Crawl',
          ruleCitation: 'ASLSK #3 §3.6',
          drillStepId: 'step-6-rout-lowcrawl',
          interactiveToolType: 'HEXBOARD_DRILL',
          article: {
            id: 'art-3-6',
            title: '3.6 Rout Phase: Broken Units & Low Crawl Survival',
            ruleCitation: 'ASLSK #3 §3.6',
            readTimeMinutes: 6,
            contentSections: [
              {
                heading: '3.6 Mandatory Rout Rules',
                paragraphs: [
                  'During the RtPh, broken units not in melee must rout away if adjacent to a Known Enemy Unit or in Open Ground in enemy LOS and normal range.',
                  'All broken units have 6 MF for use in the RtPh (wounded SMCs have 3 MF).',
                  'Routing Direction: A routing unit must move towards the nearest (in MF) building or woods hex not closer to a Known Enemy Unit. It cannot move towards an enemy unit.'
                ]
              },
              {
                heading: 'Interdiction Danger',
                paragraphs: [
                  'Interdiction occurs whenever a routing unit enters an Open Ground hex without using Low Crawl while in the normal range and unhindered LOS of an unbroken, unpinned enemy unit.',
                  'The routing unit immediately suffers a Normal Morale Check (NMC). Failing an Interdiction NMC causes Casualty Reduction!'
                ]
              },
              {
                heading: 'Low Crawl: The Lifesaver',
                paragraphs: [
                  'Low Crawl is a rout of ONE hex that requires the ENTIRE 6 MF allotment of the routing unit [ASLSK#3 §3.6].',
                  'A unit using Low Crawl CANNOT be interdicted! It may move through open ground in enemy LOS safely without taking an Interdiction NMC.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-6-1',
              question: 'What is Low Crawl in the Rout Phase?',
              options: [
                'Moving 2 hexes while taking an NMC',
                'A rout of exactly ONE hex that consumes the entire 6 MF allotment, immune to Interdiction',
                'Crawling under barbed wire for 4 MF',
                'Moving into an enemy hex to surrender'
              ],
              correctIndex: 1,
              explanation: 'Low Crawl is a rout of one hex requiring the entire 6 MF allotment. A routing unit using Low Crawl cannot be interdicted [ASLSK#3 §3.6].',
              ruleCitation: 'ASLSK #3 §3.6'
            },
            {
              id: 'q-3-6-2',
              question: 'What penalty does a routing unit suffer if it triggers Interdiction in Open Ground?',
              options: [
                'It is pinned',
                'It immediately suffers a Normal Morale Check (NMC); failure causes Casualty Reduction',
                'It must return to its starting hex',
                'It loses 2 MF'
              ],
              correctIndex: 1,
              explanation: 'Interdiction forces the routing unit to take an immediate NMC; failure causes Casualty Reduction [ASLSK#3 §3.6].',
              ruleCitation: 'ASLSK #3 §3.6'
            },
            {
              id: 'q-3-6-3',
              question: 'How many Movement Factors (MF) does an unwounded broken squad have to rout in the Rout Phase?',
              options: ['4 MF', '5 MF', '6 MF', '8 MF'],
              correctIndex: 2,
              explanation: 'All broken units (except wounded SMCs, who have 3 MF) have 6 MF for use in the RtPh [ASLSK#3 §3.6].',
              ruleCitation: 'ASLSK #3 §3.6'
            },
            {
              id: 'q-3-6-4',
              question: 'What destination must a routing unit head towards in the Rout Phase?',
              options: [
                'The friendly board edge',
                'The nearest (in MF) building or woods hex not closer to a Known Enemy Unit',
                'Any open ground hex',
                'The highest elevation hex'
              ],
              correctIndex: 1,
              explanation: 'A routing unit must move to the nearest (in MF) building or woods hex not closer to an enemy unit [ASLSK#3 §3.6].',
              ruleCitation: 'ASLSK #3 §3.6'
            }
          ]
        },
        {
          id: 'lesson-3-7',
          code: '3.7',
          chapterId: 'ch3',
          title: 'Advance Phase (APh)',
          subtitle: 'One-Hex Advance and Entering Enemy Hexes',
          ruleCitation: 'ASLSK #3 §3.7',
          article: {
            id: 'art-3-7',
            title: '3.7 Advance Phase: Tactical Repositioning',
            ruleCitation: 'ASLSK #3 §3.7',
            readTimeMinutes: 4,
            contentSections: [
              {
                heading: '3.7 Mechanics of the Advance Phase',
                paragraphs: [
                  'The ATTACKER may transfer SW between Good Order units and advance any unbroken, unpinned infantry units ONE hex into an adjacent hex.',
                  'This 1-hex advance occurs regardless of the terrain MF cost of the entered hex (even entering woods or building hexes that normally cost 2 MF).',
                  'Entering Enemy Hexes: Units may advance into an enemy-occupied hex! A unit that advances into an enemy-occupied hex places a Melee counter on that hex and initiates Close Combat in the subsequent Close Combat Phase [ASLSK#3 §3.7].'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-7-1',
              question: 'How many hexes may an unbroken infantry unit advance during the Advance Phase (APh)?',
              options: ['1 hex', '2 hexes', 'Equal to its remaining MF', '4 hexes'],
              correctIndex: 0,
              explanation: 'The Advance Phase allows unbroken, unpinned infantry to move exactly ONE hex into an adjacent location [ASLSK#3 §3.7].',
              ruleCitation: 'ASLSK #3 §3.7'
            },
            {
              id: 'q-3-7-2',
              question: 'Can an infantry unit advance into a hex occupied by unbroken enemy infantry during the Advance Phase?',
              options: [
                'No, units may never enter enemy hexes',
                'Yes! Advancing into an enemy-occupied hex is permitted and initiates Close Combat in the CCPh',
                'Only if the enemy squad is broken',
                'Only if accompanied by an armored vehicle'
              ],
              correctIndex: 1,
              explanation: 'Units may advance into enemy hexes, which triggers Close Combat during the subsequent CCPh [ASLSK#3 §3.7, §3.8].',
              ruleCitation: 'ASLSK #3 §3.7'
            },
            {
              id: 'q-3-7-3',
              question: 'Can a Pinned infantry unit advance during the Advance Phase?',
              options: [
                'Yes, if it passes a morale check',
                'No! Pinned units may not advance',
                'Yes, but only into open ground',
                'Only if stacked with a leader'
              ],
              correctIndex: 1,
              explanation: 'Only Good Order, unpinned infantry may advance during the APh [ASLSK#3 §3.7].',
              ruleCitation: 'ASLSK #3 §3.7'
            },
            {
              id: 'q-3-7-4',
              question: 'Does entering a 2 MF Stone Building hex during the Advance Phase require the advancing squad to have 2 MF remaining?',
              options: [
                'Yes, units must pay full MF in the APh',
                'No! Advance is a flat 1 hex regardless of terrain MF cost',
                'Only if declaring Double Time',
                'Only during daytime scenarios'
              ],
              correctIndex: 1,
              explanation: 'The APh allows a 1-hex move into an adjacent hex regardless of normal terrain MF costs [ASLSK#3 §3.7].',
              ruleCitation: 'ASLSK #3 §3.7'
            }
          ]
        },
        {
          id: 'lesson-3-8',
          code: '3.8',
          chapterId: 'ch3',
          title: 'Close Combat Phase (CCPh)',
          subtitle: 'Ambush dr Checks, Close Combat Table (CCT) Odds, and Melee',
          ruleCitation: 'ASLSK #3 §3.8',
          drillStepId: 'step-7-close-combat',
          interactiveToolType: 'HEXBOARD_DRILL',
          article: {
            id: 'art-3-8',
            title: '3.8 Close Combat Phase: Hand-to-Hand Fighting',
            ruleCitation: 'ASLSK #3 §3.8',
            readTimeMinutes: 6,
            contentSections: [
              {
                heading: '3.8.1 The Nature of Close Combat',
                paragraphs: [
                  'Close Combat occurs between opposing units in the same hex. There are NO TEM modifications to a CC attack DR, and neither Weapons nor PBF apply.',
                  'Close Combat is SIMULTANEOUS: both sides attack the other, even if one or both are eliminated, unless an AMBUSH occurs.'
                ]
              },
              {
                heading: 'Ambush dr Check',
                paragraphs: [
                  'Whenever infantry advances into CC in a woods or building hex (unless reinforcing a melee), an ambush can occur. Each player rolls 1d6. If either player rolls at least THREE LESS than the other, he has ambushed the opponent.',
                  'Ambush grants a -1 DRM to CC attacks and allows the ambusher to attack sequentially BEFORE the enemy (eliminating them before they can strike back!).'
                ]
              },
              {
                heading: 'Close Combat Table (CCT) Odds & Melee',
                paragraphs: [
                  'Attacking FP is compared to defending FP to achieve an odds ratio (e.g. 4 FP vs 4 FP = 1:1 odds).',
                  'Cross-reference the odds column on the Close Combat Table (CCT) to find the Kill Number. For 1:1 odds, the Kill # is 5.',
                  'A 2d6 DR <= Kill Number eliminates the defender! If both sides survive the initial attacks, they are locked in Melee (marked with a Melee counter) and cannot move or fire out.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-8-1',
              question: 'What is the Kill Number on the Close Combat Table (CCT) for a 1:1 odds attack (e.g. 4 FP attacking 4 FP)?',
              options: ['Kill # 3', 'Kill # 4', 'Kill # 5', 'Kill # 7'],
              correctIndex: 2,
              explanation: 'On the CCT, 1:1 odds has a Kill Number of 5. A 2d6 DR <= 5 eliminates the defender [ASLSK#3 §3.8, QRDC].',
              ruleCitation: 'ASLSK #3 §3.8'
            },
            {
              id: 'q-3-8-2',
              question: 'How does an Ambush affect Close Combat resolution?',
              options: [
                'It doubles the attacker’s firepower',
                'It grants a -1 DRM and allows the ambushing side to attack sequentially before the defender strikes',
                'It automatically captures the enemy squad',
                'It forces the defender to rout immediately'
              ],
              correctIndex: 1,
              explanation: 'Ambush grants a -1 DRM and sequential attack, potentially eliminating the defender before they can retaliate [ASLSK#3 §3.8].',
              ruleCitation: 'ASLSK #3 §3.8'
            },
            {
              id: 'q-3-8-3',
              question: 'Do building or woods Terrain Effects Modifiers (TEM) modify Close Combat dice rolls?',
              options: [
                'Yes, stone buildings add +3 DRM',
                'No! There are NO TEM modifications to a CC attack DR',
                'Only for the defender',
                'Only if the defender is pinned'
              ],
              correctIndex: 1,
              explanation: 'There are NO TEM modifications to a CC attack DR, and neither Weapons nor PBF apply [ASLSK#3 §3.8].',
              ruleCitation: 'ASLSK #3 §3.8'
            },
            {
              id: 'q-3-8-4',
              question: 'If both opposing infantry units survive the Close Combat Phase in the same hex, what status are they placed in?',
              options: [
                'Both units must rout immediately',
                'They are marked with a Melee counter and locked in combat for subsequent turns',
                'Both units are broken and take DM counters',
                'The defender must withdraw 1 hex'
              ],
              correctIndex: 1,
              explanation: 'If opposing units survive initial CC attacks, they are considered locked in Melee (marked with Melee counter) and cannot move, fire out, or interdict [ASLSK#3 §3.8].',
              ruleCitation: 'ASLSK #3 §3.8'
            }
          ]
        },
        {
          id: 'lesson-3-9',
          code: '3.9',
          chapterId: 'ch3',
          title: 'Turn Record Chart & Player Turn Transition',
          subtitle: 'Turn Inversion, Game Turn Advancement, and Scenario Wrap-Up',
          ruleCitation: 'ASLSK #3 §3.9',
          article: {
            id: 'art-3-9',
            title: '3.9 Turn Record Chart & Player Turn Transition',
            ruleCitation: 'ASLSK #3 §3.9',
            readTimeMinutes: 4,
            contentSections: [
              {
                heading: '3.9 Turn Completion Protocol',
                paragraphs: [
                  'The completion of the Close Combat Phase concludes one Player Turn.',
                  'Inverting the Turn Counter: The previous DEFENDER now becomes the ATTACKER and inverts the turn counter on the Turn Record Chart.',
                  'Game Turn Advancement: If the player who just finished was already the ATTACKER (the second half of the game turn), the turn counter is advanced one game turn box to the next number.',
                  'When the turn counter reaches the END box or satisfies the Victory Conditions stated on the scenario card, the game concludes with victory determination.'
                ]
              }
            ]
          },
          quiz: [
            {
              id: 'q-3-9-1',
              question: 'How many Player Turns comprise one complete ASLSK Game Turn?',
              options: ['One Player Turn', 'Two Player Turns (ATTACKER then DEFENDER)', 'Four Player Turns', 'Eight Player Turns'],
              correctIndex: 1,
              explanation: 'A full game turn is recorded when both players have run through the entire sequence of play as the ATTACKER [ASLSK#3 §3.0, §3.9].',
              ruleCitation: 'ASLSK #3 §3.0 & §3.9'
            },
            {
              id: 'q-3-9-2',
              question: 'When the first player completes the 8 phases as ATTACKER, what happens to the Turn Counter on the Turn Record Chart?',
              options: [
                'It is moved to the next numbered turn box',
                'It is inverted to indicate the second player is now the ATTACKER',
                'It is removed from the board',
                'It is flipped to broken status'
              ],
              correctIndex: 1,
              explanation: 'The previous DEFENDER becomes the ATTACKER and inverts the turn counter in the same box [ASLSK#3 §3.9].',
              ruleCitation: 'ASLSK #3 §3.9'
            },
            {
              id: 'q-3-9-3',
              question: 'What happens at the end of the CCPh if surviving opposing units remain in the same hex?',
              options: [
                'The Melee counter remains in place and neither unit may leave or fire outside',
                'All Pin counters are removed from the board',
                'Both A and B are true',
                'Neither unit may participate in the game further'
              ],
              correctIndex: 2,
              explanation: 'At the end of the CCPh, all Pin counters are removed from the board, and units in Melee remain locked together [ASLSK#3 §3.8, §3.9].',
              ruleCitation: 'ASLSK #3 §3.8 & §3.9'
            },
            {
              id: 'q-3-9-4',
              question: 'What are nationality symbols inside a Turn Record box used for?',
              options: [
                'They indicate weather changes',
                'They serve as reminders that reinforcements arrive for that nationality during that turn’s Rally Phase',
                'They indicate which player has higher morale',
                'They modify sniper rolls'
              ],
              correctIndex: 1,
              explanation: 'Nationality symbols in a Turn box are reminders that reinforcements arrive for that nationality during the RPh [ASLSK#3 §3.9].',
              ruleCitation: 'ASLSK #3 §3.9'
            }
          ]
        }
      ]
    }
  ]
};
