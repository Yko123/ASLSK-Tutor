/**
 * Everything the site says about this project: name, look, team, features,
 * the automation's inputs and steps. Edit the words here and every page
 * updates. Step ids must match the keys in src/automation/steps.ts.
 *
 * theme: "midnight" | "paper" | "neon" | "pastel"  ·  hue: 0-360 accent color
 */
import type { Project } from "./project-types.ts";

export const project: Project = {
  name: "ASLSK Tutor",
  mark: "ASL",
  theme: "neon",
  hue: 30,
  tagline: "Learn the Starter Kit in order, on an interactive hex board.",
  summary:
    "An adaptive wargame tutor and interactive flat-topped hex simulator for Advanced Squad Leader Starter Kit #3 (ASLSK #3): structured lessons, live LOS & IFT resolution, a Quick Reference Data Card, and a Rule Bleed verification pipeline.",
  team: ["Yusuf Ozkan"],
  problem: {
    headline: "Chatbots mix in rules from the full game.",
    points: [
      "Asked to tutor the Starter Kit, general LLMs inject full-ASL mechanics like hexside Bypass Movement, Snipers (SAN), Infantry Concealment ('?'), and small-arms Critical Hits.",
      "A new player cannot tell which rules come from the 250-page full ASL binder versus the streamlined Starter Kit #3 rules.",
      "Without a real mapboard, fire table, or dice audit, players cannot verify Line of Sight, Movement Factors, or Morale Checks."
    ]
  },
  features: [
    {
      title: "Interactive Hex Simulator",
      text: "Flat-topped 128-hex tactical mapboard with center-dot LOS raycasting, stack inspection, Counter Bank deployment tray, counter flipping, and step-by-step IFT/CCT combat resolution."
    },
    {
      title: "Structured Lessons & Labs",
      text: "Chaptered lessons covering Terrain, Counters (front & broken reverse sides), Sequence of Play, Infantry Fire, Movement, Rout, and Close Combat—with hoverable glossary terms and mastery quizzes."
    },
    {
      title: "Practice Lab & Reference Tables",
      text: "Interactive drills for Movement Factor budgeting, IFT & Morale Check resolution, vocabulary, table selection, and live QRDC calculators (IFT, TEC, CCT, To Hit / To Kill)."
    },
    {
      title: "Zero-Bleed Grounded Pipeline",
      text: "6-step BM25 retrieval + code math + citation verification pipeline that rejects full-ASL rule bleed and validates every ruling against ASLSK #3 sections."
    }
  ],
  dataSource:
    "Authoritative rules, Terrain Effects Chart (TEC), Infantry Fire Table (IFT), Close Combat Table (CCT), and scenarios S20–S23 modeled directly from ASLSK Starter Kit #3.",
  inputs: [
    {
      id: "stage",
      label: "Stage",
      kind: "select",
      options: ["Movement", "Fire", "Rout", "Advance & CC", "Ordnance"],
      sample: "Movement"
    },
    {
      id: "question",
      label: "Question or move",
      kind: "textarea",
      rows: 3,
      sample:
        "My squad starts in open ground and moves into a woods hex and a stone building hex with a leader. How many movement factors does that cost?"
    }
  ],
  steps: [
    {
      id: "read",
      title: "Read the inputs",
      detail: "Check that the stage and the question or move are filled in and sanitize them.",
      by: "code"
    },
    {
      id: "retrieve",
      title: "Find the rules (BM25)",
      by: "code",
      detail:
        "Rank ASLSK #3 rulebook sections and Terrain Effects Chart rows for the stage and question, returning allowed section numbers."
    },
    {
      id: "teach",
      title: "Teach from retrieved sections",
      by: "ai",
      detail:
        "Summarize the retrieved ASLSK #3 mechanics, roll 2d6 (colored + white die), and attach the exact TEC or IFT slice needed."
    },
    {
      id: "answer",
      title: "Evaluate move & cite rules",
      by: "ai",
      detail:
        "Compute MF terrain costs, fire DRMs, or rout legality using retrieved sections only—blocking full-ASL terms like Bypass or Snipers."
    },
    {
      id: "verify",
      title: "Verify citations & Rule Bleed",
      by: "code",
      detail:
        "Verify every cited [ASLSK #3 §...] section was retrieved, scan for full-ASL rule bleed, and verify MF/IFT arithmetic."
    },
    {
      id: "progress",
      title: "Unlock next stage",
      by: "code",
      detail:
        "Save verified stage completion in this browser and unlock the next concept in sequence."
    }
  ],
  outOfScope: [
    "Full Advanced Squad Leader (ASL) rules omitted from Starter Kit #3 (Hexside Bypass, Snipers/SAN, Infantry Concealment, Kindling, Multi-level Cellars/Sewers)",
    "Uploading external copyrighted rulebook PDFs to remote servers (everything executes locally in your browser)"
  ]
};
