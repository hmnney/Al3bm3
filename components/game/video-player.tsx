'use client';

import { useEffect, useRef, useState } from 'react';
import { VideoOff, Play, RotateCcw, Headphones } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoPlayerProps {
  /** Video URL — absolute (https://), root-relative (/video/foo.mp4),
   *  or a YouTube clip encoded as `youtube:<id>:<startSec>:<endSec>`. */
  src: string;
  className?: string;
  /** Guess-the-voice: hide the picture entirely, audio-focused UI. */
  blur?: boolean;
}

function parseYouTube(src: string): { id: string; start: number; end: number } | null {
  const m = src.match(/^youtube:([\w-]{6,}):(\d+):(\d+)$/);
  if (!m) return null;
  return { id: m[1], start: Number(m[2]), end: Number(m[3]) };
}

type Status = 'idle' | 'loading' | 'playing' | 'ended' | 'error';

/**
 * Question clip player — deliberately NO seek/pause/fullscreen controls.
 * The only controls are Play, then Replay once the clip finishes.
 *
 * - YouTube: controls=0, disablekb=1, fs=0, plus a click-blocking overlay
 *   over the iframe so taps/keys can't reach the embed. Replay remounts
 *   the iframe (key bump), which restarts the clip from `start`.
 * - Native <video>: no `controls`, pointer-events disabled, blocked by the
 *   same overlay; Replay remounts the element.
 * - blur (guess-voice): picture fully hidden behind an opaque audio UI
 *   («استمع وخمن») with big play/replay buttons.
 * - Non-blur (e.g. guess-celebration): normal picture, still no seek.
 */
export function VideoPlayer({ src, className, blur }: VideoPlayerProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [playCount, setPlayCount] = useState(0);
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const yt = parseYouTube(src);

  // Reset whenever the question (src) changes.
  useEffect(() => {
    setStatus('idle');
    setPlayCount(0);
  }, [src]);

  useEffect(() => () => {
    if (endTimer.current) clearTimeout(endTimer.current);
  }, []);

  const start = () => {
    setPlayCount((c) => c + 1);
    setStatus('loading');
    // YouTube embeds give us no "ended" event without the JS API, so show
    // Replay after the clip's known duration (end - start). Native video
    // uses onEnded instead.
    if (yt) {
      if (endTimer.current) clearTimeout(endTimer.current);
      const ms = Math.max(1, yt.end - yt.start) * 1000 + 1000;
      endTimer.current = setTimeout(() => setStatus('ended'), ms);
    }
  };

  if (status === 'error') {
    return (
      <div
        className={cn(
          'flex aspect-video w-full items-center justify-center rounded-2xl border-2 border-destructive/40 bg-destructive/5 text-destructive',
          className
        )}
      >
        <div className="flex flex-col items-center gap-2">
          <VideoOff className="h-10 w-10" />
          <span className="text-sm font-semibold">الفيديو غير متوفر</span>
        </div>
      </div>
    );
  }

  const bigButton = (label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={start}
      aria-label={label}
      className="group relative z-20 flex flex-col items-center gap-3 focus-visible:outline-none"
    >
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-gradient text-white shadow-lg transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-ring">
        {icon}
      </span>
      <span className="text-base font-black text-foreground">{label}</span>
    </button>
  );

  // Poster state: Play only.
  if (status === 'idle') {
    return (
      <div
        className={cn(
          'relative flex aspect-video w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-border/60 bg-gradient-to-br from-background/60 to-muted/40 backdrop-blur',
          className
        )}
      >
        {blur && (
          <>
            <Headphones className="h-10 w-10 text-primary" aria-hidden />
            <span className="text-xl font-black text-foreground">استمع وخمن</span>
          </>
        )}
        {bigButton(
          blur ? 'تشغيل الصوت' : 'تشغيل الفيديو',
          <Play className="h-9 w-9 translate-x-0.5" />
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-border/60 bg-black',
        className
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      {yt ? (
        <iframe
          key={playCount}
          src={`https://www.youtube-nocookie.com/embed/${yt.id}?autoplay=1&start=${yt.start}&end=${yt.end}&controls=0&disablekb=1&fs=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`}
          title="مقطع السؤال"
          allow="autoplay; encrypted-media"
          tabIndex={-1}
          onLoad={() => setStatus((s) => (s === 'loading' ? 'playing' : s))}
          className={cn(
            'pointer-events-none h-full w-full',
            blur && 'scale-110 blur-2xl'
          )}
        />
      ) : (
        <video
          key={playCount}
          src={src}
          autoPlay
          playsInline
          preload="auto"
          tabIndex={-1}
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          onLoadedMetadata={() => setStatus((s) => (s === 'loading' ? 'playing' : s))}
          onCanPlay={() => setStatus((s) => (s === 'loading' ? 'playing' : s))}
          onEnded={() => setStatus('ended')}
          onError={(e) => {
            console.error('[VideoPlayer] error loading:', src, e);
            setStatus('error');
          }}
          className={cn(
            'pointer-events-none h-full w-full',
            blur && 'scale-110 blur-2xl'
          )}
        />
      )}

      {/* Click-blocker: nothing reaches the iframe/video — no seek, no
          pause, no fullscreen, no YouTube chrome. In blur mode it is
          opaque so the picture is fully hidden (audio only). */}
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 z-10',
          blur &&
            'flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-background via-muted/80 to-background backdrop-blur-2xl'
        )}
      >
        {blur && status !== 'ended' && (
          <>
            <Headphones className="h-12 w-12 text-primary" />
            <span className="text-2xl font-black text-foreground">استمع وخمن</span>
            {status === 'playing' && (
              <span className="flex items-end gap-1" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="w-1.5 animate-pulse rounded-full bg-primary"
                    style={{ height: `${14 + (i % 3) * 8}px`, animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </span>
            )}
          </>
        )}
      </div>

      {status === 'loading' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40">
          <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/40 border-t-white" />
        </div>
      )}

      {/* Ended: Replay only (remounts the iframe/video via key bump). */}
      {status === 'ended' && (
        <div
          className={cn(
            'absolute inset-0 z-20 flex flex-col items-center justify-center gap-3',
            blur ? 'bg-transparent' : 'bg-black/50'
          )}
        >
          {blur && (
            <>
              <Headphones className="h-10 w-10 text-primary" aria-hidden />
              <span className="text-xl font-black text-foreground">استمع وخمن</span>
            </>
          )}
          {bigButton('إعادة التشغيل', <RotateCcw className="h-9 w-9" />)}
        </div>
      )}
    </div>
  );
}
