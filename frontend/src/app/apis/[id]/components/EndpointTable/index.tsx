'use client';

import LinkOffIcon from '@mui/icons-material/LinkOff';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import EmptyState from '@/components/EmptyState';
import { T } from '@/lib/theme';
import MethodBadge from '../../../components/MethodBadge';
import { splitPathParams } from './helpers';
import { TableHeadCell, TableSurface } from '@/components/styled';
import { EndpointPath, PathParam } from './styled';
import type { EndpointTableProps } from './types';

export default function EndpointTable({ endpoints }: EndpointTableProps) {
  if (endpoints.length === 0) {
    return <EmptyState icon={<LinkOffIcon />} title="No endpoints yet" hint="Edit this API to add its endpoints." />;
  }

  return (
    <TableSurface>
      <Table size="small" aria-label="Endpoints">
        <TableHead>
          <TableRow>
            <TableHeadCell sx={{ width: 96 }}>Method</TableHeadCell>
            <TableHeadCell>Path</TableHeadCell>
            <TableHeadCell>Summary</TableHeadCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {endpoints.map((endpoint) => (
            <TableRow key={`${endpoint.method} ${endpoint.path}`} hover>
              <TableCell>
                <MethodBadge method={endpoint.method} />
              </TableCell>
              <TableCell>
                <EndpointPath>
                  {splitPathParams(endpoint.path).map((segment, index) =>
                    segment.isParam ? <PathParam key={index}>{segment.text}</PathParam> : segment.text,
                  )}
                </EndpointPath>
              </TableCell>
              <TableCell sx={{ color: T.ink2 }}>{endpoint.summary}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableSurface>
  );
}
