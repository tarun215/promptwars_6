import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Wind } from 'lucide-react';
import { MetricCard, RiskBadge, SliderControl, SectionHeader } from '../components/UIComponents';

describe('Shared UI Components', () => {
  it('renders MetricCard with labels, values, and trends', () => {
    render(
      <MetricCard
        icon={<Wind className="w-4 h-4" />}
        label="Test Metric"
        value={150}
        subValue="ppm"
        trend="-12% vs yesterday"
        trendPositive={true}
        statusLabel="Good"
      />
    );
    expect(screen.getByText('Test Metric')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('ppm')).toBeInTheDocument();
    expect(screen.getByText('-12% vs yesterday')).toBeInTheDocument();
    expect(screen.getByText('Good')).toBeInTheDocument();
  });

  it('renders RiskBadge with matching risk category', () => {
    const { rerender } = render(<RiskBadge risk="extreme" />);
    expect(screen.getByRole('status')).toHaveTextContent(/extreme risk/i);

    rerender(<RiskBadge risk="low" />);
    expect(screen.getByRole('status')).toHaveTextContent(/low risk/i);
  });

  it('renders SectionHeader with title, subtitle, and action', () => {
    render(
      <SectionHeader
        icon={Wind}
        title="Section Title"
        subtitle="Helpful section description"
        action={<button>Action</button>}
      />
    );
    expect(screen.getByText('Section Title')).toBeInTheDocument();
    expect(screen.getByText('Helpful section description')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /action/i })).toBeInTheDocument();
  });

  it('renders SliderControl and triggers onChange with correct value', () => {
    let changedValue = 0;
    render(
      <SliderControl
        label="Test Slider"
        value={50}
        min={0}
        max={100}
        unit="%"
        onChange={val => { changedValue = val; }}
      />
    );
    const slider = screen.getByRole('slider', { name: /test slider: 50 %/i });
    expect(slider).toBeInTheDocument();
    fireEvent.change(slider, { target: { value: '75' } });
    expect(changedValue).toBe(75);
  });
});
