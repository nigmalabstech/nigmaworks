import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ServiceInterest } from '@nigmaworks/shared';

interface ContactPrefill {
  service: ServiceInterest | undefined;
  /** Pre-selects a service in the contact form (used by the "Enquire" buttons). */
  setService: (s: ServiceInterest) => void;
}

const Ctx = createContext<ContactPrefill>({ service: undefined, setService: () => {} });

export function ContactPrefillProvider({ children }: { children: ReactNode }) {
  const [service, setService] = useState<ServiceInterest>();
  const value = useMemo(() => ({ service, setService }), [service]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContactPrefill() {
  return useContext(Ctx);
}
