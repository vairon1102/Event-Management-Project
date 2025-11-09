import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { tagsApi } from '../services/api';
import type { Tag, EventSearchFilters } from '../types';
import './SearchFilter.css';

interface SearchFilterProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset: () => void;
}

export default function SearchFilter({ onSearch, onReset }: SearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dateError, setDateError] = useState('');
  const prevHasActive = useRef(false);
  const searchCallbackRef = useRef(onSearch);
  const resetCallbackRef = useRef(onReset);

  useEffect(() => {
    searchCallbackRef.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    resetCallbackRef.current = onReset;
  }, [onReset]);

  const filters = useMemo<EventSearchFilters>(() => {
    const nextFilters: EventSearchFilters = {};
    if (searchQuery.trim()) nextFilters.q = searchQuery.trim();
    if (location.trim()) nextFilters.location = location.trim();
    if (dateFrom) nextFilters.dateFrom = dateFrom;
    if (dateTo) nextFilters.dateTo = dateTo;
    if (selectedTags.length > 0) nextFilters.tagIds = selectedTags;
    return nextFilters;
  }, [searchQuery, location, dateFrom, dateTo, selectedTags]);

  const hasActiveFilters = useMemo(() => Object.keys(filters).length > 0, [filters]);

  useEffect(() => {
    let isMounted = true;
    let styleSheet: HTMLStyleElement | null = null;
    const canUseDOM = typeof document !== 'undefined';

    const fetchTags = async () => {
      try {
        const data = await tagsApi.getAll();
        if (!isMounted) return;
        setTags(data);

        if (canUseDOM) {
          // Dynamically generate tag color styles
          styleSheet = document.createElement('style');
          const rules = data.map(tag => `
            .tag-color-${tag.id} {
              color: ${tag.color};
              border-color: ${tag.color};
            }
            .tag-color-${tag.id}.active {
              background-color: ${tag.color};
              color: white;
            }
            .tag-color-${tag.id}::before {
              background-color: ${tag.color};
            }
          `).join('\n');

          styleSheet.textContent = rules;
          document.head.appendChild(styleSheet);
        }
      } catch (err) {
        console.error('Failed to load tags:', err);
      } finally {
        if (isMounted) setTagsLoading(false);
      }
    };

    fetchTags();

    return () => {
      isMounted = false;
      if (canUseDOM && styleSheet && document.head.contains(styleSheet)) {
        document.head.removeChild(styleSheet);
      }
    };
  }, []);

  const validateDates = useCallback(() => {
    if (!dateFrom && !dateTo) {
      setDateError('');
      return true;
    }

    const fromDate = dateFrom ? new Date(dateFrom) : null;
    const toDate = dateTo ? new Date(dateTo) : null;

    if (fromDate && toDate && fromDate > toDate) {
      setDateError('End date must be after start date');
      return false;
    }

    setDateError('');
    return true;
  }, [dateFrom, dateTo]);

  const debouncedFilters = useDebouncedValue(filters, 350);

  // Automatically search when filters change
  useEffect(() => {
    if (!hasActiveFilters) return;
    if (!validateDates()) return;

    searchCallbackRef.current(debouncedFilters);
  }, [debouncedFilters, hasActiveFilters, validateDates]);

  useEffect(() => {
    if (prevHasActive.current && !hasActiveFilters) {
      resetCallbackRef.current();
    }
    prevHasActive.current = hasActiveFilters;
  }, [hasActiveFilters]);

  const handleSearch = () => {
    if (!validateDates()) return;
    searchCallbackRef.current(filters);
  };

  const handleReset = () => {
    setSearchQuery('');
    setLocation('');
    setDateFrom('');
    setDateTo('');
    setSelectedTags([]);
    setDateError('');
    resetCallbackRef.current();
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  return (
    <div className="search-filter">
      <div className="search-filter-main">
        <div className="search-input-group">
          <input
            type="text"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="search-input"
            aria-label="Search events"
          />
          <button onClick={handleSearch} className="btn btn-search">
            🔍 Search
          </button>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="btn btn-filter-toggle"
        >
          {isExpanded ? '▲ Less Filters' : '▼ More Filters'}
        </button>
      </div>

      {isExpanded && (
        <div className="filter-panel">
          <div className="filter-row">
            <div className="filter-group">
              <label>Location</label>
              <input
                type="text"
                placeholder="Filter by location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="dateFrom">Date From</label>
              <input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  validateDates();
                }}
                className={`filter-input ${dateError && dateFrom ? 'has-error' : ''}`}
                aria-label="Start date"
                title="Select start date"
                aria-invalid={Boolean(dateError && dateFrom)}
                max={dateTo || undefined}
              />
            </div>

            <div className="filter-group">
              <label htmlFor="dateTo">Date To</label>
              <input
                id="dateTo"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  validateDates();
                }}
                className={`filter-input ${dateError && dateTo ? 'has-error' : ''}`}
                aria-label="End date"
                title="Select end date"
                aria-invalid={Boolean(dateError && dateTo)}
                min={dateFrom || undefined}
              />
            </div>

            {dateError && (
              <div className="date-error" role="alert">
                {dateError}
              </div>
            )}
          </div>

          {!tagsLoading && tags.length > 0 && (
            <div className="filter-group filter-tags" role="group" aria-label="Filter by tags">
              <label id="tags-label">Tags</label>
              <div className="tags-filter-list" role="group" aria-labelledby="tags-label">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`tag-filter-btn tag-color-${tag.id} ${selectedTags.includes(tag.id) ? 'active' : ''}`}
                  >
                    <span>{tag.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="filter-actions">
            <button onClick={handleSearch} className="btn btn-primary">
              Apply Filters
            </button>
            {hasActiveFilters && (
              <button onClick={handleReset} className="btn btn-secondary">
                Clear All
              </button>
            )}
          </div>
        </div>
      )}

      {hasActiveFilters && !isExpanded && (
        <div className="active-filters">
          <span className="active-filters-label">Active filters:</span>
          {searchQuery && <span className="filter-badge">Query: "{searchQuery}"</span>}
          {location && <span className="filter-badge">Location: {location}</span>}
          {dateFrom && <span className="filter-badge">From: {dateFrom}</span>}
          {dateTo && <span className="filter-badge">To: {dateTo}</span>}
          {selectedTags.length > 0 && (
            <span className="filter-badge">
              Tags: {selectedTags.length}
            </span>
          )}
          <button onClick={handleReset} className="btn-clear-filters">
            Clear
          </button>
        </div>
      )}
    </div>
  );
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
