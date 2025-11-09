import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EventDetail from '../EventDetail';
import { eventsApi, tagsApi, participantsApi } from '../../services/api';

vi.mock('../../components/WeatherWidget', () => ({
  default: () => <div data-testid="weather-widget" />,
}));

vi.mock('../../services/api', () => ({
  eventsApi: {
    getById: vi.fn(),
    delete: vi.fn(),
    addTag: vi.fn(),
    removeTag: vi.fn(),
    addParticipant: vi.fn(),
    removeParticipant: vi.fn(),
  },
  tagsApi: {
    getAll: vi.fn(),
  },
  participantsApi: {
    getAll: vi.fn(),
  },
  weatherApi: {
    getForecast: vi.fn(),
  },
}));

const renderEventDetail = () => {
  render(
    <MemoryRouter initialEntries={['/events/event-1']}>
      <Routes>
        <Route path="/events/:id" element={<EventDetail />} />
      </Routes>
    </MemoryRouter>
  );
};

const mockEvent = {
  id: 'event-1',
  title: 'Design Meetup',
  description: 'Learn all the things',
  location: 'Berlin',
  date: '2025-05-01T10:00:00Z',
  image_url: null,
  created_at: '2025-01-01T10:00:00Z',
  updated_at: '2025-01-01T10:00:00Z',
  tags: [
    { id: 'tag-1', name: 'Design', color: '#ff0000', created_at: '', updated_at: '' },
  ],
  participants: [
    {
      id: 'participant-1',
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane@example.com',
      phone: null,
      created_at: '',
      updated_at: '',
    },
  ],
};

const availableTags = [
  { id: 'tag-1', name: 'Design', color: '#ff0000', created_at: '', updated_at: '' },
  { id: 'tag-2', name: 'Ops', color: '#00ff00', created_at: '', updated_at: '' },
];

const availableParticipants = [
  {
    id: 'participant-1',
    first_name: 'Jane',
    last_name: 'Doe',
    email: 'jane@example.com',
    phone: null,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'participant-2',
    first_name: 'Alex',
    last_name: 'Smith',
    email: 'alex@example.com',
    phone: null,
    created_at: '',
    updated_at: '',
  },
];

const eventsApiMock = eventsApi as any;
const tagsApiMock = tagsApi as any;
const participantsApiMock = participantsApi as any;

describe('EventDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    eventsApiMock.getById.mockResolvedValue(mockEvent);
    eventsApiMock.addTag.mockResolvedValue({ message: 'ok' });
    eventsApiMock.removeTag.mockResolvedValue({ message: 'ok' });
    eventsApiMock.addParticipant.mockResolvedValue({ message: 'ok' });
    eventsApiMock.removeParticipant.mockResolvedValue({ message: 'ok' });
    tagsApiMock.getAll.mockResolvedValue(availableTags);
    participantsApiMock.getAll.mockResolvedValue(availableParticipants);
  });

  it('allows removing an assigned tag', async () => {
    renderEventDetail();

    const removeTagButton = await screen.findByLabelText('Remove tag Design');
    fireEvent.click(removeTagButton);

    await waitFor(() => {
      expect(eventsApiMock.removeTag).toHaveBeenCalledWith('event-1', 'tag-1');
    });
  });

  it('only lists unassigned tags in the add form', async () => {
    renderEventDetail();

    const tagSelect = await screen.findByLabelText('Select tag to add');
    expect(screen.queryByRole('option', { name: 'Design' })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Ops' })).toBeInTheDocument();
    expect(tagSelect).toBeInTheDocument();
  });

  it('links each assigned tag to its tag events page', async () => {
    renderEventDetail();

    const tagLink = await screen.findByRole('link', { name: 'Design' });
    expect(tagLink).toHaveAttribute('href', '/tags/tag-1/events');
  });

  it('adds a participant to the event', async () => {
    renderEventDetail();

    const participantSelect = await screen.findByLabelText('Select participant to add');
    fireEvent.change(participantSelect, { target: { value: 'participant-2' } });

    const addButton = screen.getByRole('button', { name: /add participant/i });
    fireEvent.click(addButton);

    await waitFor(() => {
      expect(eventsApiMock.addParticipant).toHaveBeenCalledWith('event-1', 'participant-2');
    });
  });
});
