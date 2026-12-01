import { TutorialStep } from './wargame';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  ruleCitation: string;
}

export interface ContentSection {
  heading: string;
  paragraphs: string[];
  bulletPoints?: string[];
  ruleBleedWarning?: string;
  calloutTip?: string;
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface LessonArticle {
  id: string;
  title: string;
  ruleCitation: string;
  readTimeMinutes: number;
  contentSections: ContentSection[];
}

export interface Lesson {
  id: string;
  code: string; // e.g. "1.1", "1.2", "1.3", "1.4", "3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9"
  chapterId: 'ch1' | 'ch3';
  title: string;
  subtitle: string;
  ruleCitation: string;
  article: LessonArticle;
  quiz: QuizQuestion[];
  drillStepId?: string; // ID of TutorialStep in curriculum.ts if it has a hexboard drill
  drillStepIds?: string[]; // If multiple drill variants (e.g. 3.2 has LOS drill and FG drill, 3.3 has Assault and Leader bonus drills)
  interactiveToolType?: 'TERRAIN_EXPLORER' | 'COUNTER_INSPECTOR' | 'RALLY_CALCULATOR' | 'HEXBOARD_DRILL';
}

export interface Chapter {
  id: 'ch1' | 'ch3';
  chapterCode: string; // "1.0" or "3.0"
  title: string;
  subtitle: string;
  description: string;
  ruleCitation: string;
  lessons: Lesson[];
}

export interface CourseSyllabus {
  courseTitle: string;
  courseSubtitle: string;
  overview: string;
  targetAudience: string;
  antiBleedCommitment: string;
  rulebookSource: string;
  learningObjectives: string[];
  chapters: Chapter[];
}
