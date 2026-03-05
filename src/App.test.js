import { render, screen } from '@testing-library/react';
import App from './App';

test('renders SkillMirror app', () => {
  render(<App />);
  const heading = screen.getByText(/We don't grade answers/i);
  expect(heading).toBeInTheDocument();
});
