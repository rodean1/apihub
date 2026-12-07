import type { Endpoint } from '@/lib/types';

export interface EndpointTableProps {
  endpoints: Endpoint[];
}

export interface PathSegment {
  text: string;
  isParam: boolean;
}
