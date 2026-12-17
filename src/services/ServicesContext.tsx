// Tiêm phụ thuộc bằng React context: màn hình lấy cổng qua useServices(), không import src/infra.
import { createContext, useContext, type ReactNode } from 'react';
import type { Services } from './ports.ts';

const ServicesContext = createContext<Services | null>(null);

export function ServicesProvider({ services, children }: { services: Services; children: ReactNode }) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('Thiếu ServicesProvider');
  return services;
}
