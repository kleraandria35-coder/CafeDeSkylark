import React, { useState, useEffect, useRef } from 'react';
import { 
  useListMenuCategories, 
  useListMenuItems, 
  useCreateMenuCategory,
  useUpdateMenuCategory,
  useDeleteMenuCategory,
  useCreateMenuItem,
  useUpdateMenuItem,
  useDeleteMenuItem,
  useGetSiteSettings,
  useUpdateSiteSettings,
  getListMenuCategoriesQueryKey,
  getListMenuItemsQueryKey,
  getGetSiteSettingsQueryKey,
  setAuthTokenGetter,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Settings, Coffee, List, Plus, Trash2, Edit2, LogOut, LayoutDashboard, Menu as MenuIcon, X } from 'lucide-react';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard'|'categories'|'items'|'settings'>('dashboard');

  useEffect(() => {
    const auth = localStorage.getItem('skylark_admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      setAuthTokenGetter(() => 'skylark2024');
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === 'skylark2024') {
      localStorage.setItem('skylark_admin_auth', 'true');
      setAuthTokenGetter(() => 'skylark2024');
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid PIN. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('skylark_admin_auth');
    setAuthTokenGetter(null);
    setIsAuthenticated(false);
    setPin('');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-sidebar flex flex-col items-center justify-center p-6 text-sidebar-foreground">
        <div className="w-full max-w-md bg-sidebar-accent p-8 rounded-2xl shadow-xl border border-sidebar-border">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl font-bold mb-2">Cafe De Skylark</h1>
            <p className="text-sidebar-foreground/60 text-sm uppercase tracking-widest">Admin Portal</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-sidebar-foreground/80">Enter Access PIN</label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full bg-sidebar-border border border-sidebar-ring/30 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-sidebar-primary transition-all text-center tracking-widest text-xl"
                autoFocus
              />
              {error && <p className="text-destructive mt-2 text-sm text-center">{error}</p>}
            </div>
            <button type="submit" className="w-full bg-sidebar-primary text-sidebar-primary-foreground py-3 rounded-lg font-bold hover:bg-sidebar-primary/90 transition-colors">
              Access System
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-sidebar text-sidebar-foreground flex-shrink-0 flex flex-col border-r border-sidebar-border">
        <div className="p-6 border-b border-sidebar-border/50">
          <h1 className="font-serif text-xl font-bold text-sidebar-primary">Cafe De Skylark</h1>
          <p className="text-xs text-sidebar-foreground/50 mt-1">Management Portal</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <TabButton icon={<LayoutDashboard size={18} />} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <TabButton icon={<List size={18} />} label="Categories" active={activeTab === 'categories'} onClick={() => setActiveTab('categories')} />
          <TabButton icon={<Coffee size={18} />} label="Menu Items" active={activeTab === 'items'} onClick={() => setActiveTab('items')} />
          <TabButton icon={<Settings size={18} />} label="Site Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>
        <div className="p-4 border-t border-sidebar-border/50">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2 text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors text-sm font-medium">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6 md:p-10">
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'categories' && <CategoriesTab />}
        {activeTab === 'items' && <MenuItemsTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}

function TabButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all text-sm font-medium ${
        active 
          ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-md' 
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// --- TABS ---

function DashboardTab() {
  const { data: categories = [] } = useListMenuCategories();
  const { data: items = [] } = useListMenuItems();

  const availableItems = items.filter(i => i.available).length;
  const popularItems = items.filter(i => i.isPopular).length;

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Categories" value={categories.length} />
        <StatCard title="Total Menu Items" value={items.length} />
        <StatCard title="Available Items" value={availableItems} />
        <StatCard title="Popular Badges" value={popularItems} />
      </div>
    </div>
  );
}

function StatCard({ title, value }: { title: string, value: number }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <p className="text-sm font-medium text-gray-500 mb-2">{title}</p>
      <p className="text-3xl font-bold text-primary">{value}</p>
    </div>
  );
}

function CategoriesTab() {
  const queryClient = useQueryClient();
  const { data: categories = [], isLoading } = useListMenuCategories();
  const createMutation = useCreateMenuCategory();
  const updateMutation = useUpdateMenuCategory();
  const deleteMutation = useDeleteMenuCategory();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', sortOrder: 0 });
  const [isAdding, setIsAdding] = useState(false);

  const resetForm = () => {
    setFormData({ name: '', description: '', sortOrder: 0 });
    setEditingId(null);
    setIsAdding(false);
  };

  const handleEdit = (cat: any) => {
    setFormData({ name: cat.name, description: cat.description || '', sortOrder: cat.sortOrder });
    setEditingId(cat.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateMutation.mutate(
        { id: editingId, data: formData },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListMenuCategoriesQueryKey() }); resetForm(); } }
      );
    } else {
      createMutation.mutate(
        { data: formData },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListMenuCategoriesQueryKey() }); resetForm(); } }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this category? All items inside will be lost.')) {
      deleteMutation.mutate(
        { id },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListMenuCategoriesQueryKey() }) }
      );
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Menu Categories</h2>
        {!isAdding && (
          <button onClick={() => setIsAdding(true)} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-primary/90">
            <Plus size={16} /> Add Category
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Category' : 'New Category'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order (number)</label>
                <input type="number" value={formData.sortOrder} onChange={e => setFormData({...formData, sortOrder: parseInt(e.target.value) || 0})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none h-20 resize-none"></textarea>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={resetForm} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
                {editingId ? 'Update' : 'Create'} Category
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 font-semibold text-gray-600">Order</th>
              <th className="px-6 py-3 font-semibold text-gray-600">Name</th>
              <th className="px-6 py-3 font-semibold text-gray-600">Items</th>
              <th className="px-6 py-3 font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.sort((a,b) => a.sortOrder - b.sortOrder).map(cat => (
              <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-gray-500 font-mono">{cat.sortOrder}</td>
                <td className="px-6 py-4 font-medium text-gray-900">{cat.name}</td>
                <td className="px-6 py-4 text-gray-500">{cat.items?.length || 0}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(cat)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-md transition-colors mr-2"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-md transition-colors"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr><td colSpan={4} className="px-6 py-8 text-center text-gray-500">No categories found. Create one above.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MenuItemsTab() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading: itemsLoading } = useListMenuItems();
  const { data: categories = [], isLoading: catsLoading } = useListMenuCategories();
  
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  const deleteMutation = useDeleteMenuItem();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ 
    categoryId: 0, name: '', description: '', priceLkr: 0, 
    available: true, isPopular: false, sortOrder: 0 
  });
  const [isAdding, setIsAdding] = useState(false);
  const [filterCat, setFilterCat] = useState<number | 'all'>('all');

  const resetForm = () => {
    setFormData({ categoryId: categories[0]?.id || 0, name: '', description: '', priceLkr: 0, available: true, isPopular: false, sortOrder: 0 });
    setEditingId(null);
    setIsAdding(false);
  };

  const handleEdit = (item: any) => {
    setFormData({
      categoryId: item.categoryId,
      name: item.name,
      description: item.description || '',
      priceLkr: item.priceLkr,
      available: item.available,
      isPopular: item.isPopular || false,
      sortOrder: item.sortOrder || 0
    });
    setEditingId(item.id);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.categoryId === 0) return alert('Please select a category');
    
    if (editingId) {
      updateMutation.mutate(
        { id: editingId, data: formData },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListMenuItemsQueryKey() }); resetForm(); } }
      );
    } else {
      createMutation.mutate(
        { data: formData },
        { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListMenuItemsQueryKey() }); resetForm(); } }
      );
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Delete this menu item?')) {
      deleteMutation.mutate(
        { id },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListMenuItemsQueryKey() }) }
      );
    }
  };

  const handleToggleAvailable = (item: any) => {
    updateMutation.mutate(
      { id: item.id, data: { available: !item.available } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListMenuItemsQueryKey() }) }
    );
  };

  if (itemsLoading || catsLoading) return <div>Loading...</div>;

  const filteredItems = filterCat === 'all' ? items : items.filter(i => i.categoryId === filterCat);

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-8 gap-4">
        <h2 className="text-2xl font-bold text-gray-900">Menu Items</h2>
        <div className="flex gap-4 items-center">
          <select 
            value={filterCat} 
            onChange={(e) => setFilterCat(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {!isAdding && (
            <button onClick={() => { setIsAdding(true); setFormData(prev => ({...prev, categoryId: categories[0]?.id || 0})); }} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-primary/90 whitespace-nowrap">
              <Plus size={16} /> Add Item
            </button>
          )}
        </div>
      </div>

      {categories.length === 0 && (
        <div className="bg-orange-50 text-orange-800 p-4 rounded-lg mb-6 border border-orange-200 text-sm">
          Please create a Menu Category first before adding items.
        </div>
      )}

      {isAdding && categories.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mb-8">
          <h3 className="text-lg font-bold mb-4">{editingId ? 'Edit Item' : 'New Menu Item'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (LKR)</label>
                <input required type="number" value={formData.priceLkr} onChange={e => setFormData({...formData, priceLkr: parseInt(e.target.value) || 0})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select required value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: parseInt(e.target.value)})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white">
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input type="number" value={formData.sortOrder} onChange={e => setFormData({...formData, sortOrder: parseInt(e.target.value) || 0})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm h-20 resize-none"></textarea>
            </div>

            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData.available} onChange={e => setFormData({...formData, available: e.target.checked})} className="w-4 h-4 rounded text-primary focus:ring-primary" />
                <span className="text-sm font-medium text-gray-700">Available</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData.isPopular} onChange={e => setFormData({...formData, isPopular: e.target.checked})} className="w-4 h-4 rounded text-accent focus:ring-accent" />
                <span className="text-sm font-medium text-gray-700 text-accent">Mark as Popular</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={resetForm} className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
              <button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50">
                {editingId ? 'Update' : 'Create'} Item
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 font-semibold text-gray-600">Name</th>
              <th className="px-6 py-3 font-semibold text-gray-600">Category</th>
              <th className="px-6 py-3 font-semibold text-gray-600">Price</th>
              <th className="px-6 py-3 font-semibold text-gray-600">Status</th>
              <th className="px-6 py-3 font-semibold text-gray-600 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredItems.map(item => (
              <tr key={item.id} className={`transition-colors ${item.available ? 'hover:bg-gray-50' : 'bg-gray-50/50'}`}>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{item.name}</div>
                  {item.isPopular && <span className="text-[10px] uppercase font-bold text-accent mt-1 block">Popular</span>}
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {categories.find(c => c.id === item.categoryId)?.name || 'Unknown'}
                </td>
                <td className="px-6 py-4 font-medium">Rs. {item.priceLkr.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => handleToggleAvailable(item)}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${item.available ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                  >
                    {item.available ? 'Available' : 'Unavailable'}
                  </button>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEdit(item)} className="text-blue-600 hover:bg-blue-50 p-2 rounded-md transition-colors mr-2"><Edit2 size={16} /></button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:bg-red-50 p-2 rounded-md transition-colors"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
            {filteredItems.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">No items found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsTab() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useGetSiteSettings();
  const updateMutation = useUpdateSiteSettings();

  const [formData, setFormData] = useState({
    tagline: '', phone: '', email: '', address: '', openingHours: '',
    facebookUrl: '', instagramUrl: '', twitterUrl: '', tiktokUrl: '', whatsappNumber: ''
  });

  const initializedRef = useRef(false);

  useEffect(() => {
    if (settings && !initializedRef.current) {
      setFormData({
        tagline: settings.tagline || '',
        phone: settings.phone || '',
        email: settings.email || '',
        address: settings.address || '',
        openingHours: settings.openingHours || '',
        facebookUrl: settings.facebookUrl || '',
        instagramUrl: settings.instagramUrl || '',
        twitterUrl: settings.twitterUrl || '',
        tiktokUrl: settings.tiktokUrl || '',
        whatsappNumber: settings.whatsappNumber || ''
      });
      initializedRef.current = true;
    }
  }, [settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(
      { data: formData },
      { 
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSiteSettingsQueryKey() });
          alert('Settings saved successfully');
        }
      }
    );
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-8">Site Settings</h2>
      
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">General Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tagline / Hero Text</label>
              <textarea name="tagline" value={formData.tagline} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm h-20 resize-none focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input name="phone" type="text" value={formData.phone} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input name="email" type="email" value={formData.email} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Physical Address</label>
              <input name="address" type="text" value={formData.address} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Opening Hours</label>
              <textarea name="openingHours" value={formData.openingHours} onChange={handleChange} placeholder="e.g. Mon-Sun: 7:00 AM - 10:00 PM" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm h-20 resize-none focus:ring-2 focus:ring-primary outline-none" />
            </div>
          </div>
        </div>

        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Social Links</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Instagram URL</label>
              <input name="instagramUrl" type="url" value={formData.instagramUrl} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
              <input name="facebookUrl" type="url" value={formData.facebookUrl} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">TikTok URL</label>
              <input name="tiktokUrl" type="url" value={formData.tiktokUrl} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Number (with country code)</label>
              <input name="whatsappNumber" type="text" placeholder="e.g. +94771234567" value={formData.whatsappNumber} onChange={handleChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-gray-50 flex justify-end">
          <button type="submit" disabled={updateMutation.isPending} className="px-6 py-3 text-sm font-bold bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 transition-colors">
            {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
