import EmptyState from '../components/ui/EmptyState.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function NotFoundPage() {
  usePageTitle('Page not found');
  return <EmptyState title="Page not found" text="The page you’re looking for doesn’t exist or has moved." action="Go to home" to="/" />;
}
