import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import Home from '@/app/page';

describe('Home Page', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        service: 'CineVision.Api',
        version: '0.1.0',
        status: 'healthy',
        database: 'connected',
      }),
    }));
  });

  it('renders the brand title and tagline', async () => {
    await act(async () => {
      render(<Home />);
    });
    expect(screen.getByText(/Choose your seat/i)).toBeInTheDocument();
    expect(screen.getByText(/Preview your experience/i)).toBeInTheDocument();
  });

  it('renders core architectural feature cards', async () => {
    await act(async () => {
      render(<Home />);
    });
    expect(screen.getByText(/Procedural auditorium/i)).toBeInTheDocument();
    expect(screen.getByText(/Preview, not a promise/i)).toBeInTheDocument();
    expect(screen.getByText(/Built to preserve/i)).toBeInTheDocument();
  });

  it('renders the data integrity guarantee banner', async () => {
    await act(async () => {
      render(<Home />);
    });
    expect(screen.getByText(/Clear about what is simulated/i)).toBeInTheDocument();
  });
});
