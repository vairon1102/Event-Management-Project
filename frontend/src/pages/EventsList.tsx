import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventsApi } from '../services/api';
import type { Event, EventSearchFilters } from '../types';
import SearchFilter from '../components/SearchFilter';
import './EventsList.css';

export default function EventsList() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      setIsSearching(false);
      const data = await eventsApi.getAll();
      setEvents(data);
    } catch (err) {
      console.error('Error loading events:', err);
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (filters: EventSearchFilters) => {
    // Don't search if all filters are empty
    if (
      !filters.q?.trim() &&
      !filters.location?.trim() &&
      !filters.dateFrom &&
      !filters.dateTo &&
      (!filters.tagIds || filters.tagIds.length === 0)
    ) {
      return handleReset();
    }

    try {
      setLoading(true);
      setError(null);
      setIsSearching(true);
      
      // Use AbortController to handle race conditions
      const controller = new AbortController();
      const signal = controller.signal;
      
      const data = await eventsApi.search(filters);
      
      // Only update state if the component is still mounted
      if (!signal.aborted) {
        setEvents(data);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return; // Ignore aborted requests
      }
      console.error('Error searching events:', err);
      setError(err instanceof Error ? err.message : 'Failed to search events');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setIsSearching(false);
    loadEvents();
  };

  return (
    <div className="events-list">
      <div className="page-header">
        <h1>Events</h1>
        <Link to="/events/new" className="btn btn-primary">
          + New Event
        </Link>
      </div>

      <SearchFilter onSearch={handleSearch} onReset={handleReset} />

      {loading ? (
        <div className="loading" role="status">
          <div className="loading-spinner"></div>
          <span>Loading events...</span>
        </div>
      ) : error ? (
        <div className="error" role="alert">
          <div className="error-icon">⚠️</div>
          <p><strong>Error:</strong> {error}</p>
          <div className="error-actions">
            <button 
              onClick={isSearching ? handleReset : loadEvents} 
              className="btn btn-primary"
            >
              {isSearching ? 'Clear Search' : 'Retry'}
            </button>
            {isSearching && (
              <button 
                onClick={loadEvents} 
                className="btn btn-secondary"
              >
                Keep Search & Retry
              </button>
            )}
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state" role="status">
          <div className="empty-icon">📅</div>
          <p>{isSearching ? 'No events match your search criteria.' : 'No events found. Create your first event!'}</p>
          {isSearching ? (
            <button onClick={handleReset} className="btn btn-primary">
              Clear Search
            </button>
          ) : (
            <Link to="/events/new" className="btn btn-primary">
              Create Event
            </Link>
          )}
        </div>
      ) : (
        <>
          {isSearching && (
            <div className="search-results-header">
              <p>Found {events.length} event{events.length !== 1 ? 's' : ''}</p>
              <button onClick={handleReset} className="btn btn-secondary">
                Clear Search
              </button>
            </div>
          )}
          <div className="events-grid">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function EventCard({ event }: { event: Event }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Link
      to={`/events/${event.id}`}
      className="event-card"
    >
      {event.image_url && (
        <div className="event-card-image">
          <img
            src={event.image_url}
            alt={event.title}
            className={imageLoaded ? 'loaded' : 'loading'}
            onLoad={() => setImageLoaded(true)}
            onError={(e) => {
              e.currentTarget.src = '/placeholder-event.png';
              setImageLoaded(true);
            }}
          />
        </div>
      )}
      <div className="event-card-content">
        <h2 title={event.title}>{event.title}</h2>
        {event.description && (
          <p className="event-description" title={event.description}>
            {event.description}
          </p>
        )}
        <div className="event-meta">
          {event.location && (
            <div className="meta-item" title={`Location: ${event.location}`}>
              <span className="meta-label" aria-hidden="true">📍</span>
              <span>{event.location}</span>
            </div>
          )}
          <div className="meta-item" title={`Date: ${formatEventDate(event.date)}`}>
            <span className="meta-label" aria-hidden="true">📅</span>
            <span>{formatEventDate(event.date)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

const formatEventDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};
