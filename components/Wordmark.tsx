import { WORDMARK } from "@/lib/wordmark";

export default function Wordmark({ className = "" }: { className?: string }) {
  return (
    <svg className={`wordmark ${className}`} viewBox={`0 0 ${WORDMARK.w} ${WORDMARK.h}`} role="img" aria-label="Primedale" fill="currentColor" fillRule="evenodd">
      {WORDMARK.letters.map((l) => (
        <g key={l.x} transform={`translate(${l.x})`}><path className="letter" d={l.d} /></g>
      ))}
    </svg>
  );
}
