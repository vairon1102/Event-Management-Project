import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { eventsApi, tagsApi } from '../services/api';
import type { CreateEventInput, Tag } from '../types';
import './EventForm.css';

const createInitialFormData = (): CreateEventInput => ({
  title: '',
  description: '',
  location: '',
  date: '',
  image_url: '',
});

export default function EventForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<CreateEventInput>(() => createInitialFormData());
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [initialTags, setInitialTags] = useState<string[]>([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [tagSyncing, setTagSyncing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        setTagsLoading(true);
        const tags = await tagsApi.getAll();
        setAllTags(tags);
      } catch (err) {
        console.error('Failed to load tags for event form', err);
      } finally {
        setTagsLoading(false);
      }
    };

    fetchTags();
  }, []);

  useEffect(() => {
    if (!isEdit || !id) {
      setFormData(createInitialFormData());
      setSelectedTags([]);
      setInitialTags([]);
      return;
    }

    const loadEvent = async () => {
      try {
        setLoading(true);
        const event = await eventsApi.getById(id);
        setFormData({
          title: event.title,
          description: event.description || '',
          location: event.location || '',
          date: new Date(event.date).toISOString().slice(0, 16),
          image_url: event.image_url || '',
        });

        const tagIds = event.tags?.map(tag => tag.id) ?? [];
        setSelectedTags(tagIds);
        setInitialTags(tagIds);
      } catch (err) {
        console.error('Failed to load event', err);
        setError(err instanceof Error ? err.message : 'Failed to load event');
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id, isEdit]);

  const toggleTagSelection = (tagId: string) => {
    setSelectedTags(prev =>
      prev.includes(tagId)
        ? prev.filter(idToKeep => idToKeep !== tagId)
        : [...prev, tagId]
    );
  };

  const syncSelectedTags = async (eventId: string) => {
    const toAdd = selectedTags.filter(tagId => !initialTags.includes(tagId));
    const toRemove = initialTags.filter(tagId => !selectedTags.includes(tagId));

    if (toAdd.length === 0 && toRemove.length === 0) {
      return;
    }

    setTagSyncing(true);
    try {
      await Promise.all([
        ...toAdd.map(tagId => eventsApi.addTag(eventId, tagId)),
        ...toRemove.map(tagId => eventsApi.removeTag(eventId, tagId)),
      ]);
      setInitialTags([...selectedTags]);
    } finally {
      setTagSyncing(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    if (!formData.date) {
      setError('Date is required');
      return;
    }

    const dateObj = new Date(formData.date);
    if (Number.isNaN(dateObj.getTime())) {
      setError('Invalid date format');
      return;
    }

    const payload: CreateEventInput = {
      title: formData.title.trim(),
      date: dateObj.toISOString(),
    };

    if (formData.description?.trim()) {
      payload.description = formData.description.trim();
    }
    if (formData.location?.trim()) {
      payload.location = formData.location.trim();
    }
    if (formData.image_url?.trim()) {
      payload.image_url = formData.image_url.trim();
    }

    try {
      setLoading(true);

      let eventId = id;
      if (isEdit && id) {
        await eventsApi.update(id, payload);
      } else {
        const created = await eventsApi.create(payload);
        eventId = created.id;
      }

      if (eventId) {
        await syncSelectedTags(eventId);
      }

      navigate('/events');
    } catch (err) {
      console.error('[EventForm] Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading && isEdit && !formData.title) {
    return <div className="loading">Loading event...</div>;
  }

  return (
    <div className="event-form-page">
      <div className="form-header">
        <h1>{isEdit ? 'Edit Event' : 'Create New Event'}</h1>
        <button onClick={() => navigate('/events')} className="btn btn-secondary">
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="event-form">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Enter event title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            placeholder="Enter event description"
          />
        </div>

        <div className="form-group tag-selection">
          <label>Tags</label>
          <div className="tags-checkbox-list">
            {tagsLoading ? (
              <p className="association-status">Loading tags...</p>
            ) : allTags.length === 0 ? (
              <p className="association-empty">No tags yet. Create one first.</p>
            ) : (
              allTags.map(tag => {
                const active = selectedTags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    className={`tag-filter-btn ${active ? 'active' : ''}`}
                    onClick={() => toggleTagSelection(tag.id)}
                    style={{
                      borderColor: tag.color,
                      backgroundColor: active ? tag.color : 'transparent',
                      color: active ? '#fff' : tag.color,
                    }}
                    aria-pressed={active}
                  >
                    <span>{tag.name}</span>
                  </button>
                );
              })
            )}
          </div>
          {tagSyncing && <p className="association-status">Syncing tags...</p>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Enter event location"
            />
          </div>

          <div className="form-group">
            <label htmlFor="date">Date &amp; Time *</label>
            <input
              type="datetime-local"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="image_url">Image URL</label>
          <input
            type="url"
            id="image_url"
            name="image_url"
            value={formData.image_url}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
          </button>
          <button type="button" onClick={() => navigate('/events')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
