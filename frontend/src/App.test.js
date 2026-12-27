import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { HomePage } from './pages/HomePage';
import { EventsPage } from './pages/EventsPage';
import { ContactPage } from './pages/ContactPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { sortEventsNewestFirst } from './data/staticData';
import { SocialPostsManager } from './admin/pages/SocialPostsManager';
import { DashboardOverview } from './admin/pages/DashboardOverview';

jest.mock('./admin/context/AuthContext', () => ({
  useAuth: () => ({
    token: 'test-token',
    apiBase: 'http://localhost:5000/api',
    user: { name: 'Super Admin', privilege: 'super_admin' },
  }),
}));

// Mock react-router-dom v7 for CRA Jest compatibility
jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    NavLink: ({ children, to, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    MemoryRouter: ({ children }) => <div>{children}</div>,
  }),
  { virtual: true }
);

describe('NUA Website Core Flows', () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, data: [] }),
      })
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('HomePage renders hero heading and primary CTA links', () => {
    render(<HomePage />);
    expect(screen.getByText(/Nuwara Eliya Undergraduate/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore Our Story/i })).toBeInTheDocument();
  });

  test('HomePage Vision section renders interactive hover-to-play logo video', () => {
    const playSpy = jest.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
    const pauseSpy = jest.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    render(<HomePage />);
    const videoCard = screen.getByRole('button', { name: /Play NUA logo animation/i });
    expect(videoCard).toBeInTheDocument();

    fireEvent.mouseEnter(videoCard);
    expect(playSpy).toHaveBeenCalled();

    fireEvent.mouseLeave(videoCard);
    expect(pauseSpy).toHaveBeenCalled();

    const contextMenuEvent = new MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    videoCard.dispatchEvent(contextMenuEvent);
    expect(contextMenuEvent.defaultPrevented).toBe(true);
  });

  test('EventsPage filters events and supports Escape to close accessible modal', async () => {
    render(<EventsPage />);

    expect(await screen.findByText('CyberHour')).toBeInTheDocument();
    const searchInput = screen.getByPlaceholderText(/Search by topic, school, region/i);
    fireEvent.change(searchInput, { target: { value: 'CyberHour' } });
    expect(screen.getByText('CyberHour')).toBeInTheDocument();

    fireEvent.click(screen.getByText('CyberHour'));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('ContactPage renders inquiry form fields and submit button', () => {
    render(<ContactPage />);
    expect(screen.getByLabelText(/Your Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Transmit Message/i })).toBeInTheDocument();
  });

  test('ErrorBoundary displays recovery UI when a child throws', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Boom');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    );
    expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    spy.mockRestore();
  });

  test('sortEventsNewestFirst orders events from newest date to oldest date', () => {
    const sorted = sortEventsNewestFirst([
      { id: 1, title: 'Old', date: 'May 15, 2024' },
      { id: 5, title: 'Range', date: 'October 17-20, 2024' },
      { id: 15, title: 'Newest', date: 'July , 2026' },
      { id: 14, title: 'Mid', date: 'March 08, 2026' },
    ]);
    expect(sorted.map((e) => e.title)).toEqual(['Newest', 'Mid', 'Range', 'Old']);
  });

  test('SocialPostsManager defaults to Create Post with all 3 platforms selected and toggles Activity Log', async () => {
    render(<SocialPostsManager />);
    expect(await screen.findByRole('heading', { name: /Create Post/i })).toBeInTheDocument();

    // Caption & all 3 platforms selected by default
    expect(screen.getByLabelText(/Caption/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Facebook/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Instagram/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /LinkedIn/i })).toHaveAttribute('aria-pressed', 'true');

    // Schedule picker appears when Schedule selected
    fireEvent.click(screen.getByRole('button', { name: /^Schedule$/i }));
    expect(screen.getByLabelText(/Schedule Date & Time/i)).toBeInTheDocument();

    // Switch to Activity Log
    fireEvent.click(screen.getByRole('button', { name: /Activity Log/i }));
    expect(screen.getByRole('heading', { name: /Activity Log/i })).toBeInTheDocument();
  });

  test('DashboardOverview hides System Status & Recent Events and shows Reports, Budgets, Proposals tabs', async () => {
    render(<DashboardOverview />);
    expect(await screen.findByText(/Welcome back/i)).toBeInTheDocument();

    expect(screen.queryByText(/System Status/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Recent Events/i)).not.toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Reports/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Budgets/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Proposals/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Report$/i }));
    expect(screen.getByText(/Create report/i)).toBeInTheDocument();
  });
});
