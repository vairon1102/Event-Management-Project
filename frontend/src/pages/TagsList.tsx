import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { tagsApi } from '../services/api';
import type { Tag } from '../types';
import './TagsList.css';

export default function TagsList() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await tagsApi.getAll();
      setTags(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tags');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the tag "${name}"?`)) {
      return;
    }

    try {
      await tagsApi.delete(id);
      loadTags();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete tag');
    }
  };

  if (loading) {
    return <div className="loading">Loading tags...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>Error: {error}</p>
        <button onClick={loadTags} className="btn btn-primary">Retry</button>
      </div>
    );
  }

  return (
    <div className="tags-list">
      <div className="page-header">
        <h1>Tags</h1>
        <Link to="/tags/new" className="btn btn-primary">
          + New Tag
        </Link>
      </div>

      {tags.length === 0 ? (
        <div className="empty-state">
          <p>No tags found. Create your first tag!</p>
          <Link to="/tags/new" className="btn btn-primary">
            Create Tag
          </Link>
        </div>
      ) : (
        <div className="tags-grid">
          {tags.map((tag) => (
            <div key={tag.id} className="tag-card">
              <div
                className="tag-color-preview"
                style={{ backgroundColor: tag.color }}
              />
              <div className="tag-info">
                <h2>{tag.name}</h2>
                <div className="tag-meta">
                  <span className="tag-color-code">{tag.color}</span>
                </div>
              </div>
              <div className="tag-actions">
                <Link
                  to={`/tags/${tag.id}/events`}
                  className="btn btn-small btn-secondary"
                >
                  View Events
                </Link>
                <Link
                  to={`/tags/${tag.id}/edit`}
                  className="btn btn-small btn-primary"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(tag.id, tag.name)}
                  className="btn btn-small btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

