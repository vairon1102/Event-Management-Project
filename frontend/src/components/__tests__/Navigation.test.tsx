import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Navigation from '../Navigation';

describe('Navigation', () => {
  it('renders navigation links', () => {
    render(
      <BrowserRouter>
        <Navigation />
      </BrowserRouter>
    );

    expect(screen.getByText('Event Manager')).toBeInTheDocument();
    expect(screen.getByText('Events')).toBeInTheDocument();
    expect(screen.getByText('Participants')).toBeInTheDocument();
    expect(screen.getByText('Tags')).toBeInTheDocument();
  });

  it('has correct hrefs', () => {
    render(
      <BrowserRouter>
        <Navigation />
      </BrowserRouter>
    );

    const eventsLink = screen.getByText('Events').closest('a');
    expect(eventsLink).toHaveAttribute('href', '/events');

    const participantsLink = screen.getByText('Participants').closest('a');
    expect(participantsLink).toHaveAttribute('href', '/participants');

    const tagsLink = screen.getByText('Tags').closest('a');
    expect(tagsLink).toHaveAttribute('href', '/tags');
  });
});

