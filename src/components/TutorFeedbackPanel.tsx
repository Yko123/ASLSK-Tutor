import React from 'react';
import { TutorialStep, ValidationResult } from '../types/wargame';
import { Award, AlertTriangle, Lightbulb, ChevronRight, CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { GlossaryText } from './GlossaryText';
import confetti from 'canvas-confetti';

interface TutorFeedbackPanelProps {
  currentStep: TutorialStep;
  validationResult: ValidationResult | null;
  onNextStep: () => void;
  onResetStep: () => void;
  hasNextStep: boolean;
  onOpenSyllabusLesson?: () => void;
}

export const TutorFeedbackPanel: React.FC<TutorFeedbackPanelProps> = ({
  currentStep,
  validationResult,
  onNextStep,
  onResetStep,
  hasNextStep,
  onOpenSyllabusLesson
}) => {
  const [showHint, setShowHint] = React.useState(false);

  // Trigger confetti on success
  React.useEffect(() => {
    if (validationResult?.isValid) {
      try {
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.8 }
        });
      } catch (e) {
        // Safe fallback if confetti isn't available
      }
    }
  }, [validationResult]);

  return (
    <div className="bg-[#1b2027] border border-wargame-border rounded-xl p-4 shadow-xl flex flex-col space-y-4">
      {/* Step Header */}
      <div className="border-b border-neutral-700/80 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-6 h-6 rounded bg-amber-600 text-black font-mono font-bold text-xs flex items-center justify-center">
              {currentStep.stepNumber}
            </span>
            <span className="text-[11px] font-mono text-amber-400 font-bold uppercase">
              DRILL: {currentStep.stage}
            </span>
          </div>
          <span className="text-[11px] font-mono bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded border border-neutral-700">
            {currentStep.ruleCitation}
          </span>
        </div>

        <h3 className="text-base font-bold text-white font-military tracking-wide mt-1.5">
          {currentStep.title}
        </h3>
        <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
          <GlossaryText text={currentStep.playerObjective} />
        </p>
      </div>

      {/* Concept Explanation Box */}
      <div className="bg-neutral-900/90 border border-neutral-800 rounded-lg p-3 text-xs space-y-1.5">
        <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">
          RULE CONCEPT & TACTICAL DOCTRINE:
        </span>
        <div className="text-neutral-300 whitespace-pre-line leading-relaxed font-sans">
          <GlossaryText text={currentStep.conceptExplanation} />
        </div>
      </div>

      {onOpenSyllabusLesson && (
        <button
          onClick={onOpenSyllabusLesson}
          className="w-full py-1.5 px-3 bg-neutral-800/90 hover:bg-neutral-700/90 border border-neutral-700 rounded-lg text-xs text-amber-300 font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
        >
          <BookOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Read Lesson Article & Take Quiz in Syllabus</span>
        </button>
      )}

      {/* Validation Feedback Banner (Appears after player moves or fires on board) */}
      {validationResult && (
        <div
          className={`p-3.5 rounded-xl border text-xs space-y-2 transition-all ${
            validationResult.isValid
              ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-200'
              : validationResult.isIllegalPlay
              ? 'bg-red-950/70 border-red-500/80 text-red-200'
              : 'bg-amber-950/70 border-amber-500/80 text-amber-200'
          }`}
        >
          <div className="flex items-center space-x-2 font-bold text-sm">
            {validationResult.isValid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <span>{validationResult.message}</span>
          </div>

          {validationResult.details && (
            <p className="text-neutral-200 text-xs leading-relaxed">
              <GlossaryText text={validationResult.details} />
            </p>
          )}

          {validationResult.correction && (
            <div className="bg-black/40 p-2 rounded border border-amber-500/30 text-amber-300">
              <strong className="block text-[10px] uppercase tracking-wide">HOW TO RECTIFY:</strong>
              <span><GlossaryText text={validationResult.correction} /></span>
            </div>
          )}

          {validationResult.ruleCitation && (
            <div className="text-[10px] font-mono text-neutral-400 pt-1 border-t border-neutral-800">
              Enforced by Rule Citation: <strong className="text-amber-400">{validationResult.ruleCitation}</strong>
            </div>
          )}
        </div>
      )}

      {/* Hint & Drill Navigation Controls */}
      <div className="flex flex-col space-y-2 pt-2 border-t border-neutral-800">
        {showHint && (
          <div className="bg-amber-950/30 border border-amber-700/50 p-2.5 rounded-lg text-xs text-amber-200 flex items-start space-x-2">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[10px] uppercase text-amber-400">Tactical Hint:</strong>
              <span><GlossaryText text={currentStep.hint} /></span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              onClick={onResetStep}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium transition-colors"
              title="Reset Drill to Starting Positions"
            >
              <RotateCcw className="w-3.5 h-3.5 text-neutral-400" />
              <span>Reset</span>
            </button>
          </div>

          {hasNextStep && (
            <button
              onClick={onNextStep}
              disabled={!validationResult?.isValid}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-lg font-bold text-xs font-military tracking-wider transition-all ${
                validationResult?.isValid
                  ? 'bg-amber-600 hover:bg-amber-500 text-black shadow-lg hover:scale-102 cursor-pointer'
                  : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              }`}
            >
              <span>ADVANCE TO NEXT CONCEPT</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
