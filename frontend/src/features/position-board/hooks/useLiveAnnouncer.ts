import { useCallback, useState } from 'react';

export interface LiveAnnouncer {
  /** The current message to expose to assistive technology. */
  message: string;
  /** Announces a message in the page's polite live region. */
  announce: (message: string) => void;
}

/**
 * Drives an ARIA live region. Kept as a hook so the announcing logic is reusable and
 * testable independently of the component that renders the region.
 */
export function useLiveAnnouncer(): LiveAnnouncer {
  const [message, setMessage] = useState('');
  const announce = useCallback((next: string) => setMessage(next), []);
  return { message, announce };
}
