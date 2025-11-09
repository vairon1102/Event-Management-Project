import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { participantsApi } from '../services/api';
import type { ParticipantWithEvents } from '../types';
import './ParticipantDetail.css';

export default function ParticipantDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [participant, setParticipant] = useState<ParticipantWithEvents | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      loadParticipant();
    }
  }, [id]);

  const loadParticipant = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await participantsApi.getById(id!);
      setParticipant(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load participant');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this participant?')) {
      return;
    }

    try {
      setDeleting(true);
      await participantsApi.delete(id!);
      navigate('/participants');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete participant');
      setDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="loading">Loading participant...</div>;
  }

  if (error || !participant) {
    return (
      <div className="error">
        <p>Error: {error || 'Participant not found'}</p>
        <Link to="/participants" className="btn btn-secondary">
          Back to Participants
        </Link>
      </div>
    );
  }

  const pastEvents = participant.events?.filter(e => e.is_past) || [];
  const upcomingEvents = participant.events?.filter(e => !e.is_past) || [];

  return (
    <div className="participant-detail">
      <div className="participant-header">
        <Link to="/participants" className="btn btn-secondary">
          ← Back to Participants
        </Link>
        <div className="participant-actions">
          <Link to={`/participants/${id}/edit`} className="btn btn-primary">
            Edit
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-danger"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <div className="participant-content">
        <div className="participant-info-card">
          <div className="participant-avatar-large">
            {participant.first_name[0]}{participant.last_name[0]}
          </div>
          <h1>
            {participant.first_name} {participant.last_name}
          </h1>
          <div className="participant-contact">
            {participant.email && (
              <div className="contact-item">
                <span className="contact-label">📧 Email</span>
                <span className="contact-value">{participant.email}</span>
              </div>
            )}
            {participant.phone && (
              <div className="contact-item">
                <span className="contact-label">📱 Phone</span>
                <span className="contact-value">{participant.phone}</span>
              </div>
            )}
          </div>
        </div>

        {participant.events && participant.events.length > 0 && (
          <div className="events-section">
            {upcomingEvents.length > 0 && (
              <div className="events-group">
                <h2>Upcoming Events ({upcomingEvents.length})</h2>
                <div className="events-list">
                  {upcomingEvents.map((event) => (
                    <Link
                      key={event.id}
                      to={`/events/${event.id}`}
                      className="event-item"
                    >
                      <div className="event-item-content">
                        <h3>{event.title}</h3>
                        <p className="event-date">{formatDate(event.date)}</p>
                        {event.location && (
                          <p className="event-location">📍 {event.location}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {pastEvents.length > 0 && (
              <div className="events-group">
                <h2>Past Events ({pastEvents.length})</h2>
                <div className="events-list past-events">
                  {pastEvents.map((event) => (
                    <Link
                      key={event.id}
                      to={`/events/${event.id}`}
                      className="event-item past"
                    >
                      <div className="event-item-content">
                        <h3>{event.title}</h3>
                        <p className="event-date">{formatDate(event.date)}</p>
                        {event.location && (
                          <p className="event-location">📍 {event.location}</p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {(!participant.events || participant.events.length === 0) && (
          <div className="empty-events">
            <p>This participant is not registered for any events yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

