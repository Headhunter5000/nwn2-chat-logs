import { createEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../utils/testUtils';
import CalendarDay from './CalendarDay';

describe('CalendarDay', () => {
  it('renders day correctly', () => {
    renderWithProviders(<CalendarDay day={15} onClick={vi.fn()} />);
    expect(screen.getByTestId('calendar-day-15')).toBeInTheDocument();
  });

  it('applies styles for selected state', () => {
    renderWithProviders(<CalendarDay day={15} isSelected={true} isMarked={true} onClick={vi.fn()} />);
    const el = screen.getByTestId('calendar-day-15');
    expect(el).toHaveAttribute('data-is-selected', 'true');
    expect(el).toHaveAttribute('data-is-marked', 'true');
  });

  it('applies styles for marked but not selected state', () => {
    const onClick = vi.fn();
    renderWithProviders(<CalendarDay day={15} isMarked={true} isSelected={false} onClick={onClick} />);
    const el = screen.getByTestId('calendar-day-15');
    expect(el).toHaveAttribute('data-is-marked', 'true');

    el.dispatchEvent(createEvent.click(el));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each([
    { isSelected: true, isMarked: true },
    { isSelected: false, isMarked: false },
  ])('prevents clicks for unclickable day states', ({ isSelected, isMarked }) => {
    const onClick = vi.fn();
    const parentOnClick = vi.fn();
    renderWithProviders(
      <div onClick={parentOnClick}>
        <CalendarDay day={15} isSelected={isSelected} isMarked={isMarked} onClick={onClick} />
      </div>,
    );
    const el = screen.getByTestId('calendar-day-15');
    const clickEvent = createEvent.click(el);

    el.dispatchEvent(clickEvent);

    expect(clickEvent.defaultPrevented).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
    expect(parentOnClick).not.toHaveBeenCalled();
  });
});
