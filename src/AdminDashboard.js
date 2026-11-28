import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from './config';
import { resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from './App';
import { useToast } from './context/ToastContext';

const CATEGORY_OPTIONS = {
  Bedsheets: ['Summer Bedsheets', 'Winter Bedsheets', 'Kids Bedsheets', 'Traditional Bedsheets'],
  'AC Comforters': ['Soyabean Comforter', 'Tensil Silk Comforter', 'Solid Pastel Comforter', 'Embroidered Comforter'],
  'Bathroom Accessories': ['Bath Robes', 'Turby Towels', 'Towels'],
  Blankets: ['Plush Fur Blanket', 'Winter Quilt'],
  'Chair Covers': ['Elegant Chair Covers', 'Dining Covers']
};

const EMPTY_PRODUCT = {
  name: '',
  sku: '',
  category: 'Bedsheets',
  sub_category: 'Summer Bedsheets',
  base_price: '',
  original_price: '',
  stock_quantity: 10,
  is_new_arrival: true,
  material: '',
  craft_origin: '',
  care_instructions: '',
  description: '',
  colors: '',
  highlights: '',
  whats_included: '',
  perfect_for: '',
  image_url: '',
  gallery_images: [],
  video_url: ''
};

const toEditableList = (val, separator = '\n') => {
  if (Array.isArray(val)) return val.join(separator);
  if (typeof val === 'string' && val.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.join(separator);
    } catch (_) {
      // fall through
    }
  }
  return val || '';
};

const toEditableGallery = (val) => {
  if (Array.isArray(val)) return val.map((u) => resolveImageUrl(u)).filter(Boolean);
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed.map((u) => resolveImageUrl(u)).filter(Boolean);
    } catch (_) {
      return val.split(',').map((s) => resolveImageUrl(s.trim())).filter(Boolean);
    }
  }
  return [];
};

const parseListField = (val, delimiterRegex) =>
  Array.isArray(val)
    ? val.map((item) => String(item).trim()).filter(Boolean)
    : String(val || '')
      .split(delimiterRegex)
      .map((item) => item.trim())
      .filter(Boolean);

const handleThumbError = (e) => {
  if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
  }
};

export default function AdminDashboard({ activeTab = 'products', setActiveTab }) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSubTab, setCurrentSubTab] = useState('inventory');
  const [statusMsg, setStatusMsg] = useState('');
  const [newProduct, setNewProduct] = useState(EMPTY_PRODUCT);

  const fetchData = async () => {
    setLoading(true);
    try {
      const prodRes = await axios.get(`${API_BASE_URL}/api/products`);
      const prodData = Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data.products || []);
      setProducts(prodData);

      const orderRes = await axios.get(`${API_BASE_URL}/api/admin/orders`);
      const orderData = Array.isArray(orderRes.data) ? orderRes.data : (orderRes.data.orders || []);
      setOrders(orderData);
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const uploadSingleFile = async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const token = localStorage.getItem('studio_token');
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const res = await fetch(`${API_BASE_URL}/api/admin/upload-image`, {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || data.error || 'Image upload failed');

    const uploadedUrl = data.url || data.imageUrl || data.path;
    if (!uploadedUrl) throw new Error('Backend did not return an image URL');
    return resolveImageUrl(uploadedUrl);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      const uploadedUrl = await uploadSingleFile(file);
      setNewProduct((prev) => ({
        ...prev,
        image_url: uploadedUrl
      }));
      showToast('Image uploaded!', 'success');
    } catch (err) {
      console.error('Upload error:', err);
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      setUploadingGallery(true);
      const uploadedUrls = [];
      for (const file of files) {
        const url = await uploadSingleFile(file);
        uploadedUrls.push(url);
      }
      setNewProduct((prev) => ({
        ...prev,
        gallery_images: [...(prev.gallery_images || []), ...uploadedUrls]
      }));
      showToast(`${uploadedUrls.length} gallery image(s) uploaded!`, 'success');
    } catch (err) {
      console.error('Gallery upload error:', err);
      showToast(err.message || 'Gallery upload failed', 'error');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleRemoveGalleryImage = (indexToRemove) => {
    setNewProduct((prev) => ({
      ...prev,
      gallery_images: (prev.gallery_images || []).filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleCategoryChange = (selectedCategory) => {
    const defaultSub = CATEGORY_OPTIONS[selectedCategory]?.[0] || '';
    setNewProduct({
      ...newProduct,
      category: selectedCategory,
      sub_category: defaultSub
    });
  };

  const handleStartEdit = (product) => {
    const cat = CATEGORY_OPTIONS[product.category] ? product.category : 'Bedsheets';
    const sub = CATEGORY_OPTIONS[cat].includes(product.sub_category)
      ? product.sub_category
      : CATEGORY_OPTIONS[cat][0];

    setEditingProductId(product.product_id);
    setNewProduct({
      name: product.name || '',
      sku: product.sku || '',
      category: cat,
      sub_category: sub,
      base_price: product.base_price ?? '',
      original_price: product.original_price ?? '',
      stock_quantity: product.stock_quantity ?? 10,
      is_new_arrival: Boolean(product.is_new_arrival),
      material: product.material || '',
      craft_origin: product.craft_origin || '',
      care_instructions: product.care_instructions || '',
      description: product.description || '',
      colors: toEditableList(product.colors, ', '),
      highlights: toEditableList(product.highlights, '\n'),
      whats_included: toEditableList(product.whats_included, '\n'),
      perfect_for: toEditableList(product.perfect_for, '\n'),
      image_url: product.image_url ? resolveImageUrl(product.image_url) : '',
      gallery_images: toEditableGallery(product.gallery_images),
      video_url: product.video_url || ''
    });
    setStatusMsg('');
    setCurrentSubTab('add');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setNewProduct(EMPTY_PRODUCT);
    setCurrentSubTab('inventory');
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setStatusMsg('');

    const payload = {
      ...newProduct,
      sku: newProduct.sku || `SKU-${Date.now()}`,
      base_price: parseFloat(newProduct.base_price),
      original_price: newProduct.original_price !== '' ? parseFloat(newProduct.original_price) : null,
      stock_quantity: parseInt(newProduct.stock_quantity, 10) || 0,
      colors: parseListField(newProduct.colors, /[\r\n,]+/),
      highlights: parseListField(newProduct.highlights, /\r?\n+/),
      whats_included: parseListField(newProduct.whats_included, /\r?\n+/),
      perfect_for: parseListField(newProduct.perfect_for, /\r?\n+/),
      gallery_images: (newProduct.gallery_images || []).filter(Boolean)
    };

    try {
      const token = localStorage.getItem('studio_token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      if (editingProductId) {
        await axios.put(`${API_BASE_URL}/api/admin/products/${editingProductId}`, payload, config);
        setStatusMsg(`Updated "${newProduct.name}" on storefront.`);
        showToast(`Updated "${newProduct.name}"`, 'success');
      } else {
        await axios.post(`${API_BASE_URL}/api/admin/products`, payload, config);
        setStatusMsg('New product published to storefront.');
        showToast('Product saved!', 'success');
      }

      setEditingProductId(null);
      setNewProduct(EMPTY_PRODUCT);
      setCurrentSubTab('inventory');
      fetchData();
    } catch (err) {
      console.error('Failed to save product:', err);
      showToast(
        editingProductId ? 'Error updating product. Check backend logs.' : 'Error adding product. Check backend logs.',
        'error'
      );
    }
  };

  const handleDeleteProduct = async (productId, productName) => {
    const confirmed = window.confirm(`Remove "${productName}" permanently from the catalog?`);
    if (!confirmed) return;

    try {
      const token = localStorage.getItem('studio_token');
      await axios.delete(`${API_BASE_URL}/api/products/${productId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      setProducts((prev) => prev.filter((p) => p.product_id !== productId));
      if (editingProductId === productId) {
        setEditingProductId(null);
        setNewProduct(EMPTY_PRODUCT);
      }
      showToast(`Removed "${productName}"`, 'info');
    } catch (err) {
      console.error('Failed to delete product:', err);
      showToast('Could not delete product.', 'error');
    }
  };

  const selling = parseFloat(newProduct.base_price);
  const mrp = parseFloat(newProduct.original_price);
  const discountPreview =
    mrp > selling && selling > 0 ? Math.round(((mrp - selling) / mrp) * 100) : null;

  const inputStyle = {
    width: '100%',
    padding: '12px 14px',
    backgroundColor: '#FFF',
    border: '1px solid #DFD8CC',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#2C2A29',
    outline: 'none',
    boxSizing: 'border-box'
  };

  const textareaStyle = {
    ...inputStyle,
    minHeight: '84px',
    resize: 'vertical',
    fontFamily: 'inherit',
    lineHeight: 1.5
  };

  const labelStyle = {
    display: 'block',
    fontSize: '10px',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    color: '#6B655E',
    marginBottom: '6px'
  };

  const currentView = activeTab;

  return (
    <div style={{ maxWidth: '1200px' }}>
      {statusMsg && (
        <div
          style={{
            padding: '12px 18px',
            backgroundColor: '#F2EDE4',
            border: '1px solid #2C2A29',
            borderRadius: '8px',
            fontSize: '13px',
            marginBottom: '24px'
          }}
        >
          {statusMsg}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {currentView === 'overview' && (
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 400, marginBottom: '28px' }}>Studio Overview</h1>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            <div style={{ backgroundColor: '#F2EDE4', padding: '28px', borderRadius: '14px', border: '1px solid #DFD8CC' }}>
              <span style={labelStyle}>Active Catalog Pieces</span>
              <div style={{ fontSize: '32px', marginTop: '8px' }}>{products.length}</div>
            </div>
            <div style={{ backgroundColor: '#F2EDE4', padding: '28px', borderRadius: '14px', border: '1px solid #DFD8CC' }}>
              <span style={labelStyle}>Total Orders Received</span>
              <div style={{ fontSize: '32px', marginTop: '8px' }}>{orders.length}</div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS & CATALOG TAB */}
      {currentView === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
            <h1 style={{ fontSize: '28px', fontWeight: 400, margin: 0 }}>Products &amp; Catalog</h1>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setNewProduct(EMPTY_PRODUCT);
                  setCurrentSubTab('inventory');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: currentSubTab === 'inventory' ? '#1A1A1A' : 'transparent',
                  color: currentSubTab === 'inventory' ? '#FAF8F5' : '#1A1A1A',
                  border: '1px solid #1A1A1A',
                  borderRadius: '999px',
                  fontSize: '11px',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                View Inventory ({products.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProductId(null);
                  setNewProduct(EMPTY_PRODUCT);
                  setCurrentSubTab('add');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: currentSubTab === 'add' && !editingProductId ? '#1A1A1A' : 'transparent',
                  color: currentSubTab === 'add' && !editingProductId ? '#FAF8F5' : '#1A1A1A',
                  border: '1px solid #1A1A1A',
                  borderRadius: '999px',
                  fontSize: '11px',
                  letterSpacing: '1.5px',
                  textTransform: 'uppercase',
                  cursor: 'pointer'
                }}
              >
                + Add New Product
              </button>
            </div>
          </div>

          {currentSubTab === 'add' ? (
            <form
              onSubmit={handleSaveProduct}
              style={{
                backgroundColor: '#F2EDE4',
                padding: '36px',
                borderRadius: '16px',
                border: '1px solid #DFD8CC'
              }}
            >
              <h3 style={{ fontSize: '16px', fontWeight: 400, letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: 0, marginBottom: '24px' }}>
                {editingProductId ? `Edit Product (#${editingProductId})` : 'Add New Storefront Product'}
              </h3>

              {/* Row 1: Name, Category, Sub-Category */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Product Name *</label>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="e.g. Tuckin Embroidered Comforter"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Category *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    style={inputStyle}
                  >
                    {Object.keys(CATEGORY_OPTIONS).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Sub-Category</label>
                  <select
                    value={newProduct.sub_category}
                    onChange={(e) => setNewProduct({ ...newProduct, sub_category: e.target.value })}
                    style={inputStyle}
                  >
                    {(CATEGORY_OPTIONS[newProduct.category] || []).map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Selling Price, MRP (Original Price), Stock Qty */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newProduct.base_price}
                    onChange={(e) => setNewProduct({ ...newProduct, base_price: e.target.value })}
                    placeholder="2350"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>
                    Original MRP (₹){' '}
                    {discountPreview && (
                      <span style={{ color: '#C62828', fontWeight: 600 }}>(-{discountPreview}% OFF)</span>
                    )}
                  </label>
                  <input
                    type="number"
                    value={newProduct.original_price}
                    onChange={(e) => setNewProduct({ ...newProduct, original_price: e.target.value })}
                    placeholder="4240 (Optional for discount badge)"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Stock Qty (0 = Out of Stock)</label>
                  <input
                    type="number"
                    value={newProduct.stock_quantity}
                    onChange={(e) => setNewProduct({ ...newProduct, stock_quantity: e.target.value })}
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Row 3: Material, Craft Origin, SKU */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Material &amp; Fabric</label>
                  <input
                    type="text"
                    value={newProduct.material}
                    onChange={(e) => setNewProduct({ ...newProduct, material: e.target.value })}
                    placeholder="e.g. 100% Organic Soyabean Fiber"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Craft Origin / Collection</label>
                  <input
                    type="text"
                    value={newProduct.craft_origin}
                    onChange={(e) => setNewProduct({ ...newProduct, craft_origin: e.target.value })}
                    placeholder="e.g. Bilberry Luxury Edition"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>SKU Code</label>
                  <input
                    type="text"
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
                    placeholder="Auto-generated if blank"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Row 4: Primary Image + Gallery Images + Video URL */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Primary Product Image URL *</label>
                  <input
                    type="text"
                    value={newProduct.image_url || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    style={inputStyle}
                  />
                  <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      style={{ fontSize: '12px' }}
                    />
                    {uploading && <span style={{ fontSize: '12px', color: '#6B655E' }}>Uploading...</span>}
                  </div>
                  {newProduct.image_url && (
                    <img
                      src={resolveImageUrl(newProduct.image_url)}
                      alt="Product preview"
                      onError={handleThumbError}
                      style={{
                        width: '90px',
                        height: '90px',
                        objectFit: 'cover',
                        marginTop: '10px',
                        borderRadius: '8px',
                        border: '1px solid #DFD8CC'
                      }}
                    />
                  )}
                </div>

                <div>
                  <label style={labelStyle}>Additional Gallery Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleGalleryUpload}
                    disabled={uploadingGallery}
                    style={{ fontSize: '12px' }}
                  />
                  {uploadingGallery && (
                    <div style={{ fontSize: '12px', color: '#6B655E', marginTop: '6px' }}>
                      Uploading gallery images...
                    </div>
                  )}
                  {(newProduct.gallery_images || []).length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                      {newProduct.gallery_images.map((imgUrl, idx) => (
                        <div key={`${imgUrl}-${idx}`} style={{ position: 'relative' }}>
                          <img
                            src={resolveImageUrl(imgUrl)}
                            alt={`Gallery ${idx + 1}`}
                            onError={handleThumbError}
                            style={{
                              width: '64px',
                              height: '64px',
                              objectFit: 'cover',
                              borderRadius: '6px',
                              border: '1px solid #DFD8CC'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            aria-label="Remove gallery image"
                            style={{
                              position: 'absolute',
                              top: '-6px',
                              right: '-6px',
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              border: 'none',
                              backgroundColor: '#1A1A1A',
                              color: '#FFF',
                              fontSize: '11px',
                              lineHeight: 1,
                              cursor: 'pointer'
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>Reel / Video URL (Optional)</label>
                  <input
                    type="text"
                    value={newProduct.video_url || ''}
                    onChange={(e) => setNewProduct({ ...newProduct, video_url: e.target.value })}
                    placeholder="https://...mp4 (For Shop From Video)"
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Row 5: Description & Care Instructions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Product Description</label>
                  <textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    placeholder="Describe craftsmanship, comfort, weave, and styling..."
                    style={textareaStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Care Instructions</label>
                  <textarea
                    value={newProduct.care_instructions}
                    onChange={(e) => setNewProduct({ ...newProduct, care_instructions: e.target.value })}
                    placeholder="e.g. Gentle machine wash cold with mild detergent. Do not bleach."
                    style={textareaStyle}
                  />
                </div>
              </div>

              {/* Row 6: Available Colors & Product Highlights */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={labelStyle}>Available Colour Combinations (Comma-separated)</label>
                  <textarea
                    value={newProduct.colors}
                    onChange={(e) => setNewProduct({ ...newProduct, colors: e.target.value })}
                    placeholder="e.g. Ivory & Porcelain Blue, Silver Grey & Slate Blue, Taupe & Dusty Rose"
                    style={textareaStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Product Highlights (One per line)</label>
                  <textarea
                    value={newProduct.highlights}
                    onChange={(e) => setNewProduct({ ...newProduct, highlights: e.target.value })}
                    placeholder={'Soft, breathable weave with refined finishing\nSkin-friendly surface for year-round comfort'}
                    style={textareaStyle}
                  />
                </div>
              </div>

              {/* Row 7: What's Included & Perfect For */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <label style={labelStyle}>What's Included (One item per line)</label>
                  <textarea
                    value={newProduct.whats_included}
                    onChange={(e) => setNewProduct({ ...newProduct, whats_included: e.target.value })}
                    placeholder={'1 Bedsheet\n2 Matching Pillow Covers'}
                    style={textareaStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Perfect For (One item per line)</label>
                  <textarea
                    value={newProduct.perfect_for}
                    onChange={(e) => setNewProduct({ ...newProduct, perfect_for: e.target.value })}
                    placeholder={'Wedding and anniversary gifting\nHome makeovers and housewarmings'}
                    style={textareaStyle}
                  />
                </div>
              </div>

              {/* Row 8: New Arrival Checkbox */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#2C2A29', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={newProduct.is_new_arrival}
                    onChange={(e) => setNewProduct({ ...newProduct, is_new_arrival: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: '#1A1A1A' }}
                  />
                  Feature in &quot;New Arrivals&quot; section on Homepage
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button
                  type="submit"
                  disabled={uploading || uploadingGallery}
                  style={{
                    padding: '14px 32px',
                    backgroundColor: '#1A1A1A',
                    color: '#FAF8F5',
                    border: 'none',
                    borderRadius: '999px',
                    fontSize: '11px',
                    letterSpacing: '1.8px',
                    textTransform: 'uppercase',
                    cursor: uploading || uploadingGallery ? 'not-allowed' : 'pointer',
                    opacity: uploading || uploadingGallery ? 0.6 : 1
                  }}
                >
                  {editingProductId ? 'Update Product' : 'Publish to Storefront'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    padding: '14px 28px',
                    backgroundColor: 'transparent',
                    color: '#1A1A1A',
                    border: '1px solid #1A1A1A',
                    borderRadius: '999px',
                    fontSize: '11px',
                    letterSpacing: '1.8px',
                    textTransform: 'uppercase',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div style={{ backgroundColor: '#FFF', border: '1px solid #DFD8CC', borderRadius: '14px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F2EDE4', borderBottom: '1px solid #DFD8CC', fontSize: '11px', letterSpacing: '1.5px', textTransform: 'uppercase', color: '#6B655E' }}>
                    <th style={{ padding: '16px' }}>ID</th>
                    <th style={{ padding: '16px' }}>Image</th>
                    <th style={{ padding: '16px' }}>Product</th>
                    <th style={{ padding: '16px' }}>Category</th>
                    <th style={{ padding: '16px' }}>Price / MRP</th>
                    <th style={{ padding: '16px' }}>Stock</th>
                    <th style={{ padding: '16px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan="7" style={{ padding: '24px', textAlign: 'center' }}>Loading catalog...</td></tr>
                  ) : products.length === 0 ? (
                    <tr><td colSpan="7" style={{ padding: '24px', textAlign: 'center', color: '#6B655E' }}>No products found.</td></tr>
                  ) : (
                    products.map((prod) => {
                      const sellingVal = Number(prod.base_price || 0);
                      const mrpVal = Number(prod.original_price || 0);
                      const hasDiscount = mrpVal > sellingVal && sellingVal > 0;
                      const stockVal = Number(prod.stock_quantity ?? 0);
                      const thumbSrc = resolveImageUrl(
                        prod.image_url || toEditableGallery(prod.gallery_images)[0] || ''
                      );

                      return (
                        <tr key={prod.product_id} style={{ borderBottom: '1px solid #F0ECE1', fontSize: '14px' }}>
                          <td style={{ padding: '16px', color: '#6B655E' }}>#{prod.product_id}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <img
                              src={thumbSrc}
                              alt={prod.name}
                              onError={handleThumbError}
                              style={{
                                width: '48px',
                                height: '48px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #EAE4DC',
                                backgroundColor: '#F6F1EB',
                                display: 'block'
                              }}
                            />
                          </td>
                          <td style={{ padding: '16px', fontWeight: 500 }}>
                            {prod.name}
                            {prod.is_new_arrival && (
                              <span
                                style={{
                                  marginLeft: '8px',
                                  fontSize: '10px',
                                  padding: '2px 7px',
                                  borderRadius: '999px',
                                  backgroundColor: '#F2EDE4',
                                  color: '#2C2A29',
                                  fontWeight: 600
                                }}
                              >
                                New
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '16px', color: '#4A4744', fontSize: '13px' }}>
                            {prod.category}
                            {prod.sub_category ? ` • ${prod.sub_category}` : ''}
                          </td>
                          <td style={{ padding: '16px', fontSize: '13px' }}>
                            <span style={{ fontWeight: 600, color: hasDiscount ? '#D9383A' : '#1A1A1A' }}>
                              Rs. {sellingVal.toLocaleString('en-IN')}
                            </span>
                            {hasDiscount && (
                              <span style={{ marginLeft: '6px', textDecoration: 'line-through', color: '#8E8A84', fontSize: '12px' }}>
                                Rs. {mrpVal.toLocaleString('en-IN')}
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '16px', fontSize: '13px', color: stockVal > 0 ? '#2E7D32' : '#C62828', fontWeight: 500 }}>
                            {stockVal > 0 ? `${stockVal} in stock` : 'Out of stock'}
                          </td>
                          <td style={{ padding: '16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(prod)}
                                title={`Edit ${prod.name}`}
                                aria-label={`Edit ${prod.name}`}
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '50%',
                                  border: '1px solid #DFD8CC',
                                  backgroundColor: '#FFFFFF',
                                  color: '#1A1A1A',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  transition: 'background-color 0.15s ease, border-color 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#F2EDE4';
                                  e.currentTarget.style.borderColor = '#1A1A1A';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                                  e.currentTarget.style.borderColor = '#DFD8CC';
                                }}
                              >
                                {/* Pencil / Edit Icon */}
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod.product_id, prod.name)}
                                title={`Delete ${prod.name}`}
                                aria-label={`Delete ${prod.name}`}
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '50%',
                                  border: '1px solid #F3D1D1',
                                  backgroundColor: '#FFFFFF',
                                  color: '#C62828',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  transition: 'background-color 0.15s ease, border-color 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FEF2F2';
                                  e.currentTarget.style.borderColor = '#C62828';
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                                  e.currentTarget.style.borderColor = '#F3D1D1';
                                }}
                              >
                                {/* Trash / Delete Icon */}
                                <svg
                                  width="15"
                                  height="15"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.9"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="3 6 5 6 21 6" />
                                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                  <path d="M10 11v6" />
                                  <path d="M14 11v6" />
                                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ORDERS TAB */}
      {currentView === 'orders' && (
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 400, marginBottom: '28px' }}>Customer Orders</h1>
          <div style={{ backgroundColor: '#FFF', border: '1px solid #DFD8CC', borderRadius: '14px', padding: '24px' }}>
            {loading ? (
              <p style={{ color: '#6B655E', margin: 0 }}>Loading orders...</p>
            ) : orders.length === 0 ? (
              <p style={{ color: '#6B655E', margin: 0 }}>No orders received yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #DFD8CC', color: '#6B655E', textTransform: 'uppercase', fontSize: '11px' }}>
                    <th style={{ padding: '12px' }}>Order ID</th>
                    <th style={{ padding: '12px' }}>Customer</th>
                    <th style={{ padding: '12px' }}>Total</th>
                    <th style={{ padding: '12px' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((ord, idx) => (
                    <tr key={ord.order_id || ord.id || idx} style={{ borderBottom: '1px solid #F0ECE1' }}>
                      <td style={{ padding: '12px' }}>#{ord.order_id || ord.id || idx + 1}</td>
                      <td style={{ padding: '12px' }}>{ord.customer_name || ord.email || 'Customer'}</td>
                      <td style={{ padding: '12px', fontWeight: 600 }}>
                        Rs. {Number(ord.total_amount || ord.total || 0).toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px' }}>{ord.status || 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}