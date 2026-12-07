import type { ApiDetail } from '@/lib/types';

export interface ApiHeaderProps {
  api: ApiDetail;
  /** Admins only: everyone else sees no Edit or Delete. */
  canEdit: boolean;
}
