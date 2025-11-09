import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { participantsApi } from '../services/api';
import type { Participant } from '../types';
import './ParticipantsList.css';

export default function ParticipantsList() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await participantsApi.getAll();
      setParticipants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load participants');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading participants...</div>;
  }

  if (error) {
    return (
      <div className="error">
        <p>Error: {error}</p>
        <button onClick={loadParticipants} className="btn btn-primary">Retry</button>
      </div>
    );
  }

  return (
    <div className="participants-list">
      <div className="page-header">
        <h1>Participants</h1>
        <Link to="/participants/new" className="btn btn-primary">
          + New Participant
        </Link>
      </div>

      {participants.length === 0 ? (
        <div className="empty-state">
          <p>No participants found. Add your first participant!</p>
          <Link to="/participants/new" className="btn btn-primary">
            Add Participant
          </Link>
        </div>
      ) : (
        <div className="participants-grid">
          {participants.map((participant) => {
            const initials = (
              (participant.first_name?.[0] ?? '') +
              (participant.last_name?.[0] ?? '')
            ).toUpperCase() || '?';

            return (
              <Link
                key={participant.id}
                to={`/participants/${participant.id}`}
                className="participant-card"
              >
                <div className="participant-avatar">{initials}</div>
                <div className="participant-info">
                  <h2>
                    {participant.first_name} {participant.last_name}
                  </h2>
                  {participant.email && (
                    <p className="participant-email">{participant.email}</p>
                  )}
                  {participant.phone && (
                    <p className="participant-phone">{participant.phone}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

