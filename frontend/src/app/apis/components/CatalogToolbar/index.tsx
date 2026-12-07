'use client';

import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import SearchIcon from '@mui/icons-material/Search';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { SortField } from '@/lib/types';
import { buildCatalogQuery, formatVersion, SORT_OPTIONS } from '../../helpers';
import type { CatalogParams } from '../../types';
import { CatalogToolbarRoot, SortControls } from './styled';
import type { CatalogToolbarProps } from './types';

const SEARCH_DEBOUNCE_MS = 300;
/** The version filter's value for "every version"; a select needs a value that isn't null. */
const ALL_VERSIONS = 'all';

export default function CatalogToolbar({ initialParams, versions }: CatalogToolbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [searchText, setSearchText] = useState(initialParams.search);
  const [syncedSearch, setSyncedSearch] = useState(initialParams.search);
  const debouncedSearch = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);
  const lastDebouncedSearch = useRef(debouncedSearch);

  // When the URL changes from outside (back button), show its search term.
  if (initialParams.search !== syncedSearch) {
    setSyncedSearch(initialParams.search);
    if (initialParams.search !== searchText.trim()) setSearchText(initialParams.search);
  }

  useEffect(() => {
    // Navigate only when the user's typing settles, never because the URL (initialParams) changed.
    if (debouncedSearch === lastDebouncedSearch.current) return;
    lastDebouncedSearch.current = debouncedSearch;
    const trimmedSearch = debouncedSearch.trim();
    if (trimmedSearch === initialParams.search) return;
    router.replace(pathname + buildCatalogQuery({ ...initialParams, search: trimmedSearch, page: 1 }), {
      scroll: false,
    });
  }, [debouncedSearch, initialParams, pathname, router]);

  // A new search or sort starts again from page 1: the page the user was on may no longer exist.
  const navigate = (changes: Partial<CatalogParams>) => {
    const params = { ...initialParams, search: searchText.trim(), ...changes, page: 1 };
    router.replace(pathname + buildCatalogQuery(params), { scroll: false });
  };

  // A version typed into the URL that no API uses still shows as selected, rather than as blank.
  const versionOptions = [...new Set([...versions, ...(initialParams.version ? [initialParams.version] : [])])].sort(
    (first, second) => first - second,
  );

  const nextOrder = initialParams.order === 'asc' ? 'desc' : 'asc';
  const orderLabel = nextOrder === 'desc' ? 'Sort descending' : 'Sort ascending';

  return (
    <CatalogToolbarRoot>
      <TextField
        type="search"
        label="Search APIs"
        placeholder="Name, id, category or description"
        size="small"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
        slotProps={{
          htmlInput: { maxLength: 100 },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" aria-hidden />
              </InputAdornment>
            ),
          },
        }}
        sx={{ flex: '1 1 320px', maxWidth: { sm: 480 } }}
      />
      <TextField
        select
        label="Version"
        size="small"
        value={initialParams.version ?? ALL_VERSIONS}
        onChange={(event) =>
          navigate({ version: event.target.value === ALL_VERSIONS ? null : Number(event.target.value) })
        }
        sx={{ minWidth: 150 }}
      >
        <MenuItem value={ALL_VERSIONS}>All versions</MenuItem>
        {versionOptions.map((version) => (
          <MenuItem key={version} value={version}>
            {formatVersion(version)}
          </MenuItem>
        ))}
      </TextField>
      <SortControls>
        <TextField
          select
          label="Sort by"
          size="small"
          value={initialParams.sortBy}
          onChange={(event) => navigate({ sortBy: event.target.value as SortField })}
          sx={{ minWidth: 180, flex: 1 }}
        >
          {SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
        <Tooltip title={orderLabel}>
          <IconButton aria-label={orderLabel} onClick={() => navigate({ order: nextOrder })}>
            {initialParams.order === 'asc' ? <ArrowUpwardIcon /> : <ArrowDownwardIcon />}
          </IconButton>
        </Tooltip>
      </SortControls>
    </CatalogToolbarRoot>
  );
}
