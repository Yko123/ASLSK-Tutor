import React, { useState } from 'react';
import { COURSE_SYLLABUS } from '../data/syllabusData';
import { Lesson, Chapter, QuizQuestion } from '../types/syllabus';
import { 
  BookOpen, 
  CheckCircle2, 
  Target, 
  Award, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight, 
  GraduationCap, 
  ShieldAlert, 
  RotateCcw,
  Compass,
  Eye,
  Shield,
  Layers,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { TerrainExplorerTool, CounterInspectorTool, RallyCalculatorTool } from './InteractiveLessonTools';
import { GlossaryText } from './GlossaryText';
import confetti from 'canvas-confetti';

interface SyllabusLessonViewProps {
  currentLessonId: string;
  onSelectLesson: (lessonId: string, drillStepId?: string) => void;
  onLaunchHexDrill?: (drillStepId: string) => void;
  completedLessons: string[];
  onMarkLessonCompleted: (lessonId: string) => void;
}

export const SyllabusLessonView: React.FC<SyllabusLessonViewProps> = ({
  currentLessonId,
  onSelectLesson,
  onLaunchHexDrill,
  completedLessons,
  onMarkLessonCompleted
}) => {
  const [activeTab, setActiveTab] = useState<'ARTICLE' | 'INTERACTIVE' | 'QUIZ'>('ARTICLE');
  const [showFullSyllabusModal, setShowFullSyllabusModal] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});

  // Flattened lessons for navigation
  const allLessons: Lesson[] = COURSE_SYLLABUS.chapters.flatMap(ch => ch.lessons);
  const currentLessonIndex = allLessons.findIndex(l => l.id === currentLessonId);
  const currentLesson: Lesson = allLessons[currentLessonIndex] || allLessons[0];
  const currentChapter = COURSE_SYLLABUS.chapters.find(ch => ch.id === currentLesson.chapterId)!;

  // Handle Quiz answer
  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (quizSubmitted[questionId]) return;
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleGradeQuiz = (questions: QuizQuestion[]) => {
    const newSubmitted: Record<string, boolean> = { ...quizSubmitted };
    let allCorrect = true;
    questions.forEach(q => {
      newSubmitted[q.id] = true;
      if (quizAnswers[q.id] !== q.correctIndex) {
        allCorrect = false;
      }
    });
    setQuizSubmitted(newSubmitted);

    if (allCorrect) {
      try {
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.7 } });
      } catch (e) {}
      onMarkLessonCompleted(currentLesson.id);
    }
  };

  const handleResetQuiz = (questions: QuizQuestion[]) => {
    const newAnswers = { ...quizAnswers };
    const newSubmitted = { ...quizSubmitted };
    questions.forEach(q => {
      delete newAnswers[q.id];
      delete newSubmitted[q.id];
    });
    setQuizAnswers(newAnswers);
    setQuizSubmitted(newSubmitted);
  };

  // Nav helpers
  const goToNextLesson = () => {
    if (currentLessonIndex < allLessons.length - 1) {
      const next = allLessons[currentLessonIndex + 1];
      onSelectLesson(next.id, next.drillStepId);
      setActiveTab('ARTICLE');
    }
  };

  const goToPrevLesson = () => {
    if (currentLessonIndex > 0) {
      const prev = allLessons[currentLessonIndex - 1];
      onSelectLesson(prev.id, prev.drillStepId);
      setActiveTab('ARTICLE');
    }
  };

  const isCompleted = completedLessons.includes(currentLesson.id);
  const progressPercent = Math.round((completedLessons.length / allLessons.length) * 100);

  return (
    <div className="flex flex-col bg-[#0f1319] text-neutral-200 min-h-[600px] rounded-xl border border-neutral-700/80 shadow-2xl overflow-hidden">
      
      {/* ------------------------------------------------------------- */}
      {/* SYLLABUS HEADER */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-gradient-to-r from-[#171e29] via-[#1c2433] to-[#141a24] border-b border-neutral-700 p-4 md:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <GraduationCap className="w-3.5 h-3.5" />
                OFFICIAL ASLSK #3 SYLLABUS
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                Chapter {currentChapter.chapterCode} &bull; {currentChapter.title}
              </span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white font-military tracking-wide flex items-center gap-2">
              {COURSE_SYLLABUS.courseTitle}
            </h2>
            <p className="text-xs text-neutral-300 max-w-3xl mt-1 leading-relaxed">
              {COURSE_SYLLABUS.courseSubtitle}. Grounded exclusively in the official 54-page rulebook with zero 600-page ASL rule bleed.
            </p>
          </div>

          {/* Progress & Overview Button */}
          <div className="flex items-center gap-3 self-end md:self-center">
            <div className="bg-[#12161f] border border-neutral-700 px-3 py-2 rounded-xl text-right">
              <div className="text-[10px] font-mono text-neutral-400 uppercase">Course Progress</div>
              <div className="flex items-center gap-2">
                <div className="w-24 bg-neutral-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-mono font-bold text-amber-400">{progressPercent}%</span>
              </div>
            </div>

            <button
              onClick={() => setShowFullSyllabusModal(true)}
              className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 shadow transition-all"
            >
              <Layers className="w-4 h-4 text-amber-400" />
              <span>Full Roadmap</span>
            </button>
          </div>
        </div>

        {/* Chapter Tabs & Lesson Selector Pills */}
        <div className="mt-4 pt-3 border-t border-neutral-700/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            {COURSE_SYLLABUS.chapters.map(ch => (
              <div key={ch.id} className="flex items-center gap-1.5 mr-2">
                <span className="text-[11px] font-mono font-bold text-neutral-400 whitespace-nowrap">
                  Ch {ch.chapterCode}:
                </span>
                {ch.lessons.map(ls => {
                  const isCurrent = ls.id === currentLesson.id;
                  const isDone = completedLessons.includes(ls.id);
                  return (
                    <button
                      key={ls.id}
                      onClick={() => {
                        onSelectLesson(ls.id, ls.drillStepId);
                        setActiveTab('ARTICLE');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all flex items-center gap-1 border whitespace-nowrap ${
                        isCurrent
                          ? 'bg-amber-500 text-black border-amber-400 font-bold shadow-md'
                          : isDone
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700 hover:bg-emerald-900/60'
                          : 'bg-neutral-800/90 text-neutral-300 border-neutral-700 hover:border-neutral-500'
                      }`}
                      title={`${ls.code}: ${ls.title}`}
                    >
                      {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                      <span>{ls.code}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-neutral-400 self-end">
            <span>Lesson {currentLessonIndex + 1} of {allLessons.length}</span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* LESSON NAVIGATION BAR */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-[#12161f] border-b border-neutral-800 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-400 font-mono font-bold text-xs border border-amber-500/30">
            LESSON {currentLesson.code}
          </span>
          <div>
            <h3 className="text-base font-bold text-white font-military">
              <GlossaryText text={currentLesson.title} />
            </h3>
            <p className="text-xs text-neutral-400">
              <GlossaryText text={currentLesson.subtitle} />
            </p>
          </div>
        </div>

        {/* View Mode Tabs (Article, Interactive, Quiz) */}
        <div className="flex items-center bg-neutral-900 border border-neutral-700/80 rounded-xl p-1 gap-1">
          <button
            onClick={() => setActiveTab('ARTICLE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'ARTICLE'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>1. Lesson Article</span>
          </button>

          <button
            onClick={() => setActiveTab('INTERACTIVE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'INTERACTIVE'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>2. {currentLesson.drillStepId ? 'Tactical Drill' : 'Interactive Lab'}</span>
          </button>

          <button
            onClick={() => setActiveTab('QUIZ')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'QUIZ'
                ? 'bg-amber-500 text-black font-bold shadow'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>3. Comprehension Quiz ({currentLesson.quiz.length} Qs)</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* MAIN CONTENT AREA */}
      {/* ------------------------------------------------------------- */}
      <div className="p-5 flex-1 overflow-y-auto max-h-[700px]">
        {/* TAB 1: LESSON ARTICLE */}
        {activeTab === 'ARTICLE' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-700">
              <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-amber-500" />
                AUTHORITATIVE TEXT • {currentLesson.article.readTimeMinutes} MIN READ
              </span>
              <span className="text-xs font-mono bg-neutral-800 text-neutral-300 px-2 py-0.5 rounded border border-neutral-700">
                {currentLesson.ruleCitation}
              </span>
            </div>

            {currentLesson.article.contentSections.map((sec, idx) => (
              <div key={idx} className="bg-[#141922] border border-neutral-800 rounded-xl p-5 space-y-3">
                <h4 className="text-base font-bold text-amber-300 font-military tracking-wide">
                  <GlossaryText text={sec.heading} />
                </h4>

                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-sm text-neutral-200 leading-relaxed font-sans">
                    <GlossaryText text={p} />
                  </p>
                ))}

                {sec.bulletPoints && (
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-neutral-300 pl-2">
                    {sec.bulletPoints.map((bp, bIdx) => (
                      <li key={bIdx} className="leading-relaxed">
                        <GlossaryText text={bp} />
                      </li>
                    ))}
                  </ul>
                )}

                {sec.table && (
                  <div className="overflow-x-auto mt-3 border border-neutral-700/80 rounded-lg">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead className="bg-neutral-800 text-amber-300 font-mono font-bold border-b border-neutral-700">
                        <tr>
                          {sec.table.headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-2.5">
                              <GlossaryText text={h} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-800 font-mono text-neutral-300">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-neutral-800/40">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-2.5">
                                <GlossaryText text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {sec.calloutTip && (
                  <div className="bg-amber-950/40 border-l-4 border-amber-500 p-3 rounded-r-lg text-xs text-amber-200">
                    <strong className="text-amber-400">Tactical Tip: </strong>
                    <GlossaryText text={sec.calloutTip} />
                  </div>
                )}

                {sec.ruleBleedWarning && (
                  <div className="bg-red-950/40 border-l-4 border-red-500 p-3 rounded-r-lg text-xs text-red-200 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-red-400">Rule Bleed Alert: </strong>
                      <GlossaryText text={sec.ruleBleedWarning} />
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Bottom Call to Action to Next Section */}
            <div className="flex items-center justify-between pt-4 border-t border-neutral-700">
              <span className="text-xs text-neutral-400">Finished the article? Test your comprehension or practice on the board.</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('INTERACTIVE')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all"
                >
                  <span>Go to Interactive Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INTERACTIVE LAB / SIMULATION DRILL */}
        {activeTab === 'INTERACTIVE' && (
          <div className="max-w-4xl mx-auto space-y-5">
            {currentLesson.interactiveToolType === 'TERRAIN_EXPLORER' && (
              <TerrainExplorerTool />
            )}

            {currentLesson.interactiveToolType === 'COUNTER_INSPECTOR' && (
              <CounterInspectorTool />
            )}

            {currentLesson.interactiveToolType === 'RALLY_CALCULATOR' && (
              <RallyCalculatorTool />
            )}

            {currentLesson.drillStepId && (
              <div className="bg-[#151922] border border-neutral-700/80 rounded-xl p-6 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <Target className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-white font-military">
                    Hexboard Tactical Simulation Drill
                  </h4>
                  <p className="text-xs text-neutral-300 max-w-xl mx-auto mt-1 leading-relaxed">
                    This lesson features a live interactive tactical drill on the mapboard! You can move counters, audit terrain modifiers, raycast Line of Sight, and resolve combat dice directly on the flat-topped hex grid.
                  </p>
                </div>

                {onLaunchHexDrill && (
                  <button
                    onClick={() => onLaunchHexDrill(currentLesson.drillStepId!)}
                    className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-black font-bold font-military rounded-xl shadow-xl inline-flex items-center gap-2 transition-all text-sm"
                  >
                    <Target className="w-4 h-4" />
                    <span>Launch Tactical Simulation on Hexboard</span>
                  </button>
                )}

                <p className="text-[11px] text-neutral-400">
                  You can also switch to the <strong>TUTORIAL DRILLS</strong> simulator tab in the top header at any time to execute this scenario.
                </p>
              </div>
            )}

            {!currentLesson.drillStepId && !currentLesson.interactiveToolType && (
              <div className="bg-[#151922] border border-neutral-700/80 rounded-xl p-6 text-center space-y-3">
                <h4 className="text-base font-bold text-white font-military">
                  Conceptual Reference & Comprehension Check
                </h4>
                <p className="text-xs text-neutral-300 max-w-md mx-auto">
                  This lesson focuses on administrative and foundational procedures. Proceed to the Comprehension Quiz to test your mastery of these rules!
                </p>
                <button
                  onClick={() => setActiveTab('QUIZ')}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs rounded-xl shadow inline-flex items-center gap-1.5 transition-all"
                >
                  <span>Take Comprehension Quiz</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COMPREHENSION QUIZ */}
        {activeTab === 'QUIZ' && (
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-700">
              <div>
                <h4 className="text-base font-bold text-white font-military flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-amber-500" />
                  Lesson {currentLesson.code} Comprehension Quiz
                </h4>
                <p className="text-xs text-neutral-400">Answer all questions to demonstrate rulebook mastery and complete this lesson.</p>
              </div>
              <button
                onClick={() => handleResetQuiz(currentLesson.quiz)}
                className="text-xs font-mono text-neutral-400 hover:text-white flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-4">
              {currentLesson.quiz.map((q, qIdx) => {
                const selectedOpt = quizAnswers[q.id];
                const isGraded = quizSubmitted[q.id];
                const isCorrect = selectedOpt === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className={`bg-[#141922] border rounded-xl p-4 transition-all ${
                      isGraded
                        ? isCorrect
                          ? 'border-emerald-600 bg-emerald-950/20'
                          : 'border-red-600 bg-red-950/20'
                        : 'border-neutral-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <span className="text-xs font-bold font-mono text-amber-400">
                        QUESTION {qIdx + 1} OF {currentLesson.quiz.length}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">
                        {q.ruleCitation}
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-white mb-3 leading-relaxed">
                      <GlossaryText text={q.question} />
                    </p>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = selectedOpt === optIdx;
                        let optionStyle = 'border-neutral-700 bg-neutral-900/80 text-neutral-300 hover:border-neutral-500';

                        if (isGraded) {
                          if (optIdx === q.correctIndex) {
                            optionStyle = 'border-emerald-500 bg-emerald-900/50 text-emerald-200 font-bold';
                          } else if (isChosen && !isCorrect) {
                            optionStyle = 'border-red-500 bg-red-900/50 text-red-200 font-bold';
                          } else {
                            optionStyle = 'border-neutral-800 bg-neutral-950/60 text-neutral-500 opacity-60';
                          }
                        } else if (isChosen) {
                          optionStyle = 'border-amber-400 bg-amber-500/20 text-white font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={isGraded}
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`w-full text-left p-3 rounded-lg border text-xs transition-all flex items-center justify-between ${optionStyle}`}
                          >
                            <span><GlossaryText text={opt} /></span>
                            {isGraded && optIdx === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isGraded && (
                      <div className={`mt-3 p-3 rounded-lg text-xs leading-relaxed font-mono ${
                        isCorrect
                          ? 'bg-emerald-950/60 text-emerald-200 border border-emerald-800'
                          : 'bg-red-950/60 text-red-200 border border-red-800'
                      }`}>
                        <strong>{isCorrect ? '✓ Correct! ' : '✗ Incorrect. '}</strong>
                        <GlossaryText text={q.explanation} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Grade Quiz Button */}
            <div className="pt-3 border-t border-neutral-700 flex items-center justify-between">
              <span className="text-xs text-neutral-400">
                {Object.keys(quizSubmitted).length > 0 &&
                  `Scored ${currentLesson.quiz.filter(q => quizAnswers[q.id] === q.correctIndex).length} / ${currentLesson.quiz.length} correct`}
              </span>

              <button
                onClick={() => handleGradeQuiz(currentLesson.quiz)}
                disabled={Object.keys(quizAnswers).length < currentLesson.quiz.length}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-black font-bold font-military rounded-xl shadow-lg transition-all text-xs"
              >
                Submit Answers & Check Mastery
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* LESSON FOOTER NAVIGATION */}
      {/* ------------------------------------------------------------- */}
      <div className="bg-[#12161f] border-t border-neutral-800 px-5 py-3 flex items-center justify-between">
        <button
          onClick={goToPrevLesson}
          disabled={currentLessonIndex === 0}
          className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-300 font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-all"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous Lesson</span>
        </button>

        <div className="flex items-center gap-2">
          {isCompleted ? (
            <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Lesson Completed
            </span>
          ) : (
            <button
              onClick={() => onMarkLessonCompleted(currentLesson.id)}
              className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 border border-neutral-600 text-neutral-300 text-xs rounded-lg font-mono"
            >
              Mark Completed
            </button>
          )}
        </div>

        <button
          onClick={goToNextLesson}
          disabled={currentLessonIndex === allLessons.length - 1}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 text-black font-bold text-xs rounded-lg flex items-center gap-1.5 shadow transition-all font-military"
        >
          <span>Next Lesson</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* FULL SYLLABUS ROADMAP MODAL */}
      {/* ------------------------------------------------------------- */}
      {showFullSyllabusModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151a23] border border-neutral-700 rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in">
            <div className="p-5 border-b border-neutral-700 flex items-center justify-between bg-neutral-900">
              <div>
                <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-bold">COURSE ROADMAP & SYLLABUS</span>
                <h3 className="text-xl font-bold text-white font-military">
                  {COURSE_SYLLABUS.courseTitle}
                </h3>
              </div>
              <button
                onClick={() => setShowFullSyllabusModal(false)}
                className="w-8 h-8 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {/* Course Overview & Objectives */}
              <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4 space-y-3">
                <h4 className="text-xs font-mono font-bold text-amber-300 uppercase">1. Course Overview & Learning Objectives</h4>
                <p className="text-xs text-neutral-300 leading-relaxed">{COURSE_SYLLABUS.overview}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {COURSE_SYLLABUS.learningObjectives.map((obj, oIdx) => (
                    <div key={oIdx} className="flex items-start gap-2 text-[11px] text-neutral-300">
                      <span className="text-amber-400 font-bold font-mono">0{oIdx + 1}.</span>
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Anti-Bleed Pledge */}
              <div className="bg-red-950/30 border border-red-800/80 rounded-xl p-4 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <div className="text-xs text-red-200 space-y-1">
                  <strong className="text-red-400 block font-mono">Anti-Bleed Safeguard: Strict ASLSK #3 Grounding</strong>
                  <p className="leading-relaxed">{COURSE_SYLLABUS.antiBleedCommitment}</p>
                </div>
              </div>

              {/* Chapter & Lesson Directory */}
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold text-amber-300 uppercase">2. Complete Syllabus Directory</h4>
                {COURSE_SYLLABUS.chapters.map(ch => (
                  <div key={ch.id} className="bg-neutral-900/80 border border-neutral-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                      <span className="text-sm font-bold text-white font-military">
                        Chapter {ch.chapterCode}: {ch.title}
                      </span>
                      <span className="text-[11px] font-mono text-neutral-400">{ch.ruleCitation}</span>
                    </div>
                    <p className="text-xs text-neutral-400 mb-2">{ch.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ch.lessons.map(ls => {
                        const isDone = completedLessons.includes(ls.id);
                        return (
                          <button
                            key={ls.id}
                            onClick={() => {
                              onSelectLesson(ls.id, ls.drillStepId);
                              setShowFullSyllabusModal(false);
                              setActiveTab('ARTICLE');
                            }}
                            className="p-2.5 rounded-lg border border-neutral-800 bg-[#12161e] hover:border-amber-500 text-left transition-all flex items-center justify-between group"
                          >
                            <div>
                              <div className="text-xs font-bold text-neutral-200 group-hover:text-amber-300 flex items-center gap-1.5">
                                <span className="font-mono text-amber-500">{ls.code}</span>
                                <span className="truncate">{ls.title}</span>
                              </div>
                              <div className="text-[10px] text-neutral-400 font-mono mt-0.5">{ls.ruleCitation}</div>
                            </div>
                            {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-neutral-800 bg-neutral-900 flex justify-end">
              <button
                onClick={() => setShowFullSyllabusModal(false)}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs rounded-xl shadow transition-all font-military"
              >
                Close Roadmap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
