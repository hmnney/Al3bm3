'use client';

import { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Eye,
  Check,
  X,
  Minus,
} from 'lucide-react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import type { ActiveQuestion, Team } from '@/lib/types';
import { TEAM_COLOR_MAP, CATEGORY_MAP } from '@/lib/constants';
import {
  questionImageUrl,
  questionAudioUrl,
  questionVideoUrl,
} from '@/lib/media';
import { useCountdownTimer } from '@/hooks/use-countdown-timer';
import { GameButton } from './game-button';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { MediaImage } from './media-image';
import { AudioPlayer } from './audio-player';
import { VideoPlayer } from './video-player';

interface QuestionModalProps {
  question: ActiveQuestion | null;
  currentTeam: Team;
  opponentTeam: Team;
  timerSeconds: number;
  largeTimer: boolean;
  autoPauseOnReveal?: boolean;
  timeUpSound?: boolean;
  onClose: () => void;
  onResult: (
    question: ActiveQuestion,
    result: 'current' | 'opponent' | 'none'
  ) => void;
}

function formatMMSS(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function QuestionModal({
  question,
  currentTeam,
  opponentTeam,
  timerSeconds,
  largeTimer,
  autoPauseOnReveal = true,
  timeUpSound = true,
  onClose,
  onResult,
}: QuestionModalProps) {
  const open = question !== null;
  const [revealed, setRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const timer = useCountdownTimer(timerSeconds);
  const reduceMotion = useReducedMotion();

  // Auto-start the timer whenever a new question opens, and reset reveal state.
  useEffect(() => {
    if (open) {
      setRevealed(false);
      setSelectedOption(null);
      timer.startFresh();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, question?.question.id, question?.team]);

  useEffect(() => {
    if (!open || timer.seconds !== 0 || !timeUpSound) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      [0, 0.25, 0.5].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.value = 0.15;
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.18);
      });
    } catch { /* sound is best-effort */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.seconds === 0, open]);

  const category = question ? CATEGORY_MAP[question.question.categoryId] : null;
  const currentColor = TEAM_COLOR_MAP[currentTeam.colorId];

  // Detect Multiple Choice and pre-compute option data + correct letter.
  const mcData = (() => {
    const q = question?.question;
    if (!q) return null;
    const isMC =
      q.questionType === 'multiple_choice' ||
      !!(q.optionA || q.optionB || q.optionC || q.optionD);
    if (!isMC) return null;
    const opts: [string, string | undefined][] = [
      ['A', q.optionA],
      ['B', q.optionB],
      ['C', q.optionC],
      ['D', q.optionD],
    ];
    const hasAny = opts.some(([, v]) => v);
    if (!hasAny) return null;
    const correctLetter = opts.find(
      ([, v]) => v && v.trim().toLowerCase() === q.answer.trim().toLowerCase()
    )?.[0];
    return { opts, correctLetter };
  })();
  const isMC = mcData !== null;

  const reveal = () => {
    setRevealed(true);
    if (autoPauseOnReveal) timer.pause();
  };
  const handleOptionClick = (letter: string) => {
    if (revealed) return;
    setSelectedOption(letter);
    reveal();
  };

  const handleResult = (result: 'current' | 'opponent' | 'none') => {
    if (!question) return;
    onResult(question, result);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) onClose();
  };

  const verdict =
    revealed && isMC && selectedOption
      ? selectedOption === mcData?.correctLetter
        ? 'correct'
        : 'wrong'
      : null;
  const timerColor = timer.seconds <= 10 ? 'text-destructive' : 'text-foreground';
  const timerWarn = timer.seconds <= 10;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            'fixed inset-0 z-50 flex flex-col bg-transparent p-4 outline-none sm:p-8',
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0'
          )}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
            className="relative mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-card"
          >
            <AnimatePresence>
              {verdict && (
                <motion.div
                  key={verdict}
                  aria-hidden
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.22, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.9, ease: 'easeOut' }}
                  className={`pointer-events-none absolute inset-0 z-20 ${verdict === 'correct' ? 'bg-success' : 'bg-destructive'}`}
                />
              )}
            </AnimatePresence>
            {/* ---- Top section ---- */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-foreground px-5 py-4 sm:px-8">
              {/* Left: large timer */}
              <div className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    'font-black tabular-nums tracking-tight',
                    largeTimer ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl',
                    timerColor,
                    timerWarn && 'animate-pulse'
                  )}
                >
                  {formatMMSS(timer.seconds)}
                </span>
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted/50" aria-hidden>
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-linear ${timerWarn ? 'bg-destructive' : 'bg-primary'}`}
                    style={{ width: `${timerSeconds ? Math.max(0, Math.min(100, (timer.seconds / timerSeconds) * 100)) : 0}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  الوقت المتبقي
                </span>
              </div>

              {/* Center: current team + score */}
              <div className="flex flex-col items-center text-center">
                <span className="text-lg font-bold text-foreground sm:text-2xl">
                  {currentTeam.name}
                </span>
                <span
                  className="text-base font-semibold sm:text-lg"
                  style={{ color: `hsl(${currentColor.hsl})` }}
                >
                  <span dir="ltr"><NumberFlow value={currentTeam.score} /></span> نقطة
                </span>
              </div>

              {/* Right: timer controls */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-1.5">
                  <TimerCtrl
                    label="تشغيل"
                    icon={<Play className="h-4 w-4" />}
                    onClick={timer.start}
                    disabled={timer.running || timer.seconds === 0}
                  />
                  <TimerCtrl
                    label="إيقاف"
                    icon={<Pause className="h-4 w-4" />}
                    onClick={timer.pause}
                    disabled={!timer.running}
                  />
                  <TimerCtrl
                    label="إعادة"
                    icon={<RotateCcw className="h-4 w-4" />}
                    onClick={timer.reset}
                  />
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  تحكم المؤقت
                </span>
              </div>
            </div>

            {/* ---- Center: question content ---- */}
            {isMC ? (
              <>
                {/* MC: scrollable center with clickable options */}
                <div className="flex flex-1 flex-col items-center gap-4 overflow-y-auto px-5 py-6 text-center sm:px-10">
                  {category && (
                    <div className="flex shrink-0 items-center gap-2 rounded-full border-[3px] border-foreground bg-warning px-4 py-1.5 brutal-sm">
                      <span className="text-xl">{category.glyph}</span>
                      <span className="text-sm font-bold text-foreground">
                        {category.name}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-black text-white"
                        style={{ backgroundColor: `hsl(${currentColor.hsl})` }}
                      >
                        {question?.question.points}
                      </span>
                    </div>
                  )}

                  {/* Question text */}
                  <div className="max-w-3xl">
                    <p className="text-3xl font-black leading-snug text-foreground sm:text-3xl md:text-4xl">
                      {question?.question.question}
                    </p>
                  </div>

                  {/* MC Options — clickable buttons that reveal the answer */}
                  {mcData && (
                    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                      {mcData.opts.map(([letter, text]) =>
                        text ? (
                          <button
                            key={letter}
                            type="button"
                            disabled={revealed}
                            onClick={() => handleOptionClick(letter)}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all duration-300',
                              !revealed &&
                                'border-foreground bg-card hover:border-primary/50 hover:bg-primary/5 active:scale-[0.98] cursor-pointer',
                              revealed &&
                                selectedOption === letter &&
                                letter === mcData.correctLetter &&
                                'border-success bg-success/15',
                              revealed &&
                                selectedOption === letter &&
                                letter !== mcData.correctLetter &&
                                'border-destructive bg-destructive/15',
                              revealed &&
                                letter === mcData.correctLetter &&
                                selectedOption !== letter &&
                                'border-success bg-success/10',
                              revealed &&
                                letter !== mcData.correctLetter &&
                                letter !== selectedOption &&
                                'border-foreground/40 bg-card/30 opacity-50'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black text-white transition-colors duration-300',
                                !revealed && 'bg-primary',
                                revealed &&
                                  letter === mcData.correctLetter &&
                                  'bg-success',
                                revealed &&
                                  letter === selectedOption &&
                                  letter !== mcData.correctLetter &&
                                  'bg-destructive',
                                revealed &&
                                  letter !== mcData.correctLetter &&
                                  letter !== selectedOption &&
                                  'bg-muted-foreground/40'
                              )}
                            >
                              {letter}
                            </span>
                            <span className="text-base font-bold text-foreground sm:text-lg">
                              {text}
                            </span>
                            {revealed && letter === mcData.correctLetter && (
                              <Check className="ml-auto h-5 w-5 shrink-0 text-success animate-fade-in" />
                            )}
                            {revealed &&
                              letter === selectedOption &&
                              letter !== mcData.correctLetter && (
                                <X className="ml-auto h-5 w-5 shrink-0 text-destructive animate-fade-in" />
                              )}
                          </button>
                        ) : null
                      )}
                    </div>
                  )}

                  {/* Compact one-line notification — reserved height prevents jumping */}
                  <div className="flex h-8 shrink-0 items-center justify-center">
                    {revealed && (
                      <div className="flex items-center gap-2 text-sm font-bold animate-fade-in">
                        <Check className="h-4 w-4 text-success" />
                        <span className="text-success">الإجابة الصحيحة:</span>
                        <span className="text-foreground">
                          {question?.question.answer}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Media: image / audio / video */}
                  {question?.question.image && (
                    <div className="w-full max-w-2xl shrink-0">
                      <MediaImage
                        src={questionImageUrl(question.question.image)}
                        alt="صورة السؤال"
                        className="aspect-video w-full rounded-2xl border-2 border-foreground bg-card"
                      />
                    </div>
                  )}

                  {question?.question.audio && (
                    <div className="w-full max-w-2xl shrink-0">
                      <AudioPlayer
                        src={questionAudioUrl(question.question.audio)}
                        label="صوت السؤال"
                      />
                    </div>
                  )}

                  {question?.question.video && (
                    <div className="w-full max-w-2xl shrink-0">
                      <VideoPlayer
                        src={questionVideoUrl(question.question.video)}
                        blur={question.question.categoryId === 'guess-voice'}
                      />
                    </div>
                  )}
                </div>

                {/* MC: pinned scoring panel — always visible, never pushed off-screen */}
                <div className="shrink-0 border-t border-foreground bg-card px-5 py-4 sm:px-8">
                  <div className="mx-auto grid w-full max-w-2xl grid-cols-3 gap-3">
                    <ResultButton
                      onClick={() => handleResult('current')}
                      icon={<Check className="h-5 w-5" />}
                      label="الفريق الحالي"
                      tone="success"
                      disabled={!revealed}
                    />
                    <ResultButton
                      onClick={() => handleResult('opponent')}
                      icon={<X className="h-5 w-5" />}
                      label="الفريق الآخر"
                      tone="secondary"
                      disabled={!revealed}
                    />
                    <ResultButton
                      onClick={() => handleResult('none')}
                      icon={<Minus className="h-5 w-5" />}
                      label="محد جاوب"
                      tone="muted"
                      disabled={!revealed}
                    />
                  </div>
                </div>
              </>
            ) : (
              /* ---- Text questions: original layout completely unchanged ---- */
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-5 py-8 text-center sm:px-10">
                {category && (
                  <div className="flex items-center gap-2 rounded-full border-[3px] border-foreground bg-warning px-4 py-1.5 brutal-sm">
                    <span className="text-xl">{category.glyph}</span>
                    <span className="text-sm font-bold text-foreground">
                      {category.name}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-black text-white"
                      style={{ backgroundColor: `hsl(${currentColor.hsl})` }}
                    >
                      {question?.question.points}
                    </span>
                  </div>
                )}

                {/* Question text */}
                <div className="max-w-3xl">
                  <p className="text-3xl font-black leading-snug text-foreground sm:text-3xl md:text-4xl">
                    {question?.question.question}
                  </p>
                </div>

                {/* Multiple Choice Options — render when questionType is set
                    OR when option fields are present (handles data imported
                    before questionType was added, or snake_case keys). */}
                {(() => {
                  const q = question?.question;
                  if (!q) return null;
                  const mc =
                    q.questionType === 'multiple_choice' ||
                    !!(q.optionA || q.optionB || q.optionC || q.optionD);
                  if (!mc) return null;
                  const opts: [string, string | undefined][] = [
                    ['A', q.optionA],
                    ['B', q.optionB],
                    ['C', q.optionC],
                    ['D', q.optionD],
                  ];
                  const hasAny = opts.some(([, v]) => v);
                  if (!hasAny) return null;
                  return (
                    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                      {opts.map(([letter, text]) =>
                        text ? (
                          <div
                            key={letter}
                            className="flex items-center gap-3 rounded-2xl border-2 border-foreground bg-card px-4 py-3 text-left"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-black text-white">
                              {letter}
                            </span>
                            <span className="text-base font-bold text-foreground sm:text-lg">
                              {text}
                            </span>
                          </div>
                        ) : null
                      )}
                    </div>
                  );
                })()}

                {/* Media: image / audio / video */}
                {question?.question.image && (
                  <div className="w-full max-w-2xl">
                    <MediaImage
                      src={questionImageUrl(question.question.image)}
                      alt="صورة السؤال"
                      className="aspect-video w-full rounded-2xl border-2 border-foreground bg-card"
                    />
                  </div>
                )}

                {question?.question.audio && (
                  <div className="w-full max-w-2xl">
                    <AudioPlayer
                      src={questionAudioUrl(question.question.audio)}
                      label="صوت السؤال"
                    />
                  </div>
                )}

                {question?.question.video && (
                  <div className="w-full max-w-2xl">
                    <VideoPlayer
                      src={questionVideoUrl(question.question.video)}
                      blur={question.question.categoryId === 'guess-voice'}
                    />
                  </div>
                )}

                {/* Reveal answer */}
                {!revealed ? (
                  <GameButton
                    variant="outline"
                    size="lg"
                    onClick={reveal}
                  >
                    <Eye className="h-5 w-5" />
                    إظهار الإجابة
                  </GameButton>
                ) : (
                  <div className="flex w-full max-w-3xl flex-col items-center gap-6 animate-scale-in">
                    <div className="w-full rounded-2xl border-2 border-foreground bg-success/15 brutal-sm px-6 py-5 text-center">
                      <p className="text-xs font-bold text-success">
                        الإجابة
                      </p>
                      <p className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                        {question?.question.answer}
                      </p>
                      {(() => {
                        const q = question?.question;
                        if (!q) return null;
                        const opts: [string, string | undefined][] = [
                          ['A', q.optionA],
                          ['B', q.optionB],
                          ['C', q.optionC],
                          ['D', q.optionD],
                        ];
                        const match = opts.find(
                          ([, v]) =>
                            v && v.trim().toLowerCase() === q.answer.trim().toLowerCase()
                        );
                        return match ? (
                          <p className="mt-2 text-sm font-bold text-success/80">
                            الخيار {match[0]}
                          </p>
                        ) : null;
                      })()}
                    </div>

                    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
                      <ResultButton
                        onClick={() => handleResult('current')}
                        icon={<Check className="h-6 w-6" />}
                        label="الفريق الحالي جاوب صح"
                        tone="success"
                      />
                      <ResultButton
                        onClick={() => handleResult('opponent')}
                        icon={<X className="h-6 w-6" />}
                        label="الفريق الآخر جاوب صح"
                        tone="secondary"
                      />
                      <ResultButton
                        onClick={() => handleResult('none')}
                        icon={<Minus className="h-6 w-6" />}
                        label="محد جاوب"
                        tone="muted"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer hint */}
            <div className="shrink-0 border-t border-foreground px-5 py-3 text-center sm:px-8">
              <p className="text-xs text-muted-foreground">
                إغلاق النافذة لا يُعيد المؤقت — استخدموا زر الإعادة
              </p>
            </div>
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function TimerCtrl({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        'flex h-12 w-12 items-center justify-center rounded-xl border border-foreground bg-card text-foreground transition-all hover:border-primary/50 hover:bg-primary/10 disabled:opacity-30 disabled:hover:bg-card',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      )}
    >
      {icon}
    </button>
  );
}

function ResultButton({
  onClick,
  icon,
  label,
  tone,
  disabled,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  tone: 'success' | 'secondary' | 'muted';
  disabled?: boolean;
}) {
  const tones: Record<string, string> = {
    success: 'border-success/50 bg-success/10 text-success hover:bg-success/20',
    secondary: 'border-secondary/50 bg-secondary/10 text-secondary hover:bg-secondary/20',
    muted: 'border-foreground bg-muted/30 text-muted-foreground hover:bg-muted/50',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex flex-col items-center gap-2 rounded-2xl border-2 px-4 py-5 text-center transition-all hover:-translate-y-0.5 active:scale-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        'disabled:opacity-40 disabled:pointer-events-none disabled:hover:translate-y-0 disabled:hover:scale-100',
        tones[tone]
      )}
    >
      {icon}
      <span className="text-sm font-bold sm:text-base">{label}</span>
    </button>
  );
}
