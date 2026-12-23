export interface FaqItem {
  question: string;
  // Visible answer (may contain inline markup).
  answer: React.ReactNode;
  // Plain-text answer used for FAQPage JSON-LD. Falls back to `answer` when it
  // is already a string.
  schemaAnswer?: string;
}

// Renders a list of question/answer pairs. Answers are always visible (not
// collapsed) so the content is crawlable and eligible for FAQ rich results.
export function CompareFaq({ items }: { items: FaqItem[] }) {
  return (
    <dl className="divide-y divide-ink-100 dark:divide-ink-800">
      {items.map((item) => (
        <div key={item.question} className="py-7 first:pt-0 last:pb-0">
          <dt className="font-display text-lg font-medium text-ink-950 dark:text-white text-balance">
            {item.question}
          </dt>
          <dd className="mt-3 text-base leading-relaxed text-ink-500 dark:text-ink-300">
            {item.answer}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Extract the plain-text answers for faqSchema(). Prefers schemaAnswer, then a
// string answer; skips items whose answer is non-string with no schemaAnswer.
export function faqSchemaItems(items: FaqItem[]): { question: string; answer: string }[] {
  return items.flatMap((item) => {
    const answer = item.schemaAnswer ?? (typeof item.answer === "string" ? item.answer : null);
    return answer ? [{ question: item.question, answer }] : [];
  });
}
