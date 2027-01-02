'use client';

import { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Music2,
  Timer,
  ShieldQuestion,
  Repeat,
  ListChecks,
  Maximize2,
  Minimize2,
  PauseCircle,
  BellRing,
  Tv,
  TrendingDown,
  Eye,
  RotateCcw,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  clearAllSeenQuestions,
  getSeenQuestionCount,
} from '@/lib/seen-questions';
import { PageShell } from '@/components/layout/page-shell';
import { SectionHeader } from '@/components/layout/section-header';
import { BackButton } from '@/components/layout/back-button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useGame } from '@/components/providers/game-provider';
import { TIMER_PRESETS } from '@/lib/game';
import { cn } from '@/lib/utils';
import type { TimerPresetSeconds } from '@/lib/types';

interface SettingRowProps {
  icon: React.ElementType;
  title: string;
  description: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
  disabled?: boolean;
}

function ToggleRow({
  icon: Icon,
  title,
  description,
  checked,
  onToggle,
  disabled,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 rounded-3xl bg-card p-5 brutal',
        disabled && 'opacity-60'
      )}
    >
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onToggle}
        disabled={disabled}
        aria-label={title}
      />
    </div>
  );
}

export default function SettingsPage() {
  const { state, updateSettings } = useGame();
  const { settings } = state;
  const [seenCount, setSeenCount] = useState(0);

  useEffect(() => {
    setSeenCount(getSeenQuestionCount());
  }, []);

  return (
    <PageShell>
      <div className="mb-8 flex items-center justify-between">
        <BackButton href="/" />
      </div>

      <SectionHeader
        title="الإعدادات"
        subtitle="تحكموا في تجربة اللعب — تُحفظ الإعدادات تلقائياً على الجهاز"
      />

      <div className="mx-auto mt-10 flex w-full max-w-2xl flex-col gap-6">
        {/* ---- Question time presets ---- */}
        <section className="rounded-3xl bg-card p-6 brutal">
          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Timer className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                وقت السؤال
              </h3>
              <p className="text-sm text-muted-foreground">
                المدة الافتراضية للمؤقت في كل سؤال جديد
              </p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {TIMER_PRESETS.map((sec) => {
              const active = settings.perQuestionSeconds === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() =>
                    updateSettings({ perQuestionSeconds: sec as TimerPresetSeconds })
                  }
                  aria-pressed={active}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-2xl px-3 py-4 font-black transition-all',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active ? 'bg-primary text-white brutal-sm' : 'bg-card text-foreground brutal-sm hover:-translate-y-0.5'
                  )}
                >
                  <span className="text-2xl tabular-nums">{sec}</span>
                  <span className="text-xs font-semibold">ثانية</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ---- Gameplay toggles ---- */}
        <section className="flex flex-col gap-4">
          <h4 className="px-1 text-sm font-bold text-muted-foreground">
            خيارات اللعب
          </h4>
          <ToggleRow
            icon={ShieldQuestion}
            title="تأكيد إنهاء المباراة"
            description="إظهار نافذة تأكيد قبل الخروج من المباراة"
            checked={settings.confirmEndMatch}
            onToggle={(v) => updateSettings({ confirmEndMatch: v })}
          />
          <ToggleRow
            icon={Repeat}
            title="تبديل الدور تلقائياً"
            description="تبديل الفريق تلقائياً بعد كل سؤال"
            checked={settings.autoSwitchTurn}
            onToggle={(v) => updateSettings({ autoSwitchTurn: v })}
          />
          <ToggleRow
            icon={PauseCircle}
            title="إيقاف المؤقت عند إظهار الإجابة"
            description="يوقف العد تلقائياً أول ما تنكشف الإجابة"
            checked={settings.autoPauseOnReveal}
            onToggle={(v) => updateSettings({ autoPauseOnReveal: v })}
          />
          <ToggleRow
            icon={BellRing}
            title="تنبيه صوتي عند انتهاء الوقت"
            description="صوت تنبيه إذا خلص مؤقت السؤال"
            checked={settings.timeUpSound}
            onToggle={(v) => updateSettings({ timeUpSound: v })}
          />
          <ToggleRow
            icon={Tv}
            title="وضع التلفزيون"
            description="خطوط وأزرار أكبر تنقرأ من بعيد"
            checked={settings.tvMode}
            onToggle={(v) => updateSettings({ tvMode: v })}
          />
          <ToggleRow
            icon={TrendingDown}
            title="نقاط سالبة عند الخطأ"
            description="ينخصم من الفريق صاحب الدور قيمة السؤال إذا ما جاوب صح"
            checked={settings.negativePoints}
            onToggle={(v) => updateSettings({ negativePoints: v })}
          />
          <ToggleRow
            icon={ListChecks}
            title="عدّاد الأسئلة المكتملة"
            description="إظهار عدّاد الأسئلة المنجزة في رأس اللوحة"
            checked={settings.showCompletedCounter}
            onToggle={(v) => updateSettings({ showCompletedCounter: v })}
          />
        </section>

        {/* ---- Timer display toggles ---- */}
        <section className="flex flex-col gap-4">
          <h4 className="px-1 text-sm font-bold text-muted-foreground">
            شكل المؤقت
          </h4>
          <ToggleRow
            icon={Maximize2}
            title="مؤقت كبير"
            description="إظهار المؤقت بحجم كبير داخل نافذة السؤال"
            checked={settings.largeTimer}
            onToggle={(v) => updateSettings({ largeTimer: v })}
          />
          <ToggleRow
            icon={Minimize2}
            title="مؤقت مختصر"
            description="إظهار المؤقت بشكل مختصر وأصغر"
            checked={!settings.largeTimer}
            onToggle={(v) => updateSettings({ largeTimer: !v })}
          />
        </section>

        {/* ---- Audio ---- */}
        <section className="flex flex-col gap-4">
          <h4 className="px-1 text-sm font-bold text-muted-foreground">
            الصوت
          </h4>
          <ToggleRow
            icon={settings.soundEnabled ? Volume2 : VolumeX}
            title="المؤثرات الصوتية"
            description="أصوات الأزرار والإجابات الصحيحة (ميزة قادمة)"
            checked={settings.soundEnabled}
            onToggle={(v) => updateSettings({ soundEnabled: v })}
          />
          <ToggleRow
            icon={settings.musicEnabled ? Music : Music2}
            title="الموسيقى الخلفية"
            description="موسيقى خفيفة أثناء المباراة (ميزة قادمة)"
            checked={settings.musicEnabled}
            onToggle={(v) => updateSettings({ musicEnabled: v })}
          />
        </section>

        {/* ---- Seen questions (anti-repeat) ---- */}
        <section className="flex flex-col gap-4">
          <h4 className="px-1 text-sm font-bold text-muted-foreground">
            الأسئلة المشاهدة
          </h4>
          <div className="flex items-center justify-between gap-4 rounded-3xl bg-card p-5 brutal">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Eye className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  منع تكرار الأسئلة
                </h3>
                <p className="text-sm text-muted-foreground">
                  لعبتوا {seenCount} سؤال على هذا الجهاز — اللعبة تفضّل
                  الأسئلة اللي ما شفتوها قبل
                </p>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  disabled={seenCount === 0}
                  className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-foreground bg-card px-4 py-2.5 text-sm font-bold text-muted-foreground transition-all hover:border-destructive/50 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  تصفير الأسئلة المشاهدة
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>تصفير الأسئلة المشاهدة؟</AlertDialogTitle>
                  <AlertDialogDescription>
                    بترجع كل الأسئلة قابلة للظهور من جديد على هذا الجهاز،
                    كأنكم ما لعبتوا ولا سؤال. ما يتأثر بنك الأسئلة نفسه.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>إلغاء</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      clearAllSeenQuestions();
                      setSeenCount(0);
                    }}
                  >
                    تصفير
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>

        <p className="mt-2 text-center text-xs text-muted-foreground/70">
          تُحفظ الإعدادات على هذا الجهاز وتبقى محفوظة عند إعادة فتح الموقع
        </p>
      </div>
    </PageShell>
  );
}
