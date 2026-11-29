import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import Home from '@/app/page';

describe('Home Page', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        service: 'SeatVision.Api',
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
    expect(screen.getByText(/See Before You Book/i)).toBeInTheDocument();
    expect(screen.getByText(/Santiago Bernabéu Sightlines & Pricing/i)).toBeInTheDocument();
  });

  it('renders core architectural feature cards', async () => {
    await act(async () => {
      render(<Home />);
    });
    expect(screen.getByText(/2D\/3D Hybrid Engine/i)).toBeInTheDocument();
    expect(screen.getByText(/Sightline Ray-Tracer/i)).toBeInTheDocument();
    expect(screen.getByText(/ASP.NET Core & EF Core/i)).toBeInTheDocument();
  });

  it('renders the data integrity guarantee banner', async () => {
    await act(async () => {
      render(<Home />);
    });
    expect(screen.getByText(/Data Integrity Guarantee/i)).toBeInTheDocument();
  });
});
