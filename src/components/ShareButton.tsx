"use client";

import { useState } from "react";
import { Check, Share } from "lucide-react";
import { siteConfig } from "@/config/site";

/** Copies the post permalink to the clipboard. */
export default function ShareButton({ postId }: { postId: string }) {
  const [copied, setCopied] = useState(false);

  const share = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const url = `${siteConfig.siteUrl}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy link:", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={share}
      aria-label="Copy link to post"
      className="rounded-button p-1 text-text-secondary transition-colors duration-150 hover:text-accent"
    >
      {copied ? <Check size={17} className="text-accent" /> : <Share size={17} />}
    </button>
  );
}
