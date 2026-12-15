import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PostMedia = { media_url: string; media_type: string; alt_text?: string };

export function PostMediaCarousel({ media, className, onRemove }: { media: PostMedia[]; className?: string; onRemove?: (index: number) => void }) {
  const [viewport, api] = useEmblaCarousel({ loop: false, watchDrag: media.length > 1 });
  const [selected, setSelected] = useState(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const update = useCallback(() => {
    const index = api?.selectedScrollSnap() ?? 0;
    setSelected(index);
    videos.current.forEach((video, i) => { if (i !== index) video?.pause(); });
  }, [api]);
  useEffect(() => {
    if (!api) return;
    update();
    api.on("select", update).on("reInit", update);
    return () => { api.off("select", update).off("reInit", update); };
  }, [api, update]);
  if (!media.length) return null;
  return (
    <div role="region" aria-label="Post media" aria-roledescription="carousel" className="relative min-w-0 bg-muted" onClick={(event) => event.stopPropagation()} onKeyDown={(event) => {
      event.stopPropagation();
      if (event.key === "ArrowRight") { event.preventDefault(); api?.scrollNext(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); api?.scrollPrev(); }
    }}>
      <div ref={viewport} className="overflow-hidden">
        <div className="flex touch-pan-y">
          {media.map((item, index) => (
            <div key={`${item.media_url}-${index}`} role="group" aria-label={`Media ${index + 1} of ${media.length}`} aria-hidden={index !== selected} className={cn("flex aspect-square max-h-[65dvh] min-w-0 shrink-0 basis-full items-center justify-center", className)}>
              {item.media_type === "video" ? (
                <video ref={(node) => { videos.current[index] = node; }} src={item.media_url} controls playsInline preload="metadata" aria-label={item.alt_text || `Post video ${index + 1}`} tabIndex={index === selected ? 0 : -1} className="h-full w-full object-contain" />
              ) : (
                <img src={item.media_url} alt={item.alt_text || `Post image ${index + 1}`} loading="lazy" className="h-full w-full object-contain" />
              )}
            </div>
          ))}
        </div>
      </div>
      {onRemove && <Button type="button" variant="secondary" size="sm" className="absolute left-3 top-3 shadow-sm" onClick={() => onRemove(selected)}>Remove media</Button>}
      {media.length > 1 && <>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm" aria-live="polite">{selected + 1} / {media.length}</span>
        <Button type="button" variant="secondary" size="icon" aria-label="Previous media" disabled={selected === 0} className="absolute left-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full shadow-sm" onClick={() => api?.scrollPrev()}><ChevronLeft size={16} /></Button>
        <Button type="button" variant="secondary" size="icon" aria-label="Next media" disabled={selected === media.length - 1} className="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full shadow-sm" onClick={() => api?.scrollNext()}><ChevronRight size={16} /></Button>
        <div className="flex flex-wrap items-center justify-center gap-2 p-3">
          {media.map((_, index) => <button key={index} type="button" aria-label={`Go to media ${index + 1}`} aria-current={selected === index ? "true" : undefined} onClick={() => api?.scrollTo(index)} className="flex h-5 w-5 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><span className={cn("h-1.5 w-1.5 rounded-full transition-all", selected === index ? "scale-125 bg-primary" : "bg-muted-foreground/40")} /></button>)}
        </div>
      </>}
    </div>
  );
}