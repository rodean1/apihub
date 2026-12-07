'use client';

import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { InternalBadgeRoot } from './styled';

export default function InternalBadge() {
  return <InternalBadgeRoot label="Internal" size="small" icon={<LockOutlinedIcon aria-hidden />} />;
}
