import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventsApi, participantsApi, tagsApi } from '../services/api';
import type { EventWithRelations, Participant, Tag } from '../types';
import WeatherWidget from '../components/WeatherWidget';
import './EventDetail.css';

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [allParticipants, setAllParticipants] = useState<Participant[]>([]);
  const [lookupLoading, setLookupLoading] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [selectedTagId, setSelectedTagId] = useState('');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [tagActionError, setTagActionError] = useState<string | null>(null);
  const [participantActionError, setParticipantActionError] = useState<string | null>(null);
  const [tagActionLoading, setTagActionLoading] = useState(false);
  const [participantActionLoading, setParticipantActionLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadEvent();
    }
  }, [id]);

  useEffect(() => {
    loadLookupData();
  }, []);

  const loadEvent = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventsApi.getById(id!);
      setEvent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event');
    } finally {
      setLoading(false);
    }
  };

  const loadLookupData = async () => {
    try {
      setLookupLoading(true);
      setLookupError(null);
      const [tagsResponse, participantsResponse] = await Promise.all([
        tagsApi.getAll(),
        participantsApi.getAll(),
      ]);
      setAllTags(tagsResponse);
      setAllParticipants(participantsResponse);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Failed to load lookups');
    } finally {
      setLookupLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      setDeleting(true);
      await eventsApi.delete(id!);
      navigate('/events');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete event');
      setDeleting(false);
    }
  };

  const handleAddTag = async () => {
    if (!id || !selectedTagId) return;
    setTagActionError(null);
    setTagActionLoading(true);
    try {
      await eventsApi.addTag(id, selectedTagId);
      setSelectedTagId('');
      await loadEvent();
    } catch (err) {
      setTagActionError(err instanceof Error ? err.message : 'Failed to add tag');
    } finally {
      setTagActionLoading(false);
    }
  };

  const handleRemoveTag = async (tagId: string) => {
    if (!id) return;
    setTagActionError(null);
    setTagActionLoading(true);
    try {
      await eventsApi.removeTag(id, tagId);
      await loadEvent();
    } catch (err) {
      setTagActionError(err instanceof Error ? err.message : 'Failed to remove tag');
    } finally {
      setTagActionLoading(false);
    }
  };

  const handleAddParticipant = async () => {
    if (!id || !selectedParticipantId) return;
    setParticipantActionError(null);
    setParticipantActionLoading(true);
    try {
      await eventsApi.addParticipant(id, selectedParticipantId);
      setSelectedParticipantId('');
      await loadEvent();
    } catch (err) {
      setParticipantActionError(err instanceof Error ? err.message : 'Failed to add participant');
    } finally {
      setParticipantActionLoading(false);
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    if (!id) return;
    setParticipantActionError(null);
    setParticipantActionLoading(true);
    try {
      await eventsApi.removeParticipant(id, participantId);
      await loadEvent();
    } catch (err) {
      setParticipantActionError(err instanceof Error ? err.message : 'Failed to remove participant');
    } finally {
      setParticipantActionLoading(false);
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
    return <div className="loading">Loading event...</div>;
  }

  if (error || !event) {
    return (
      <div className="error">
        <p>Error: {error || 'Event not found'}</p>
        <Link to="/events" className="btn btn-secondary">
          Back to Events
        </Link>
      </div>
    );
  }

  const assignedTagIds = new Set(event.tags?.map(tag => tag.id));
  const availableTags = allTags.filter(tag => !assignedTagIds.has(tag.id));
  const assignedParticipantIds = new Set(event.participants?.map(participant => participant.id));
  const availableParticipants = allParticipants.filter(participant => !assignedParticipantIds.has(participant.id));

  return (
    <div className="event-detail">
      <div className="event-header">
        <Link to="/events" className="btn btn-secondary">
          ← Back to Events
        </Link>
        <div className="event-actions">
          <Link to={`/events/${id}/edit`} className="btn btn-primary">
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

      <div className="event-content">
        {event.image_url && (
          <div className="event-image">
            <img src={event.image_url} alt={event.title} />
          </div>
        )}

        <div className="event-info">
          <h1>{event.title}</h1>

          <div className="info-section">
            <div className="info-item">
              <span className="info-label">📅 Date & Time</span>
              <span className="info-value">{formatDate(event.date)}</span>
            </div>

            {event.location && (
              <div className="info-item">
                <span className="info-label">📍 Location</span>
                <span className="info-value">{event.location}</span>
              </div>
            )}

            {event.description && (
              <div className="info-item">
                <span className="info-label">📝 Description</span>
                <p className="info-value">{event.description}</p>
              </div>
            )}
          </div>

          {event.tags && event.tags.length > 0 && (
            <div className="info-section">
              <h2>Tags</h2>
              <div className="tags-list">
                {event.tags.map((tag) => (
                  <div
                    key={tag.id}
                    className="tag chip"
                    style={{ backgroundColor: tag.color }}
                  >
                    <Link
                      to={`/tags/${tag.id}/events`}
                      className="chip-link"
                      title={`View all events tagged with ${tag.name}`}
                    >
                      {tag.name}
                    </Link>
                    <button
                      type="button"
                      className="chip-remove"
                      onClick={() => handleRemoveTag(tag.id)}
                      disabled={tagActionLoading}
                      aria-label={`Remove tag ${tag.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!event.tags || event.tags.length === 0 ? (
            <p className="association-empty">No tags assigned yet.</p>
          ) : null}

          <div className="info-section association-manager">
            <div className="association-header">
              <h2>Add or remove tags</h2>
              {tagActionLoading && <span className="association-status">Updating…</span>}
            </div>
            <div className="association-form">
              <label htmlFor="tag-select">Select tag to add</label>
              {lookupLoading ? (
                <p className="association-empty">Loading available tags...</p>
              ) : lookupError ? (
                <p className="association-error">
                  Unable to load available tags. Please try again later.
                </p>
              ) : availableTags.length === 0 ? (
                <p className="association-empty">
                  {allTags.length === 0
                    ? 'No tags exist yet. Create a tag first.'
                    : 'All existing tags are already linked to this event.'}
                </p>
              ) : (
                <div className="association-actions">
                  <select
                    id="tag-select"
                    value={selectedTagId}
                    onChange={(e) => {
                      setSelectedTagId(e.target.value);
                      setTagActionError(null);
                    }}
                    disabled={tagActionLoading}
                  >
                    <option value="">Select a tag</option>
                    {availableTags.map((tag) => (
                      <option key={tag.id} value={tag.id}>
                        {tag.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAddTag}
                    disabled={!selectedTagId || tagActionLoading}
                  >
                    {tagActionLoading ? 'Saving...' : 'Add Tag'}
                  </button>
                </div>
              )}
              {tagActionError && <p className="association-error">{tagActionError}</p>}
            </div>
          </div>

          {event.participants && event.participants.length > 0 ? (
            <div className="info-section">
              <h2>Participants ({event.participants.length})</h2>
              <div className="participants-list">
                {event.participants.map((participant) => (
                  <div key={participant.id} className="participant-item">
                    <Link
                      to={`/participants/${participant.id}`}
                      className="participant-link"
                    >
                      <div className="participant-name">
                        {participant.first_name} {participant.last_name}
                      </div>
                      {participant.email && (
                        <div className="participant-email">{participant.email}</div>
                      )}
                    </Link>
                    <button
                      type="button"
                      className="participant-remove"
                      onClick={() => handleRemoveParticipant(participant.id)}
                      disabled={participantActionLoading}
                      aria-label={`Remove participant ${participant.first_name} ${participant.last_name}`}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="association-empty">No participants assigned yet.</p>
          )}

          <div className="info-section association-manager">
            <div className="association-header">
              <h2>Add participants</h2>
              {participantActionLoading && <span className="association-status">Updating…</span>}
            </div>
            <div className="association-form">
              <label htmlFor="participant-select">Select participant to add</label>
              {lookupLoading ? (
                <p className="association-empty">Loading available participants...</p>
              ) : lookupError ? (
                <p className="association-error">
                  Unable to load participants. Please try again later.
                </p>
              ) : availableParticipants.length === 0 ? (
                <p className="association-empty">
                  {allParticipants.length === 0
                    ? 'No participants exist yet. Add one first.'
                    : 'All participants are already assigned to this event.'}
                </p>
              ) : (
                <div className="association-actions">
                  <select
                    id="participant-select"
                    value={selectedParticipantId}
                    onChange={(e) => {
                      setSelectedParticipantId(e.target.value);
                      setParticipantActionError(null);
                    }}
                    disabled={participantActionLoading}
                  >
                    <option value="">Select a participant</option>
                    {availableParticipants.map((participant) => (
                      <option key={participant.id} value={participant.id}>
                        {participant.first_name} {participant.last_name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleAddParticipant}
                    disabled={!selectedParticipantId || participantActionLoading}
                  >
                    {participantActionLoading ? 'Saving...' : 'Add Participant'}
                  </button>
                </div>
              )}
              {participantActionError && (
                <p className="association-error">{participantActionError}</p>
              )}
            </div>
          </div>

          {event.location && (
            <WeatherWidget location={event.location} eventDate={event.date} />
          )}
        </div>
      </div>
    </div>
  );
}

