import React from "react";

interface QServiceLogoProps {
  showWordmark?: boolean;
  className?: string;
}

/** Brand mark matching the QService curved double-ribbon arch and wordmark. */
export function QServiceLogo({
  showWordmark = true,
  className,
}: QServiceLogoProps) {
  return (
    <span className={className ? `qs-logo ${className}` : "qs-logo"}>
      <svg
        width="28"
        height="22"
        viewBox="0 0 28 22"
        fill="none"
        aria-hidden="true"
        className="qs-logo-mark"
      >
        <path
          d="M2.5 16.8C4.4 9.1 9.8 4 15.6 4c5.1 0 8.5 3.6 9.9 8.7.4 1.4-.5 2.8-1.9 3.1-1.3.3-2.6-.5-3-1.8-.9-3-2.8-4.9-5.1-4.9-3.1 0-6.1 3.3-7.6 8.3-.4 1.3-1.8 2.1-3.1 1.7-1.4-.4-2.1-1.1-2.3-2.3Z"
          fill="var(--qs-primary, #6858f8)"
        />
        <path
          d="M8.6 18.6c2.2-4.6 5.2-7.1 8.5-7.1 2.7 0 4.6 1.5 5.8 4.4.4 1-.1 2.1-1.1 2.5-.9.3-2-.1-2.4-1-.7-1.6-1.5-2.2-2.4-2.2-1.7 0-3.6 1.6-5.2 4.6-.5 1-1.7 1.3-2.6.8-.9-.4-1.1-1.1-.6-2Z"
          fill="var(--qs-accent, #9b8ff9)"
        />
      </svg>
      {showWordmark && <span className="qs-logo-text">QService</span>}
    </span>
  );
}
