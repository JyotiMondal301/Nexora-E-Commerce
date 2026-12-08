import { Navigate, useLocation } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { UserRole } from '../../types/marketplace';
import { canAccessPanel, getHomeRouteForRole } from '../../utils/commerce';

export function ProtectedRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}) {
  const { currentUser } = useMarketplace();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!canAccessPanel(currentUser.role, allowedRoles)) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }

  return <>{children}</>;
}
