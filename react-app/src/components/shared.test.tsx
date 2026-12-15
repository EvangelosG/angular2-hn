import { render, screen } from '@testing-library/react';

import ErrorMessage from './ErrorMessage/ErrorMessage';
import Loader from './Loader/Loader';
import SafeHtml from './SafeHtml/SafeHtml';

describe('shared components', () => {
  it('Loader shows a loading status', () => {
    render(<Loader />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });

  it('ErrorMessage shows the message and the offline hint', () => {
    render(<ErrorMessage message="Could not load news stories." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load news stories.');
    expect(screen.getByRole('alert')).toHaveTextContent(/offline viewing/);
  });

  it('SafeHtml renders HTML but strips scripts and event handlers', () => {
    const { container } = render(
      <SafeHtml as="p" className="text" html={'<i>hi</i><img src="x" onerror="alert(1)"><script>alert(2)</script>'} />
    );
    const p = container.querySelector('p.text')!;
    expect(p.querySelector('i')).toHaveTextContent('hi');
    expect(p.querySelector('script')).toBeNull();
    expect(p.querySelector('img')).not.toHaveAttribute('onerror');
  });
});
