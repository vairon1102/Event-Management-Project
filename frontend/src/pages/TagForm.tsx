import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tagsApi } from '../services/api';
import type { CreateTagInput } from '../types';
import './TagForm.css';

export default function TagForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState<CreateTagInput>({
    name: '',
    color: '#3B82F6',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEdit && id) {
      loadTag();
    }
  }, [id, isEdit]);

  const loadTag = async () => {
    try {
      setLoading(true);
      const tag = await tagsApi.getById(id!);
      setFormData({
        name: tag.name,
        color: tag.color,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tag');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.name.trim()) {
      setError('Tag name is required');
      return;
    }

    // Color validation
    if (!/^#[0-9A-F]{6}$/i.test(formData.color || '')) {
      setError('Invalid color format. Use hex color (e.g., #3B82F6)');
      return;
    }

    try {
      setLoading(true);
      
      const submitData = {
        name: formData.name.trim(),
        color: formData.color || '#3B82F6',
      };

      if (isEdit && id) {
        await tagsApi.update(id, submitData);
      } else {
        await tagsApi.create(submitData);
      }

      navigate('/tags');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tag');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading && isEdit) {
    return <div className="loading">Loading tag...</div>;
  }

  return (
    <div className="tag-form-page">
      <div className="form-header">
        <h1>{isEdit ? 'Edit Tag' : 'Create New Tag'}</h1>
        <button onClick={() => navigate('/tags')} className="btn btn-secondary">
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="tag-form">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="name">Tag Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="Enter tag name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="color">Color *</label>
          <div className="color-input-group">
            <input
              type="color"
              id="color"
              name="color"
              value={formData.color || '#3B82F6'}
              onChange={handleChange}
              className="color-picker"
            />
            <input
              type="text"
              name="color"
              value={formData.color || '#3B82F6'}
              onChange={handleChange}
              placeholder="#3B82F6"
              className="color-text"
            />
          </div>
          <p className="color-hint">Choose a color for this tag</p>
        </div>

        <div className="color-preview">
          <div
            className="preview-tag"
            style={{ backgroundColor: formData.color || '#3B82F6' }}
          >
            {formData.name || 'Preview'}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Tag' : 'Create Tag'}
          </button>
          <button type="button" onClick={() => navigate('/tags')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

