import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import EventsList from '../EventsList';
import { eventsApi } from '../../services/api';

// Mock the API
vi.mock('../../services/api', () => ({
  eventsApi: {
    getAll: vi.fn(),
    search: vi.fn()
  },
  tagsApi: {
    getAll: vi.fn().mockResolvedValue([])
  }
}));

const mockEvents = [
  {
    id: '1',
    title: 'Test Event 1',
    description: 'Description 1',
    date: '2025-12-01T10:00:00Z',
    location: 'Location 1'
  },
  {
    id: '2',
    title: 'Test Event 2',
    description: 'Description 2',
    date: '2025-12-02T15:00:00Z',
    location: 'Location 2'
  }
];

describe('EventsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (eventsApi.getAll as any).mockResolvedValue(mockEvents);
    (eventsApi.search as any).mockResolvedValue(mockEvents);
  });

  it('renders loading state initially', async () => {
    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(eventsApi.getAll).toHaveBeenCalled();
    });
  });

  it('renders events after loading', async () => {
    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Event 1')).toBeInTheDocument();
      expect(screen.getByText('Test Event 2')).toBeInTheDocument();
    });
  });

  it('displays empty state when no events', async () => {
    (eventsApi.getAll as any).mockResolvedValue([]);

    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/no events found/i)).toBeInTheDocument();
    });
  });

  it('handles search functionality', async () => {
    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    const searchInput = await screen.findByPlaceholderText(/search/i);
    fireEvent.change(searchInput, { target: { value: 'test search' } });

    await waitFor(() => {
      expect(eventsApi.search).toHaveBeenCalledWith(expect.objectContaining({
        q: 'test search'
      }));
    });
  });

  it('handles error state', async () => {
    const error = new Error('Failed to fetch');
    (eventsApi.getAll as any).mockRejectedValue(error);

    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });

  it('formats dates correctly', async () => {
    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    await waitFor(() => {
      // Check for formatted dates (adjust based on your locale/format)
      expect(screen.getByText(/december 1, 2025/i)).toBeInTheDocument();
      expect(screen.getByText(/december 2, 2025/i)).toBeInTheDocument();
    });
  });

  it('links to event details', async () => {
    render(
      <BrowserRouter>
        <EventsList />
      </BrowserRouter>
    );

    const firstEventLink = await screen.findByRole('link', { name: /test event 1/i });
    expect(firstEventLink).toHaveAttribute('href', '/events/1');
  });
});
