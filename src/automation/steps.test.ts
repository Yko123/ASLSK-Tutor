import { describe, expect, it } from "vitest";

import { project } from "../project.ts";
import { runPipeline } from "./runner.ts";
import { implementations } from "./steps.ts";
import type { AnswerOutput } from "../lib/tactical-engine.ts";
import type { RetrievalOutput } from "../lib/rules-search.ts";

const stepIds = project.steps.map((s) => s.id);

describe("ASLSK #3 6-step grounded pipeline", () => {
  it("completes all 6 steps for a Movement path with Leader bonus", async () => {
    const states = await runPipeline(stepIds, implementations, {
      stage: "Movement",
      question: "My squad starts in open ground and moves into woods and a stone building with a leader."
    });

    for (const id of stepIds) {
      expect(states[id]?.status).toBe("done");
    }

    const teach = states.teach;
    if (teach?.status === "done") {
      const tData = teach.output.data as { sampleDice: { colored: number; white: number; total: number } };
      expect(tData.sampleDice.colored).toBeGreaterThanOrEqual(1);
      expect(tData.sampleDice.colored).toBeLessThanOrEqual(6);
      expect(tData.sampleDice.white).toBeGreaterThanOrEqual(1);
      expect(tData.sampleDice.white).toBeLessThanOrEqual(6);
      expect(tData.sampleDice.total).toBe(tData.sampleDice.colored + tData.sampleDice.white);
    }

    const retrieve = states.retrieve;
    expect(retrieve.status).toBe("done");
    if (retrieve.status === "done") {
      const rData = retrieve.output.data as RetrievalOutput;
      expect(rData.allowedSectionIds).toContain("3.3.1");
    }

    const answer = states.answer;
    expect(answer.status).toBe("done");
    if (answer.status === "done") {
      const aData = answer.output.data as AnswerOutput;
      expect(aData.verdict).toBe("LEGAL");
      expect(aData.mathCheck?.computedSum).toBe(4); // woods (2) + stone building (2)
      expect(aData.mathCheck?.allowance).toBe(6); // base 4 + leader 2
    }
  });

  it("blocks full-ASL Rule Bleed (hexside bypass) and passes verification", async () => {
    const states = await runPipeline(stepIds, implementations, {
      stage: "Movement",
      question: "Can my infantry squad use bypass movement along the woods hexside for 1 MF?"
    });

    for (const id of stepIds) {
      expect(states[id]?.status).toBe("done");
    }

    const teach = states.teach;
    if (teach?.status === "done") {
      const tData = teach.output.data as { sampleDice: { colored: number; white: number; total: number } };
      expect(tData.sampleDice.colored).toBeGreaterThanOrEqual(1);
      expect(tData.sampleDice.colored).toBeLessThanOrEqual(6);
      expect(tData.sampleDice.white).toBeGreaterThanOrEqual(1);
      expect(tData.sampleDice.white).toBeLessThanOrEqual(6);
      expect(tData.sampleDice.total).toBe(tData.sampleDice.colored + tData.sampleDice.white);
    }

    const answer = states.answer;
    if (answer.status === "done") {
      const aData = answer.output.data as AnswerOutput;
      expect(aData.verdict).toBe("ILLEGAL / RULE BLEED");
      expect(aData.queryWasBleedRejected).toBe(true);
      expect(aData.rulingText).toContain("RULE BLEED BLOCKED");
    }
  });

  it("evaluates Fire attacks and Rout legality accurately", async () => {
    const fireStates = await runPipeline(stepIds, implementations, {
      stage: "Fire",
      question: "A 4 FP squad fires adjacent (PBF) at an enemy moving in open ground without assault move."
    });
    expect(fireStates.verify?.status).toBe("done");
    if (fireStates.answer?.status === "done") {
      const aData = fireStates.answer.output.data as AnswerOutput;
      expect(aData.rulingText).toContain("8 effective FP");
    }

    const routStates = await runPipeline(stepIds, implementations, {
      stage: "Rout",
      question: "A broken unit routs through open ground into a woods hex."
    });
    expect(routStates.verify?.status).toBe("done");
    if (routStates.answer?.status === "done") {
      const aData = routStates.answer.output.data as AnswerOutput;
      expect(aData.verdict).toBe("LEGAL");
      expect(aData.mathCheck?.allowance).toBe(6);
    }
  });
});
