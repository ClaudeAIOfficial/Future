"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MessagesSquare, Send, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { useWallet } from "@/app/providers";
import type { Comment } from "@/lib/types";
import { EASE, cn } from "@/lib/utils";

function initials(name: string) {
  return name.replace(/^0x/, "").slice(0, 2).toUpperCase();
}

const AVATAR_HUES = [158, 210, 262, 20, 330, 96];

function hue(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i) * 7) % AVATAR_HUES.length;
  return AVATAR_HUES[h];
}

export function Discussion({ seed }: { seed: Comment[] }) {
  const { connected, address } = useWallet();
  const [comments, setComments] = useState<Comment[]>(seed);
  const [draft, setDraft] = useState("");
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const post = () => {
    const text = draft.trim();
    if (!text) return;
    setComments((c) => [
      {
        id: `local-${Date.now()}`,
        user: connected && address ? address : "you",
        ago: "just now",
        text,
        likes: 0,
      },
      ...c,
    ]);
    setDraft("");
  };

  const toggleLike = (id: string) => {
    setLiked((l) => ({ ...l, [id]: !l[id] }));
  };

  return (
    <div>
      <div className="flex items-center gap-2.5">
        <MessagesSquare className="h-4 w-4 text-ink-faint" strokeWidth={1.5} />
        <h2 className="font-semibold tracking-[-0.01em]">Discussion</h2>
        <span className="tnum font-mono text-xs text-ink-faint">{comments.length}</span>
      </div>

      <div className="mt-4 flex gap-3">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              post();
            }
          }}
          rows={2}
          placeholder="Share your read on this market…"
          className="field min-h-[3.5rem] flex-1 resize-none"
        />
        <button
          onClick={post}
          disabled={!draft.trim()}
          aria-label="Post comment"
          className="btn-primary h-12 w-12 shrink-0 self-end rounded-2xl"
        >
          <Send className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <AnimatePresence initial={false}>
          {comments.map((c) => {
            const isLiked = !!liked[c.id];
            return (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                className="flex gap-3.5"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold"
                  style={{
                    backgroundColor: `hsla(${hue(c.user)},60%,60%,0.14)`,
                    color: `hsl(${hue(c.user)},70%,68%)`,
                  }}
                >
                  {initials(c.user)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-ink">{c.user}</span>
                    <span className="font-mono text-[10px] text-ink-faint">{c.ago}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-dim">{c.text}</p>
                  <button
                    onClick={() => toggleLike(c.id)}
                    className={cn(
                      "mt-2 flex items-center gap-1.5 font-mono text-[11px] transition-colors",
                      isLiked ? "text-mint" : "text-ink-faint hover:text-ink-dim"
                    )}
                  >
                    <ThumbsUp className="h-3 w-3" strokeWidth={1.5} />
                    {c.likes + (isLiked ? 1 : 0)}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
