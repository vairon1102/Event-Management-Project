import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tagsApi } from '../services/api';
import type { Event, Tag } from '../types';
import './TagEvents.css';

export default function TagEvents() {
  const { id } = useParams<{ id: string }>();
  const [tag, setTag] = useState<Tag | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadTagAndEvents();
    }
  }, [id]);

  const loadTagAndEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const [tagData, eventsData] = await Promise.all([
        tagsApi.getById(id!),
        tagsApi.getEvents(id!)
      ]);
      setTag(tagData);
      setEvents(eventsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tag and events');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return <div className="loading">Loading events...</div>;
  }

  if (error || !tag) {
    return (
      <div className="error">
        <p>Error: {error || 'Tag not found'}</p>
        <Link to="/tags" className="btn btn-secondary">
          Back to Tags
        </Link>
      </div>
    );
  }

  return (
    <div className="tag-events">
      <div className="page-header">
        <div className="header-content">
          <Link to="/tags" className="btn btn-secondary">
            ← Back to Tags
          </Link>
          <h1>
            Events tagged with{' '}
            <span className="tag" style={{ backgroundColor: tag.color }}>
              {tag.name}
            </span>
          </h1>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="empty-state">
          <p>No events found with this tag.</p>
          <Link to="/events/new" className="btn btn-primary">
            Create New Event
          </Link>
        </div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="event-card"
            >
              {event.image_url ? (
                <div className="event-card-image">
                  <img src={event.image_url} alt={event.title} />
                </div>
              ) : (
                <div className="event-card-image placeholder">
                  <span>{event.title[0]}</span>
                </div>
              )}
              <div className="event-card-content">
                <h2>{event.title}</h2>
                {event.description && (
                  <p className="event-description">{event.description}</p>
                )}
                <div className="event-meta">
                  <div className="meta-item">
                    <span className="meta-label">📅</span>
                    {formatDate(event.date)}
                  </div>
                  {event.location && (
                    <div className="meta-item">
                      <span className="meta-label">📍</span>
                      {event.location}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}