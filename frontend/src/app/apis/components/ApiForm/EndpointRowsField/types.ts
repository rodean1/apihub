import type { EndpointFormRow, FormErrors } from '../types';

export interface EndpointRowsFieldProps {
  rows: EndpointFormRow[];
  errors: FormErrors['endpoints'];
  onChange: (rows: EndpointFormRow[]) => void;
  disabled: boolean;
}
