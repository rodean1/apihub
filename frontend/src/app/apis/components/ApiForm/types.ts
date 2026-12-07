import type { ApiDetail, HttpMethod } from '@/lib/types';

/** One editable endpoint row. `key` keeps React rows stable; it never reaches the backend. */
export interface EndpointFormRow {
  key: string;
  method: HttpMethod;
  path: string;
  summary: string;
}

export interface FormValues {
  name: string;
  category: string;
  description: string;
  internal: boolean;
  version: number;
  endpoints: EndpointFormRow[];
}

export type FieldName = 'name' | 'category' | 'description' | 'version';

/** Every top-level form value except the endpoint rows, which EndpointRowsField manages. */
export type EditableField = Exclude<keyof FormValues, 'endpoints'>;

export type EndpointFieldName = 'method' | 'path' | 'summary';

export type EndpointRowErrors = Partial<Record<EndpointFieldName, string>>;

export interface FormErrors {
  fields: Partial<Record<FieldName, string>>;
  endpoints: Record<number, EndpointRowErrors>;
  form?: string;
}

interface CreateFormProps {
  mode: 'create';
  categories: string[];
  /** Versions in use, offered with "New version" after them. */
  versions: number[];
}

interface EditFormProps {
  mode: 'edit';
  initialApi: ApiDetail;
  categories: string[];
  versions: number[];
}

export interface VersionOption {
  value: number;
  label: string;
}

export type ApiFormProps = CreateFormProps | EditFormProps;
