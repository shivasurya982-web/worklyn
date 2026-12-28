import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import WorkerCard from '../../components/common/WorkerCard';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import API from '../../services/api';
import { useNotification } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import PremiumButton from '../../components/common/PremiumButton';

const CustomerFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useNotification();
  const navigate = useNavigate();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const res = await API.get('/customers/favorites');
      if (res.success) {
        const list = (res.data || []).filter((fav) => fav && fav.worker);
        setFavorites(list);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (workerId) => {
    if (!workerId) return;
    try {
      const res = await API.delete(`/customers/favorites/${workerId}`);
      if (res.success) {
        showToast('Favorite Removed', 'Worker removed from your favorites list.', 'info');
        setFavorites((prev) => prev.filter((fav) => fav.worker && fav.worker._id !== workerId));
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Saved Workers"
      subtitle="Rapid access to your favorite service professionals"
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map((fav) => (
            <WorkerCard
              key={fav._id}
              worker={fav.worker}
              isFavorite={true}
              onToggleFavorite={() => handleToggleFavorite(fav.worker._id)}
              onBook={(w) => navigate(`/workers/${w._id}?book=true`)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          description="Explore workers and tap the heart icon to save them for later."
          action={
            <PremiumButton variant="gold" size="lg" onClick={() => navigate('/customer/search')}>
              Explore Workers
            </PremiumButton>
          }
        />
      )}
    </DashboardLayout>
  );
};

export default CustomerFavorites;
