import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MetricCard } from '../components/common/MetricCard';
import { RiskBadge } from '../components/common/RiskBadge';
import { SliderControl } from '../components/common/SliderControl';
import { SectionHeader } from '../components/common/SectionHeader';

describe('Reusable Common UI Components', () => {
  it('renders MetricCard with value, unit, and footer', () => {
    render(
      <MetricCard
        label="PM2.5 Level"
        value={150}
        unit="µg/m³"
        subtitle="Current indoor average"
        footer={<span>Safe baseline</span>}
      />
    );

    expect(screen.getByText('PM2.5 Level')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('µg/m³')).toBeInTheDocument();
    expect(screen.getByText('Current indoor average')).toBeInTheDocument();
    expect(screen.getByText('Safe baseline')).toBeInTheDocument();
  });

  it('renders RiskBadge with accurate style and ARIA status', () => {
    const { rerender } = render(<RiskBadge level="extreme" />);
    expect(screen.getByText(/extreme risk/i)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Risk level: Extreme Risk');

    rerender(<RiskBadge level="low" />);
    expect(screen.getByText(/low risk/i)).toBeInTheDocument();
  });

  it('renders SliderControl and triggers onChange with valid values', () => {
    const handleChange = vi.fn();
    render(
      <SliderControl
        id="test-slider"
        label="Commute Distance"
        value={12}
        min={0}
        max={50}
        unit=" km"
        helperText="Roundtrip distance"
        onChange={handleChange}
      />
    );

    expect(screen.getByText('Commute Distance')).toBeInTheDocument();
    expect(screen.getByText('12 km')).toBeInTheDocument();
    expect(screen.getByText('Roundtrip distance')).toBeInTheDocument();

    const slider = screen.getByLabelText('Commute Distance');
    fireEvent.change(slider, { target: { value: '25' } });
    expect(handleChange).toHaveBeenCalledWith(25);
  });

  it('renders SectionHeader with title, description, and action button', () => {
    render(
      <SectionHeader
        title="Air Analysis"
        description="Detailed particulate breakdown"
        rightAction={<button>Refresh</button>}
      />
    );

    expect(screen.getByText('Air Analysis')).toBeInTheDocument();
    expect(screen.getByText('Detailed particulate breakdown')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /refresh/i })).toBeInTheDocument();
  });
});
