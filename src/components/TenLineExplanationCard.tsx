import React, { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import {
  buildTenLineExplanation,
  type TenLineExplanationInput,
} from '../utils/tenLineExplanation';

interface TenLineExplanationCardProps extends TenLineExplanationInput {
  isSelectedCorrect: boolean;
  rightAction?: React.ReactNode;
}

export const TenLineExplanationCard: React.FC<TenLineExplanationCardProps> = ({
  subject,
  topic,
  question,
  options,
  correctAnswer,
  selectedAnswer,
  explanation,
  explanationTa,
  isSelectedCorrect,
  rightAction,
}) => {
  const lines = useMemo(
    () =>
      buildTenLineExplanation({
        subject,
        topic,
        question,
        options,
        correctAnswer,
        selectedAnswer,
        explanation,
        explanationTa,
      }),
    [subject, topic, question, options, correctAnswer, selectedAnswer, explanation, explanationTa]
  );

  return (
    <div
      role="region"
      aria-label="10-Line Answer Explanation"
      className="max-w-3xl rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-700">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-900 dark:text-blue-400 shrink-0" />
          <span>10-Line Step-by-Step Explanation</span>
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`text-xs font-semibold ${
              isSelectedCorrect
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {isSelectedCorrect
              ? 'Great job — your answer is correct.'
              : `Correct Option: ${correctAnswer}`}
          </span>
          {rightAction}
        </div>
      </div>

      <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200 font-tamil leading-relaxed">
        {lines.map((line) => (
          <li key={line.number} className="flex items-start gap-3">
            <span className="mt-0.5 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono-tabular text-[11px] font-bold flex items-center justify-center shrink-0">
              {line.number}
            </span>
            <p className="min-w-0">
              <strong className="font-semibold text-slate-900 dark:text-white">
                {line.label}:{' '}
              </strong>
              <span>{line.text}</span>
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
};
