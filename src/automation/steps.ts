/**
 * The 6-step grounded ASLSK #3 automation pipeline.
 * Every step takes { inputs, results } and returns { summary, data }.
 */
import { readInputs } from "./read-inputs.ts";
import type { StepFn } from "./runner.ts";
import { retrieveRuleSections, type RetrievalOutput } from "../lib/rules-search.ts";
import {
  teachFromRetrieved,
  evaluateTacticalQuery,
  type TeachOutput,
  type AnswerOutput
} from "../lib/tactical-engine.ts";
import { verifyGroundedRuling } from "../lib/bleed-guard.ts";
import { load, save } from "../lib/storage.ts";
import { project } from "../project.ts";

const PROGRESS_KEY = "pipeline-passed-stages";

export const implementations: Record<string, StepFn> = {
  read: readInputs,

  retrieve: ({ results }) => {
    const cleaned = results.read?.data as Record<string, string> | undefined;
    const stage = cleaned?.stage || "Movement";
    const question = cleaned?.question || "";
    const output = retrieveRuleSections(stage, question, 4);
    if (output.hits.length === 0) {
      throw new Error(`No ASLSK #3 rule sections matched "${stage}".`);
    }
    const citations = output.hits.map((h) => h.citation).join(", ");
    return {
      summary: `Retrieved ${output.hits.length} ASLSK #3 sections (${citations})${
        output.matchedTerrain.length > 0 ? ` + ${output.matchedTerrain.length} TEC terrain row(s)` : ""
      }.`,
      data: output
    };
  },

  teach: ({ results }) => {
    const cleaned = results.read?.data as Record<string, string> | undefined;
    const retrieved = results.retrieve?.data as RetrievalOutput | undefined;
    if (!retrieved) throw new Error("Missing retrieved rule sections.");
    const stage = cleaned?.stage || "Movement";
    const question = cleaned?.question || "";
    const teachData = teachFromRetrieved(stage, question, retrieved);
    return {
      summary: `Briefed [${teachData.citedSections.map((s) => `§${s}`).join(", ")}] with 2d6 (${teachData.sampleDice.colored}+${teachData.sampleDice.white}=${teachData.sampleDice.total}) and table excerpt.`,
      data: teachData
    };
  },

  answer: ({ results }) => {
    const cleaned = results.read?.data as Record<string, string> | undefined;
    const retrieved = results.retrieve?.data as RetrievalOutput | undefined;
    const teachData = results.teach?.data as TeachOutput | undefined;
    if (!retrieved || !teachData) throw new Error("Missing teach or retrieval context.");
    const stage = cleaned?.stage || "Movement";
    const question = cleaned?.question || "";
    const answerData = evaluateTacticalQuery(stage, question, retrieved, teachData);
    return {
      summary: `${answerData.verdict}: ${answerData.rulingText}`,
      data: answerData
    };
  },

  verify: ({ results }) => {
    const retrieved = results.retrieve?.data as RetrievalOutput | undefined;
    const answerData = results.answer?.data as AnswerOutput | undefined;
    if (!retrieved || !answerData) throw new Error("Missing answer output to verify.");

    const check = verifyGroundedRuling({
      rulingText: answerData.rulingText,
      citedSections: answerData.citedSections,
      allowedSectionIds: retrieved.allowedSectionIds,
      queryWasBleedRejected: answerData.queryWasBleedRejected,
      mathCheck: answerData.mathCheck
        ? {
            computedSum: answerData.mathCheck.computedSum,
            statedTotal: answerData.mathCheck.statedTotal
          }
        : undefined
    });

    if (!check.passed) {
      throw new Error(`Verification flagged: ${check.warnings.join(" | ")}`);
    }

    return {
      summary: answerData.queryWasBleedRejected
        ? `PASSED: Rule Bleed Guard intercepted full-ASL mechanic and cited [${answerData.citedSections.map((s) => `§${s}`).join(", ")}].`
        : `PASSED: ${answerData.citedSections.length} citation(s) verified against retrieved context, 0 rule-bleed terms, math accurate.`,
      data: check
    };
  },

  progress: ({ results }) => {
    const cleaned = results.read?.data as Record<string, string> | undefined;
    const answerData = results.answer?.data as AnswerOutput | undefined;
    const stage = cleaned?.stage || "Movement";

    const stages = project.inputs.find((f) => f.id === "stage")?.options ?? ["Movement", "Fire", "Rout"];
    const existing = load<string[]>(PROGRESS_KEY, []);

    const canAdvance = answerData?.verdict !== "ILLEGAL / RULE BLEED" || answerData.queryWasBleedRejected;
    const updated = canAdvance && !existing.includes(stage) ? [...existing, stage] : existing;
    save(PROGRESS_KEY, updated);

    const idx = stages.indexOf(stage);
    const nextStage = idx >= 0 && idx + 1 < stages.length ? stages[idx + 1] : null;

    return {
      summary: `Saved "${stage}" progress locally (${updated.length}/${stages.length} stages completed).${
        nextStage ? ` Next unlocked: ${nextStage}.` : " All core pipeline stages completed!"
      }`,
      data: {
        completedStages: updated,
        currentStage: stage,
        nextStage
      }
    };
  }
};
