import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { participantsApi } from '../services/api';
import type { CreateParticipantInput } from '../types';
import './ParticipantForm.css';

export default function ParticipantForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState<CreateParticipantInput>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEdit && id) {
      loadParticipant();
    }
  }, [id, isEdit]);

  const loadParticipant = async () => {
    try {
      setLoading(true);
      const participant = await participantsApi.getById(id!);
      setFormData({
        first_name: participant.first_name,
        last_name: participant.last_name,
        email: participant.email || '',
        phone: participant.phone || '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load participant');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!formData.first_name.trim()) {
      setError('First name is required');
      return;
    }

    if (!formData.last_name.trim()) {
      setError('Last name is required');
      return;
    }

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Invalid email format');
      return;
    }

    // Phone number validation
    if (formData.phone) {
      // Allows formats: +1234567890, (123) 456-7890, 123-456-7890
      const phoneRegex = /^(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        setError('Invalid phone number format. Please use a valid format like +1234567890 or (123) 456-7890');
        return;
      }
    }

    try {
      setLoading(true);
      
      const submitData = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email?.trim() || undefined,
        phone: formData.phone?.trim() || undefined,
      };

      if (isEdit && id) {
        await participantsApi.update(id, submitData);
      } else {
        await participantsApi.create(submitData);
      }

      navigate('/participants');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save participant');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (loading && isEdit) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading participant information...</p>
      </div>
    );
  }

  return (
    <div className="participant-form-page">
      <div className="form-header">
        <h1>{isEdit ? 'Edit Participant' : 'Create New Participant'}</h1>
        <button onClick={() => navigate('/participants')} className="btn btn-secondary">
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="participant-form">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="first_name">First Name *</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              required
              placeholder="Enter first name"
              className={`form-input ${formData.first_name.trim() === '' ? 'is-invalid' : ''}`}
              aria-describedby="first_name_help"
            />
            <small id="first_name_help" className="form-text">
              {formData.first_name.trim() === '' ? 'First name is required' : ''}
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last Name *</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              required
              placeholder="Enter last name"
              className={`form-input ${formData.last_name.trim() === '' ? 'is-invalid' : ''}`}
              aria-describedby="last_name_help"
            />
            <small id="last_name_help" className="form-text">
              {formData.last_name.trim() === '' ? 'Last name is required' : ''}
            </small>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="participant@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1234567890"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Participant' : 'Create Participant'}
          </button>
          <button type="button" onClick={() => navigate('/participants')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

