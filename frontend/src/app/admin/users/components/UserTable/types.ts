import type { ManagedUser } from '@/lib/types';

export interface UserTableProps {
  users: ManagedUser[];
  /** The signed-in admin, who can't change their own role or delete themselves. */
  currentUserId: string;
}

export interface RoleSelectProps {
  user: ManagedUser;
  locked: boolean;
}

export interface DeleteUserDialogProps {
  user: ManagedUser | null;
  onClose: () => void;
}
