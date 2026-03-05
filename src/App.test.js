import { render, screen } from '@testing-library/react';
import App from './App';

test('renders SkillMirror app', () => {
  render(<App />);
  const titleElement = screen.getByText(/We don't grade answers/i);
  expect(titleElement).toBeInTheDocument();
});
