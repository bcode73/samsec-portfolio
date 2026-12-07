"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

// CopyCommand renders a shell command with a one-tap copy button. The button is
// the only reason this is a client component, so it stays small and focused.
export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard is unavailable in insecure contexts; leave the text selectable.
    }
  }

  return (
    <div className="mt-2 flex items-stretch overflow-hidden rounded-xl border border-ink-200 dark:border-ink-700 bg-ink-950 dark:bg-black">
      <pre className="flex-1 overflow-x-auto p-4 text-sm text-ink-50">
        <code>{command}</code>
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy command"}
        className="shrink-0 border-l border-ink-800 px-4 text-ink-400 transition-colors hover:bg-ink-800 hover:text-white focus-visible:outline-2 focus-visible:outline-accent-400"
      >
        {copied ? <Check className="size-4 text-accent-300" /> : <Copy className="size-4" />}
      </button>
    </div>
  );
}
