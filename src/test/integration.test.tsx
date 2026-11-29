import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from '../App';
import { SmogAppProvider } from '../context/SmogAppContext';
import { Header } from '../components/Header';
import { DashboardOverview } from '../components/DashboardOverview';

describe('App & Component Integration Tests', () => {
  it('renders accessible semantic landmarks and skip link', async () => {
    await act(async () => {
      render(<App />);
    });

    const skipLink = screen.getByText(/skip to main content/i);
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#main-content');

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders all main navigation tabs with proper ARIA attributes', async () => {
    await act(async () => {
      render(
        <SmogAppProvider>
          <Header />
        </SmogAppProvider>
      );
    });

    const tablist = screen.getByRole('tablist', { name: /application sections/i });
    expect(tablist).toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBe(5);

    const activeTab = tabs.find(t => t.getAttribute('aria-selected') === 'true');
    expect(activeTab).toBeDefined();
    expect(activeTab).toHaveTextContent(/air overview/i);
  });

  it('renders dashboard with AQI gauge and thermal inversion warning', async () => {
    await act(async () => {
      render(
        <SmogAppProvider>
          <DashboardOverview />
        </SmogAppProvider>
      );
    });

    expect(screen.getByText(/air quality index/i)).toBeInTheDocument();
    expect(screen.getByText(/active winter thermal inversion/i)).toBeInTheDocument();
    expect(screen.getAllByText(/corsi-rosenthal/i).length).toBeGreaterThan(0);
  });

  it('switches navigation tabs and updates view seamlessly', async () => {
    await act(async () => {
      render(<App />);
    });

    const routineTab = screen.getByRole('tab', { name: /low-emission routine/i });
    await act(async () => {
      fireEvent.click(routineTab);
    });

    await waitFor(() => {
      const panel = document.getElementById('tabpanel-routine');
      expect(panel).not.toBeNull();
    });
  });
});
