import React, { useState } from 'react';
import { Bot, Send, Sparkles, BookOpen, ShieldCheck } from 'lucide-react';
import type { LanguageMode } from '../utils/examEngine';
import type { SyllabusUnit } from '../data/tnpscSeedData';

interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  topicContext?: string;
  isAiGenerated: boolean;
  createdAt: string;
}

interface AiTamilTutorViewProps {
  lang: LanguageMode;
  syllabusUnits: SyllabusUnit[];
  chatHistory: ChatMessage[];
  isSending: boolean;
  onSendMessage: (message: string, topicContext: string) => Promise<void>;
}

const QUICK_PROMPTS = [
  {
    label: 'Explain this topic simply',
    prompt: 'Explain this TNPSC Group 4 syllabus topic simply for a beginner in Tamil and English.',
  },
  {
    label: 'Give me short notes',
    prompt: 'Give me structured exam-oriented short notes and bullet points on this topic.',
  },
  {
    label: 'Ask 10 MCQs',
    prompt: 'Generate practice MCQs with bilingual explanations on this topic (clearly labelled as AI-generated practice).',
  },
  {
    label: 'Explain in Tamil',
    prompt: 'இந்தத் தலைப்பை எளிய தமிழில் (Simple Tamil) எடுத்துக்காட்டுகளுடன் விளக்கவும்.',
  },
  {
    label: 'Explain in English',
    prompt: 'Explain this topic clearly in English with key constitutional/textbook references.',
  },
  {
    label: 'Give important exam facts',
    prompt: 'Give me the highest-yield important exam facts, dates, and memory tricks for this topic.',
  },
  {
    label: 'Test my knowledge',
    prompt: 'Test my knowledge on this topic with rapid-fire revision questions and memory checks.',
  },
];

export const AiTamilTutorView: React.FC<AiTamilTutorViewProps> = ({
  lang,
  syllabusUnits,
  chatHistory,
  isSending,
  onSendMessage,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(
    'General Tamil Unit 1: எழுத்து இலக்கணம் & அளபெடை'
  );
  const [inputText, setInputText] = useState('');

  const t = (ta: string, en: string) => {
    if (lang === 'ta') return ta;
    if (lang === 'en') return en;
    return `${ta} · ${en}`;
  };

  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;
    setInputText('');
    await onSendMessage(trimmed, selectedTopic);
  };

  return (
    <div className="space-y-6">
      {/* Header & Syllabus Context Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>
                Server-Side Gemini AI Coaching · Grounded in Official TNPSC Group 4 Syllabus
              </span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 font-tamil">
              <Bot className="w-6 h-6 text-blue-900 dark:text-blue-400" />
              <span>{t('AI தமிழ்ப் பயிற்சியாளர்', 'Personal AI Tamil & Exam Tutor')}</span>
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              AI-generated study explanations and practice questions are clearly labelled and never misrepresented as official previous-year questions.
            </p>
          </div>

          <div className="w-full lg:w-80">
            <label
              htmlFor="tutor-topic-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Active Syllabus Topic Context
            </label>
            <select
              id="tutor-topic-select"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white font-tamil"
            >
              <option value="General Tamil Unit 1: எழுத்து இலக்கணம் & அளபெடை">
                General Tamil Unit 1: எழுத்து இலக்கணம் & அளபெடை
              </option>
              <option value="General Tamil Unit 7: திருக்குறள் & சங்க இலக்கியம்">
                General Tamil Unit 7: திருக்குறள் & சங்க இலக்கியம்
              </option>
              <option value="General Studies Unit 4: Indian Polity – Fundamental Rights (Art 12-35)">
                GS Unit 4: Indian Polity – Fundamental Rights (Art 12-35)
              </option>
              <option value="General Studies Unit 6: Keeladi, Justice Party & Periyar">
                GS Unit 6: Keeladi, Justice Party & Social Movements
              </option>
              <option value="Aptitude: HCF & LCM, Simple & Compound Interest Shortcuts">
                Aptitude: HCF & LCM, Simple & Compound Interest
              </option>
              {syllabusUnits.map((u) => (
                <option key={u.id} value={`${u.subject} - ${u.titleEn}`}>
                  {u.subject}: {u.titleTa} ({u.titleEn})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 7 Mandatory Quick Prompts */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-800 dark:text-blue-400" />
            <span>Quick Coaching Prompts (Click to ask immediately):</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp.label}
                type="button"
                disabled={isSending}
                onClick={() => handleSend(qp.prompt)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-800 dark:hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Conversation History Container */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[540px]">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {chatHistory.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-3xl rounded-xl p-4 text-sm space-y-2 ${
                  msg.role === 'user'
                    ? 'bg-blue-900 text-white'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-4 text-xs opacity-75">
                  <span className="font-semibold">
                    {msg.role === 'user' ? 'You (Student)' : 'TNPSC AI Exam Coach'}
                  </span>
                  {msg.isAiGenerated && (
                    <span>AI-Generated Study Guidance · Syllabus Grounded</span>
                  )}
                </div>
                <div className="whitespace-pre-wrap leading-relaxed font-tamil">
                  {msg.content}
                </div>
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                Preparing bilingual TNPSC syllabus explanation...
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputText);
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t(
              'உங்கள் சந்தேகத்தைத் தமிழிலோ ஆங்கிலத்திலோ கேட்கவும்...',
              'Ask any TNPSC Group 4 doubt in Tamil or English...'
            )}
            aria-label="Ask AI Tamil Tutor"
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-800 font-tamil"
          />
          <button
            type="submit"
            disabled={isSending || !inputText.trim()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Ask Tutor</span>
          </button>
        </form>
      </section>
    </div>
  );
};
