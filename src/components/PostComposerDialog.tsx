import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ImagePlus, Loader2, Send, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase as supabaseRaw } from "@/integrations/supabase/client";
const supabase: any = supabaseRaw;
import { PostMediaCarousel, type PostMedia } from "@/components/PostMediaCarousel";
import { appendPostFiles } from "@/lib/post-files";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export function PostComposerDialog({ open, onOpenChange, onCreated }: { open: boolean; onOpenChange: (open: boolean) => void; onCreated?: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [caption, setCaption] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewMedia, setPreviewMedia] = useState<PostMedia[]>([]);
  useEffect(() => {
    const media = files.map((file) => ({ media_url: URL.createObjectURL(file), media_type: file.type.startsWith("video/") ? "video" : "image", alt_text: file.name }));
    setPreviewMedia(media);
    return () => media.forEach((item) => URL.revokeObjectURL(item.media_url));
  }, [files]);

  const reset = () => {
    setCaption("");
    setTagInput("");
    setTags([]);
    setFiles([]);
  };

  const addTag = () => {
    const value = tagInput.trim().replace(/^#/, "");
    if (!value) return;
    if (!tags.includes(value)) setTags((prev) => [...prev, value]);
    setTagInput("");
  };

  const submit = async () => {
    if (!user) return;
    const content = caption.trim();
    if (!content && files.length === 0) {
      toast.error("Add a caption, photo or video");
      return;
    }
    setIsSubmitting(true);
    try {
      const postTags = [...tags.map((tag) => tag.replace(/^#/, "")).map((tag) => `#${tag}`)];
      const { data: post, error } = await supabase
        .from("posts")
        .insert({
          user_id: user.id,
          caption: content,
          tags: postTags.length ? postTags : null,
          visibility: "public",
          is_draft: false,
          post_type: files.length ? "visual" : "text",
        })
        .select()
        .single();
      if (error) throw error;

      if (files.length) {
        let order = 0;
        for (const file of files) {
          const ext = file.name.split(".").pop() || "bin";
          const path = `${user.id}/posts/${Date.now()}-${order}.${ext}`;
          const { error: uploadErr } = await supabase.storage.from("project-files").upload(path, file, { upsert: true });
          if (uploadErr) throw uploadErr;
          const { data: urlData } = supabase.storage.from("project-files").getPublicUrl(path);
          const isImage = file.type.startsWith("image/");
          const { error: mediaError } = await supabase.from("post_media").insert({
            post_id: post.id,
            media_url: urlData.publicUrl,
            media_type: isImage ? "image" : "video",
            display_order: order,
            alt_text: file.name,
          });
          if (mediaError) throw mediaError;
          order += 1;
        }
      }

      toast.success("Post published");
      reset();
      onOpenChange(false);
      onCreated?.();
      navigate("/feed", { replace: true });
    } catch (error: any) {
      toast.error(error?.message || "Failed to create post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto p-0 sm:max-w-4xl" onInteractOutside={(event) => isSubmitting && event.preventDefault()}>
        <DialogHeader className="border-b border-border px-5 py-4 text-left">
          <DialogTitle>Create a post</DialogTitle>
          <DialogDescription>Photos, videos and updates in one post.</DialogDescription>
        </DialogHeader>
        <div className="grid min-w-0 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-3 bg-muted/40 p-4">
            <input ref={fileInputRef} type="file" aria-label="Post photos and videos" accept="image/*,video/*" multiple className="hidden" disabled={isSubmitting}
              onChange={(event) => { setFiles((previous) => appendPostFiles(previous, Array.from(event.target.files ?? []))); event.target.value = ""; }} />
            {files.length ? <div className="overflow-hidden rounded-xl border border-border">
              <PostMediaCarousel media={previewMedia} onRemove={isSubmitting ? undefined : (index) => setFiles((previous) => previous.filter((_, i) => i !== index))} />
            </div> : <button type="button" onClick={() => fileInputRef.current?.click()} className="flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-background text-muted-foreground focus-visible:outline focus-visible:outline-primary">
              <ImagePlus size={36} /><span className="font-medium text-foreground">Choose photos and videos</span><span className="text-sm">Select multiple files together</span>
            </button>}
            <Button variant="outline" className="w-full" type="button" disabled={isSubmitting} onClick={() => fileInputRef.current?.click()}>
              <ImagePlus size={16} className="mr-2" />{files.length ? "Add more media" : "Add photos / videos"}
            </Button>
          </div>
          <div className="min-w-0 space-y-5 p-5">
            <div className="space-y-2">
              <label htmlFor="post-caption" className="text-sm font-medium">Caption</label>
              <Textarea id="post-caption" value={caption} disabled={isSubmitting} onChange={(event) => setCaption(event.target.value)} placeholder="Write an update…" className="min-h-[160px] resize-y" />
            </div>
            <div className="space-y-2">
              <label htmlFor="post-tags" className="text-sm font-medium">Hashtags</label>
              <div className="flex gap-2">
                <Input id="post-tags" value={tagInput} disabled={isSubmitting} onChange={(event) => setTagInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addTag(); } }} placeholder="Add a hashtag" className="min-w-0" />
                <Button variant="outline" size="sm" onClick={addTag} disabled={isSubmitting} type="button">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2">{tags.map((tag) => <span key={tag} className="inline-flex max-w-full items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"><span className="break-all">#{tag}</span><button type="button" disabled={isSubmitting} onClick={() => setTags((previous) => previous.filter((item) => item !== tag))} aria-label={`Remove #${tag}`}><X size={12} /></button></span>)}</div>
            </div>
          </div>
        </div>
        <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-border bg-background px-5 py-4">
          <span className="text-xs text-muted-foreground">{files.length ? `${files.length} media · One post` : "Text post"}</span>
          <div className="flex gap-2">
            <Button variant="ghost" disabled={isSubmitting} onClick={() => onOpenChange(false)} type="button">Cancel</Button>
            <Button onClick={submit} disabled={isSubmitting || (!caption.trim() && !files.length)}>
              {isSubmitting ? <Loader2 size={15} className="mr-2 animate-spin" /> : <Send size={15} className="mr-2" />}{isSubmitting ? "Posting..." : "Post"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PostComposerDialog;
