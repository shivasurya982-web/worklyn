import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import GlassCard from '../../components/common/GlassCard';
import FloatingInput from '../../components/common/FloatingInput';
import PremiumButton from '../../components/common/PremiumButton';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { SkeletonCard } from '../../components/common/Skeleton';
import { useNotification } from '../../context/NotificationContext';
import { Plus, Trash2, Edit, Grid } from 'lucide-react';
import API from '../../services/api';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const { showToast } = useNotification();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories');
      if (res.success) {
        setCategories(res.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setName('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', 'Service category');
    formData.append('icon', 'Grid');

    try {
      let res;
      if (editingCategory) {
        res = await API.put(`/categories/${editingCategory._id}`, formData);
        showToast('Success', 'Category updated successfully.', 'success');
      } else {
        res = await API.post('/categories', formData);
        showToast('Success', 'New category created.', 'success');
      }

      if (res.success) {
        setModalOpen(false);
        fetchCategories();
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteCategory = async (catId) => {
    if (!window.confirm('Are you sure you want to DELETE this category?')) return;

    try {
      const res = await API.delete(`/categories/${catId}`);
      if (res.success) {
        showToast('Deleted', 'Category removed.', 'info');
        setCategories((prev) => prev.filter((c) => c._id !== catId));
      }
    } catch (err) {
      showToast('Error', err.message, 'error');
    }
  };

  return (
    <DashboardLayout
      title="Service Categories"
      subtitle="Manage the types of services available on the website"
    >
      <div className="space-y-6">
        <div className="flex justify-end">
          <PremiumButton variant="gold" size="md" icon={Plus} onClick={handleOpenAddModal}>
            Add New Category
          </PremiumButton>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <GlassCard key={cat._id} goldBorder className="flex flex-col justify-between h-full p-6 group">
                <div className="flex items-start justify-between gap-2 mb-5">
                  <div className="min-w-0">
                    <h4 className="font-bold text-base text-text-primary truncate group-hover:text-accent-main transition-colors">
                      {cat.name}
                    </h4>
                    <p className="text-xs font-medium text-text-muted mt-0.5">Service Type</p>
                  </div>
                  <div className="bg-white/65 px-3 py-1 rounded-full border border-white/85 shrink-0">
                    <span className="text-xs font-bold text-accent-main">
                      {cat.workerCount || 0} Workers
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t border-white/60">
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/65 hover:bg-white/90 text-accent-main transition-transform duration-[120ms] active:scale-[0.97] border border-white/85 cursor-pointer"
                    title="Edit Category"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat._id)}
                    aria-label={`Delete ${cat.name}`}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-red-50/85 hover:bg-red-100 text-[#B42318] transition-transform duration-[120ms] active:scale-[0.97] border border-red-200 cursor-pointer"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Grid}
            title="No categories found"
            description="Create a service category to organize your professionals."
          />
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editingCategory ? 'Edit Category' : 'New Category'}
        >
          <form onSubmit={handleSubmit} className="space-y-5 pt-1">
            <div className="bg-white/45 p-5 rounded-[20px] border border-white/75">
              <FloatingInput
                id="name"
                label="Category Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <p className="text-xs font-medium text-text-muted mt-3 px-1 italic">
                Enter the main name for this category.
              </p>
            </div>

            <PremiumButton type="submit" variant="gold" size="lg" fullWidth loading={formLoading}>
              {editingCategory ? 'Save Changes' : 'Create Category'}
            </PremiumButton>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default AdminCategories;
