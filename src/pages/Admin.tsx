import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { RichTextEditor } from '../components/RichTextEditor';
import { ImageUploader } from '../components/ImageUploader';
import { EXPERIENCE_CATEGORIES, PROJECT_TYPES } from '../lib/constants';
import { supabase } from '../lib/supabase';
import { formatHtmlForDisplay, normalizeToLineBreakHtml } from '../lib/html';

type Section = 'home' | 'products' | 'career' | 'other-things' | 'fine-arts' | 'photography';

const normalizeUrl = (url?: string | null) => {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const moveItem = <T,>(items: T[], from: number, to: number) => {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

const formatIdList = (ids: Array<string | number>) =>
  ids
    .map((id) => (typeof id === 'string' ? `"${id}"` : id))
    .join(',');

export function Admin() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [saveMessage, setSaveMessage] = useState('');
  const [userId, setUserId] = useState<string | null>(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  useEffect(() => {
    let mounted = true;
    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (mounted) {
        setUserId(data.user?.id ?? null);
      }
    };

    loadUser();
    return () => {
      mounted = false;
    };
  }, []);

  const showSaveMessage = () => {
    setSaveMessage('Saved successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
    const now = new Date().toISOString();
    localStorage.setItem('admin_last_updated', now);
    window.dispatchEvent(new Event('admin-last-updated'));
  };

  return (
    <div className="min-h-screen bg-gray-200">
      <header className="bg-white border-b-2 border-black">
        <div className="max-w-full px-4 py-2 flex items-center justify-between">
          <h1 className="font-mono text-sm">ADMIN PANEL v1.0</h1>
          <div className="flex items-center gap-3">
            {userId ? (
              <span className="text-[11px] font-mono text-gray-600">UUID: {userId}</span>
            ) : null}
            <button
              onClick={handleLogout}
              className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
            >
              LOGOUT
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-full px-4 py-4">
        <div className="flex gap-4">
          <aside className="w-48 flex-shrink-0">
            <div className="bg-white border-2 border-gray-400">
              <div className="bg-gray-300 border-b border-gray-400 px-2 py-1">
                <span className="font-mono text-xs">SECTIONS</span>
              </div>
              <div className="p-1">
                {[
                  { id: 'home', label: 'HOME' },
                  { id: 'products', label: 'PRODUCTS' },
                  { id: 'career', label: 'CAREER' },
                  { id: 'other-things', label: 'OTHER THINGS' },
                  { id: 'fine-arts', label: 'FINE ARTS' },
                  { id: 'photography', label: 'PHOTOGRAPHY' },
                ].map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id as Section)}
                    className={`w-full text-left px-2 py-1 text-xs font-mono mb-1 border ${
                      activeSection === section.id
                        ? 'bg-black text-white border-black'
                        : 'bg-gray-100 border-gray-400 hover:bg-gray-200'
                    }`}
                  >
                    {section.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1">
            {saveMessage && (
              <div className="mb-3 bg-green-100 border border-green-600 px-3 py-2 text-xs font-mono">
                {saveMessage}
              </div>
            )}

            {activeSection === 'home' && <HomeEditor onSave={showSaveMessage} />}
            {activeSection === 'products' && <ProductsEditor onSave={showSaveMessage} />}
            {activeSection === 'career' && <CareerEditor onSave={showSaveMessage} />}
            {activeSection === 'other-things' && <OtherThingsEditor onSave={showSaveMessage} />}
            {activeSection === 'fine-arts' && <FineArtsEditor onSave={showSaveMessage} />}
            {activeSection === 'photography' && <PhotographyEditor onSave={showSaveMessage} />}
          </main>
        </div>
      </div>
    </div>
  );
}

// Home Editor Component
function HomeEditor({ onSave }: { onSave: () => void }) {
  const [bio, setBio] = useState({ title: '', description: '' });
  const [work, setWork] = useState<string[]>(['']);
  const [education, setEducation] = useState<Array<{ degree: string; school: string; year: string; description: string }>>([
    { degree: '', school: '', year: '', description: '' }
  ]);
  const [homeId, setHomeId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('home')
        .select('id,bio_title,bio_description,work,education')
        .limit(1)
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }
      if (data) {
        setHomeId((data as any).id ?? null);
        setBio({
          title: (data as any).bio_title ?? '',
          description: (data as any).bio_description ?? ''
        });
        setWork(Array.isArray((data as any).work) ? (data as any).work : ['']);
        setEducation(
          Array.isArray((data as any).education)
            ? (data as any).education
            : [{ degree: '', school: '', year: '', description: '' }]
        );
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    const payload = {
      bio_title: bio.title,
      bio_description: bio.description,
      work,
      education: education.map((item) => ({
        ...item,
        description: normalizeToLineBreakHtml(item.description)
      }))
    };

    if (homeId) {
      const { error } = await supabase.from('home').update(payload).eq('id', homeId);
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    } else {
      const { data, error } = await supabase.from('home').insert([payload]).select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      setHomeId((data ?? [])[0]?.id ?? null);
    }

    setSaving(false);
    onSave();
  };

  const addWork = () => setWork([...work, '']);
  const removeWork = (index: number) => setWork(work.filter((_, i) => i !== index));
  const moveWork = (from: number, to: number) => setWork(moveItem(work, from, to));
  const updateWork = (index: number, value: string) => {
    const updated = [...work];
    updated[index] = value;
    setWork(updated);
  };

  const addEducation = () => setEducation([...education, { degree: '', school: '', year: '', description: '' }]);
  const removeEducation = (index: number) => setEducation(education.filter((_, i) => i !== index));
  const updateEducation = (index: number, field: string, value: string) => {
    const updated = [...education];
    updated[index] = { ...updated[index], [field]: value };
    setEducation(updated);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3">
        <span className="font-mono text-xs">HOME PAGE EDITOR</span>
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      {/* BIO SECTION */}
      <div className="mb-4 border-2 border-gray-400 p-2">
        <div className="bg-gray-200 border-b border-gray-400 px-2 py-1 mb-2 -m-2 mb-2">
          <span className="font-mono text-xs">BIO</span>
        </div>
        <div className="mb-2">
          <label className="block text-xs font-mono mb-1">TITLE:</label>
          <input
            type="text"
            value={bio.title}
            onChange={(e) => setBio({ ...bio, title: e.target.value })}
            placeholder="Bio title"
            className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
          <RichTextEditor
            value={bio.description}
            onChange={(value) => setBio({ ...bio, description: value })}
            placeholder="Bio description..."
            rows={6}
          />
        </div>
      </div>

      {/* CURRENT & RECENT WORK SECTION */}
      <div className="mb-4 border-2 border-gray-400 p-2">
        <div className="bg-gray-200 border-b border-gray-400 px-2 py-1 mb-2 -m-2 mb-2 flex items-center justify-between">
          <span className="font-mono text-xs">CURRENT & RECENT WORK</span>
          <button
            onClick={addWork}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
          >
            [+] ADD
          </button>
        </div>
        <div className="space-y-2">
          {work.map((item, index) => (
            <div key={index} className="border border-gray-400 p-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono">ITEM #{index + 1}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => moveWork(index, index - 1)}
                    className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                    disabled={index === 0}
                  >
                    UP
                  </button>
                  <button
                    onClick={() => moveWork(index, index + 1)}
                    className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                    disabled={index === work.length - 1}
                  >
                    DOWN
                  </button>
                  {work.length > 1 && (
                    <button
                      onClick={() => removeWork(index)}
                      className="bg-red-100 border border-red-400 px-2 text-xs font-mono hover:bg-red-200"
                    >
                      DEL
                    </button>
                  )}
                </div>
              </div>
              <RichTextEditor
                value={item}
                onChange={(value) => updateWork(index, value)}
                placeholder="Work item..."
                rows={3}
              />
            </div>
          ))}
        </div>
      </div>

      {/* EDUCATION SECTION */}
      <div className="mb-4 border-2 border-gray-400 p-2">
        <div className="bg-gray-200 border-b border-gray-400 px-2 py-1 mb-2 -m-2 mb-2 flex items-center justify-between">
          <span className="font-mono text-xs">EDUCATION</span>
          <button
            onClick={addEducation}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
          >
            [+] ADD
          </button>
        </div>
        <div className="space-y-2">
          {education.map((edu, index) => (
            <div key={index} className="border border-gray-400 p-2">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-mono">EDU #{index + 1}</span>
                {education.length > 1 && (
                  <button
                    onClick={() => removeEducation(index)}
                    className="bg-red-100 border border-red-400 px-2 text-xs font-mono hover:bg-red-200"
                  >
                    DEL
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 mb-2">
                <div>
                  <label className="block text-xs font-mono mb-1">DEGREE:</label>
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                    placeholder="Degree"
                    className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono mb-1">SCHOOL:</label>
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => updateEducation(index, 'school', e.target.value)}
                    placeholder="School"
                    className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono mb-1">YEAR:</label>
                  <input
                    type="text"
                    value={edu.year}
                    onChange={(e) => updateEducation(index, 'year', e.target.value)}
                    placeholder="Year"
                    className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
                <RichTextEditor
                  value={edu.description}
                  onChange={(value) => updateEducation(index, 'description', value)}
                  placeholder="Education description..."
                  rows={3}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={handleSave}
        className="bg-gray-300 border-2 border-gray-600 px-4 py-2 font-mono text-sm hover:bg-gray-400 active:border-black"
        disabled={saving}
      >
        {saving ? '[ SAVING... ]' : '[ SAVE CHANGES ]'}
      </button>
    </div>
  );
}

// Products Editor Component
function ProductsEditor({ onSave }: { onSave: () => void }) {
  const [products, setProducts] = useState<Array<{
    id?: number;
    name: string;
    description: string;
    status: string;
    time: string;
    website_url: string;
    logo_url: string;
    is_active: boolean;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pageDescription, setPageDescription] = useState('');
  const [pageContentId, setPageContentId] = useState<string | null>(null);
  const [pageContentError, setPageContentError] = useState('');
  const [pageContentSaving, setPageContentSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('id,name,description,status,time,website_url,logo_url,is_active,order_index')
        .eq('type', PROJECT_TYPES.PRODUCTS)
        .order('order_index', { ascending: true });

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }

      setProducts(
        (data ?? []).map((row: any) => ({
          id: row.id,
          name: row.name ?? '',
          description: row.description ?? '',
          status: row.status ?? '',
          time: row.time ?? '',
          website_url: row.website_url ?? '',
          logo_url: row.logo_url ?? '',
          is_active: row.is_active ?? true,
        }))
      );
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('id,description')
        .eq('page', 'products')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setPageContentError(error.message);
        return;
      }
      if (data) {
        setPageContentId((data as any).id ?? null);
        setPageDescription((data as any).description ?? '');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePageDescription = async () => {
    setPageContentSaving(true);
    setPageContentError('');

    const payload = {
      page: 'products',
      description: pageDescription
    };

    const { error, data } = pageContentId
      ? await supabase.from('page_content').update(payload).eq('id', pageContentId).select('id')
      : await supabase.from('page_content').insert([payload]).select('id');

    if (error) {
      setPageContentError(error.message);
      setPageContentSaving(false);
      return;
    }

    if (!pageContentId) {
      setPageContentId((data ?? [])[0]?.id ?? null);
    }

    setPageContentSaving(false);
    onSave();
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');

    const existingPayload: Array<Record<string, unknown>> = [];
    const newPayload: Array<Record<string, unknown>> = [];

    products.forEach((product, index) => {
      const base = {
        name: product.name,
        description: product.description,
        type: PROJECT_TYPES.PRODUCTS,
        status: product.status || null,
        time: product.time || null,
        website_url: product.website_url || null,
        logo_url: product.logo_url || null,
        order_index: index,
        is_active: product.is_active,
      };

      if (product.id !== undefined && product.id !== null) {
        existingPayload.push({ id: product.id, ...base });
      } else {
        newPayload.push(base);
      }
    });

    const ids: Array<string | number> = [];

    if (existingPayload.length > 0) {
      const { data, error } = await supabase
        .from('projects')
        .upsert(existingPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }

    if (newPayload.length > 0) {
      const { data, error } = await supabase
        .from('projects')
        .insert(newPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }
    if (ids.length > 0) {
      await supabase
        .from('projects')
        .delete()
        .eq('type', PROJECT_TYPES.PRODUCTS)
        .not('id', 'in', `(${formatIdList(ids)})`);
    } else {
      await supabase.from('projects').delete().eq('type', PROJECT_TYPES.PRODUCTS);
    }

    setEditingIndex(null);
    setSaving(false);
    onSave();
  };

  const addProduct = () => {
    setProducts([
      ...products,
      {
        name: '',
        description: '',
        status: '',
        time: '',
        website_url: '',
        logo_url: '',
        is_active: true,
      },
    ]);
    setEditingIndex(products.length);
  };

  const deleteProduct = async (index: number) => {
    const target = products[index];
    if (!target) return;

    setSaving(true);
    setError('');

    if (target.id !== undefined && target.id !== null) {
      const { error } = await supabase.from('projects').delete().eq('id', target.id);
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    }

    setProducts(products.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
    setSaving(false);
    onSave();
  };

  const updateProduct = (index: number, field: string, value: string | boolean) => {
    const updated = [...products];
    updated[index] = { ...updated[index], [field]: value } as typeof products[0];
    setProducts(updated);
  };

  const moveProduct = (from: number, to: number) => {
    setProducts(moveItem(products, from, to));
    setEditingIndex(to);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">PRODUCTS EDITOR</span>
        <button
          onClick={addProduct}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      <div className="border border-gray-400 p-2 mb-3">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
          <span className="text-xs font-mono">PAGE DESCRIPTION</span>
          <button
            onClick={savePageDescription}
            className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
            disabled={pageContentSaving}
          >
            {pageContentSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>
        {pageContentError ? (
          <div className="mb-2 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
            ERROR: {pageContentError}
          </div>
        ) : null}
        <RichTextEditor
          value={pageDescription}
          onChange={(value) => setPageDescription(value)}
          placeholder="Page description..."
          rows={4}
        />
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      <div className="space-y-2">
        {products.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO PRODUCTS DEFINED</div>
        ) : (
          products.map((product, index) => (
            <div key={product.id ?? index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveProduct(index, index - 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === 0}
                      >
                        UP
                      </button>
                      <button
                        onClick={() => moveProduct(index, index + 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === products.length - 1}
                      >
                        DOWN
                      </button>
                      <button
                        onClick={() => setEditingIndex(null)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                      >
                        CLOSE
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">NAME:</label>
                    <input
                      type="text"
                      value={product.name}
                      onChange={(e) => updateProduct(index, 'name', e.target.value)}
                      placeholder="Product Name"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
                    <RichTextEditor
                      value={product.description}
                      onChange={(value) => updateProduct(index, 'description', value)}
                      placeholder="Product description..."
                      rows={4}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-mono mb-1">STATUS:</label>
                      <input
                        type="text"
                        value={product.status}
                        onChange={(e) => updateProduct(index, 'status', e.target.value)}
                        placeholder="Status"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-5">
                      <input
                        type="checkbox"
                        checked={product.is_active}
                        onChange={(e) => updateProduct(index, 'is_active', e.target.checked)}
                      />
                      <span className="text-xs font-mono">ACTIVE</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TIME:</label>
                    <input
                      type="text"
                      value={product.time}
                      onChange={(e) => updateProduct(index, 'time', e.target.value)}
                      placeholder="2022 - Present"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">WEBSITE URL:</label>
                    <input
                      type="text"
                      value={product.website_url}
                      onChange={(e) => updateProduct(index, 'website_url', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <ImageUploader
                      value={product.logo_url}
                      onChange={(url) => updateProduct(index, 'logo_url', url)}
                      label="Logo Image"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                      disabled={saving}
                    >
                      {saving ? 'SAVING...' : 'SAVE'}
                    </button>
                    <button
                      onClick={() => deleteProduct(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-3">
                    {product.logo_url && (
                      <img
                        src={product.logo_url}
                        alt={product.name}
                        className="w-20 h-20 object-cover border border-gray-400"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-sm mb-1">{product.name || '[UNTITLED]'}</div>
                          <div
                            className="text-xs text-gray-600 mb-1"
                            dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(product.description || 'No description') }}
                          />
                          <div className="text-xs font-mono text-gray-500">
                            {product.status && <span>STATUS: {product.status}</span>}
                            {product.time && <span> | {product.time}</span>}
                            {product.website_url && (
                              <span>
                                {' '}
                                |{' '}
                                <a
                                  href={normalizeUrl(product.website_url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline"
                                >
                                  LINK
                                </a>
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => setEditingIndex(index)}
                          className="bg-gray-200 border border-gray-400 px-2 py-1 text-xs font-mono hover:bg-gray-300 ml-2"
                        >
                          EDIT
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Career Editor Component
function CareerEditor({ onSave }: { onSave: () => void }) {
  const [experiences, setExperiences] = useState<Array<{
    id?: number;
    title: string;
    company: string;
    location: string;
    time: string;
    description: string;
    is_active: boolean;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pageDescription, setPageDescription] = useState('');
  const [pageContentId, setPageContentId] = useState<string | null>(null);
  const [pageContentError, setPageContentError] = useState('');
  const [pageContentSaving, setPageContentSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('experiences')
        .select('id,title,company,location,time,description,is_active,order_index')
        .eq('category', EXPERIENCE_CATEGORIES.CAREER)
        .order('order_index', { ascending: true });

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }

      setExperiences(
        (data ?? []).map((row: any) => ({
          id: row.id,
          title: row.title ?? '',
          company: row.company ?? '',
          location: row.location ?? '',
          time: row.time ?? '',
          description: row.description ?? '',
          is_active: row.is_active ?? true,
        }))
      );
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('id,description')
        .eq('page', 'career')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setPageContentError(error.message);
        return;
      }
      if (data) {
        setPageContentId((data as any).id ?? null);
        setPageDescription((data as any).description ?? '');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePageDescription = async () => {
    setPageContentSaving(true);
    setPageContentError('');

    const payload = {
      page: 'career',
      description: pageDescription
    };

    const { error, data } = pageContentId
      ? await supabase.from('page_content').update(payload).eq('id', pageContentId).select('id')
      : await supabase.from('page_content').insert([payload]).select('id');

    if (error) {
      setPageContentError(error.message);
      setPageContentSaving(false);
      return;
    }

    if (!pageContentId) {
      setPageContentId((data ?? [])[0]?.id ?? null);
    }

    setPageContentSaving(false);
    onSave();
  };

  const handleSave = async (nextExperiences = experiences) => {
    setSaving(true);
    setError('');

    const existingPayload: Array<Record<string, unknown>> = [];
    const newPayload: Array<Record<string, unknown>> = [];
    const list = Array.isArray(nextExperiences) ? nextExperiences : experiences;

    list.forEach((exp, index) => {
      const base = {
        title: exp.title,
        company: exp.company,
        location: exp.location || null,
        time: exp.time || null,
        description: exp.description || null,
        category: EXPERIENCE_CATEGORIES.CAREER,
        order_index: index,
        is_active: exp.is_active,
      };

      if (exp.id !== undefined && exp.id !== null) {
        existingPayload.push({ id: exp.id, ...base });
      } else {
        newPayload.push(base);
      }
    });

    const ids: Array<string | number> = [];

    if (existingPayload.length > 0) {
      const { data, error } = await supabase
        .from('experiences')
        .upsert(existingPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }

    if (newPayload.length > 0) {
      const { data, error } = await supabase
        .from('experiences')
        .insert(newPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }
    if (ids.length > 0) {
      await supabase
        .from('experiences')
        .delete()
        .eq('category', EXPERIENCE_CATEGORIES.CAREER)
        .not('id', 'in', `(${formatIdList(ids)})`);
    } else {
      await supabase.from('experiences').delete().eq('category', EXPERIENCE_CATEGORIES.CAREER);
    }

    setEditingIndex(null);
    setSaving(false);
    onSave();
  };

  const addExperience = () => {
    setExperiences([
      ...experiences,
      {
        title: '',
        company: '',
        location: '',
        time: '',
        description: '',
        is_active: true,
      },
    ]);
    setEditingIndex(experiences.length);
  };

  const deleteExperience = async (index: number) => {
    const next = experiences.filter((_, i) => i !== index);
    setExperiences(next);
    if (editingIndex === index) setEditingIndex(null);
    await handleSave(next);
  };

  const updateExperience = (index: number, field: string, value: string | boolean) => {
    const updated = [...experiences];
    updated[index] = { ...updated[index], [field]: value } as typeof experiences[0];
    setExperiences(updated);
  };

  const moveExperience = (from: number, to: number) => {
    setExperiences(moveItem(experiences, from, to));
    setEditingIndex(to);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">CAREER EDITOR</span>
        <button
          onClick={addExperience}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      <div className="border border-gray-400 p-2 mb-3">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
          <span className="text-xs font-mono">PAGE DESCRIPTION</span>
          <button
            onClick={savePageDescription}
            className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
            disabled={pageContentSaving}
          >
            {pageContentSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>
        {pageContentError ? (
          <div className="mb-2 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
            ERROR: {pageContentError}
          </div>
        ) : null}
        <RichTextEditor
          value={pageDescription}
          onChange={(value) => setPageDescription(value)}
          placeholder="Page description..."
          rows={4}
        />
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      <div className="space-y-2">
        {experiences.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO EXPERIENCE DEFINED</div>
        ) : (
          experiences.map((exp, index) => (
            <div key={exp.id ?? index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveExperience(index, index - 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === 0}
                      >
                        UP
                      </button>
                      <button
                        onClick={() => moveExperience(index, index + 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === experiences.length - 1}
                      >
                        DOWN
                      </button>
                      <button
                        onClick={() => setEditingIndex(null)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                      >
                        CLOSE
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TITLE:</label>
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => updateExperience(index, 'title', e.target.value)}
                      placeholder="Title"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">COMPANY:</label>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(index, 'company', e.target.value)}
                      placeholder="Company"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">LOCATION:</label>
                    <input
                      type="text"
                      value={exp.location}
                      onChange={(e) => updateExperience(index, 'location', e.target.value)}
                      placeholder="Location"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TIME:</label>
                    <input
                      type="text"
                      value={exp.time}
                      onChange={(e) => updateExperience(index, 'time', e.target.value)}
                      placeholder="2019 - 2021"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={exp.is_active}
                      onChange={(e) => updateExperience(index, 'is_active', e.target.checked)}
                    />
                    <span className="text-xs font-mono">ACTIVE</span>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
                    <RichTextEditor
                      value={exp.description}
                      onChange={(value) => updateExperience(index, 'description', value)}
                      placeholder="Experience description..."
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleSave()}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                      disabled={saving}
                    >
                      {saving ? 'SAVING...' : 'SAVE'}
                    </button>
                    <button
                      onClick={() => deleteExperience(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-mono text-sm mb-1">{exp.title || '[NO TITLE]'}</div>
                      <div className="text-xs text-gray-600 mb-1">{exp.company}</div>
                      <div className="text-xs text-gray-500">
                        {exp.location && <span>{exp.location}</span>}
                        {exp.time && <span> | {exp.time}</span>}
                      </div>
                      <div
                        className="text-xs text-gray-600 mt-2"
                        dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(exp.description || 'No description') }}
                      />
                    </div>
                    <button
                      onClick={() => setEditingIndex(index)}
                      className="bg-gray-200 border border-gray-400 px-2 py-1 text-xs font-mono hover:bg-gray-300 ml-2"
                    >
                      EDIT
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Other Things Editor Component
function OtherThingsEditor({ onSave }: { onSave: () => void }) {
  const [projects, setProjects] = useState<Array<{
    id?: number;
    name: string;
    description: string;
    status: string;
    time: string;
    website_url: string;
    logo_url: string;
    is_active: boolean;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pageDescription, setPageDescription] = useState('');
  const [pageContentId, setPageContentId] = useState<string | null>(null);
  const [pageContentError, setPageContentError] = useState('');
  const [pageContentSaving, setPageContentSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('id,name,description,status,time,website_url,logo_url,is_active,order_index')
        .eq('type', PROJECT_TYPES.OTHER_THINGS)
        .order('order_index', { ascending: true });

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }

      setProjects(
        (data ?? []).map((row: any) => ({
          id: row.id,
          name: row.name ?? '',
          description: row.description ?? '',
          status: row.status ?? '',
          time: row.time ?? '',
          website_url: row.website_url ?? '',
          logo_url: row.logo_url ?? '',
          is_active: row.is_active ?? true,
        }))
      );
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('id,description')
        .eq('page', 'other-things')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setPageContentError(error.message);
        return;
      }
      if (data) {
        setPageContentId((data as any).id ?? null);
        setPageDescription((data as any).description ?? '');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePageDescription = async () => {
    setPageContentSaving(true);
    setPageContentError('');

    const payload = {
      page: 'other-things',
      description: pageDescription
    };

    const { error, data } = pageContentId
      ? await supabase.from('page_content').update(payload).eq('id', pageContentId).select('id')
      : await supabase.from('page_content').insert([payload]).select('id');

    if (error) {
      setPageContentError(error.message);
      setPageContentSaving(false);
      return;
    }

    if (!pageContentId) {
      setPageContentId((data ?? [])[0]?.id ?? null);
    }

    setPageContentSaving(false);
    onSave();
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');

    const existingPayload: Array<Record<string, unknown>> = [];
    const newPayload: Array<Record<string, unknown>> = [];

    projects.forEach((project, index) => {
      const base = {
        name: project.name,
        description: project.description,
        type: PROJECT_TYPES.OTHER_THINGS,
        status: project.status || null,
        time: project.time || null,
        website_url: project.website_url || null,
        logo_url: project.logo_url || null,
        order_index: index,
        is_active: project.is_active,
      };

      if (project.id !== undefined && project.id !== null) {
        existingPayload.push({ id: project.id, ...base });
      } else {
        newPayload.push(base);
      }
    });

    const ids: Array<string | number> = [];

    if (existingPayload.length > 0) {
      const { data, error } = await supabase
        .from('projects')
        .upsert(existingPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }

    if (newPayload.length > 0) {
      const { data, error } = await supabase
        .from('projects')
        .insert(newPayload)
        .select('id');
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
      ids.push(...(data ?? []).map((item: any) => item.id));
    }
    if (ids.length > 0) {
      await supabase
        .from('projects')
        .delete()
        .eq('type', PROJECT_TYPES.OTHER_THINGS)
        .not('id', 'in', `(${formatIdList(ids)})`);
    } else {
      await supabase.from('projects').delete().eq('type', PROJECT_TYPES.OTHER_THINGS);
    }

    setEditingIndex(null);
    setSaving(false);
    onSave();
  };

  const addProject = () => {
    setProjects([
      ...projects,
      {
        name: '',
        description: '',
        status: '',
        time: '',
        website_url: '',
        logo_url: '',
        is_active: true,
      },
    ]);
    setEditingIndex(projects.length);
  };

  const deleteProject = async (index: number) => {
    const target = projects[index];
    if (!target) return;

    setSaving(true);
    setError('');

    if (target.id !== undefined && target.id !== null) {
      const { error } = await supabase.from('projects').delete().eq('id', target.id);
      if (error) {
        setError(error.message);
        setSaving(false);
        return;
      }
    }

    setProjects(projects.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
    setSaving(false);
    onSave();
  };

  const updateProject = (index: number, field: string, value: string | boolean) => {
    const updated = [...projects];
    updated[index] = { ...updated[index], [field]: value } as typeof projects[0];
    setProjects(updated);
  };

  const moveProject = (from: number, to: number) => {
    setProjects(moveItem(projects, from, to));
    setEditingIndex(to);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">OTHER THINGS EDITOR</span>
        <button
          onClick={addProject}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      <div className="border border-gray-400 p-2 mb-3">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
          <span className="text-xs font-mono">PAGE DESCRIPTION</span>
          <button
            onClick={savePageDescription}
            className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
            disabled={pageContentSaving}
          >
            {pageContentSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>
        {pageContentError ? (
          <div className="mb-2 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
            ERROR: {pageContentError}
          </div>
        ) : null}
        <RichTextEditor
          value={pageDescription}
          onChange={(value) => setPageDescription(value)}
          placeholder="Page description..."
          rows={4}
        />
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      <div className="space-y-2">
        {projects.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO PROJECTS DEFINED</div>
        ) : (
          projects.map((project, index) => (
            <div key={project.id ?? index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => moveProject(index, index - 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === 0}
                      >
                        UP
                      </button>
                      <button
                        onClick={() => moveProject(index, index + 1)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                        disabled={index === projects.length - 1}
                      >
                        DOWN
                      </button>
                      <button
                        onClick={() => setEditingIndex(null)}
                        className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                      >
                        CLOSE
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">NAME:</label>
                    <input
                      type="text"
                      value={project.name}
                      onChange={(e) => updateProject(index, 'name', e.target.value)}
                      placeholder="Project Name"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
                    <RichTextEditor
                      value={project.description}
                      onChange={(value) => updateProject(index, 'description', value)}
                      placeholder="Project description..."
                      rows={4}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-mono mb-1">STATUS:</label>
                      <input
                        type="text"
                        value={project.status}
                        onChange={(e) => updateProject(index, 'status', e.target.value)}
                        placeholder="Status"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-5">
                      <input
                        type="checkbox"
                        checked={project.is_active}
                        onChange={(e) => updateProject(index, 'is_active', e.target.checked)}
                      />
                      <span className="text-xs font-mono">ACTIVE</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TIME:</label>
                    <input
                      type="text"
                      value={project.time}
                      onChange={(e) => updateProject(index, 'time', e.target.value)}
                      placeholder="2020 - Present"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">WEBSITE URL:</label>
                    <input
                      type="text"
                      value={project.website_url}
                      onChange={(e) => updateProject(index, 'website_url', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <ImageUploader
                      value={project.logo_url}
                      onChange={(url) => updateProject(index, 'logo_url', url)}
                      label="Logo Image"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                      disabled={saving}
                    >
                      {saving ? 'SAVING...' : 'SAVE'}
                    </button>
                    <button
                      onClick={() => deleteProject(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-3">
                    {project.logo_url && (
                      <img
                        src={project.logo_url}
                        alt={project.name}
                        className="w-20 h-20 object-cover border border-gray-400"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-sm mb-1">{project.name || '[UNTITLED]'}</div>
                          <div
                            className="text-xs text-gray-600 mb-1"
                            dangerouslySetInnerHTML={{ __html: formatHtmlForDisplay(project.description || 'No description') }}
                          />
                          <div className="text-xs font-mono text-gray-500">
                            {project.status && <span>STATUS: {project.status}</span>}
                            {project.time && <span> | {project.time}</span>}
                            {project.website_url && (
                              <span>
                                {' '}
                                |{' '}
                                <a
                                  href={normalizeUrl(project.website_url)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline"
                                >
                                  LINK
                                </a>
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => setEditingIndex(index)}
                          className="bg-gray-200 border border-gray-400 px-2 py-1 text-xs font-mono hover:bg-gray-300 ml-2"
                        >
                          EDIT
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Fine Arts Editor Component
function FineArtsEditor({ onSave }: { onSave: () => void }) {
  const [artworks, setArtworks] = useState<Array<{
    id?: string;
    title: string;
    medium: string;
    year: string;
    dimensions: string;
    imageUrl: string;
    description: string;
    orderIndex?: number | null;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [hasMoreArtworks, setHasMoreArtworks] = useState(true);
  const [artworksLoadingMore, setArtworksLoadingMore] = useState(false);
  const [pageDescription, setPageDescription] = useState('');
  const [pageContentId, setPageContentId] = useState<string | null>(null);
  const [pageContentError, setPageContentError] = useState('');
  const [pageContentSaving, setPageContentSaving] = useState(false);
  const artworkPageSize = 10;

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('fine_arts')
        .select('id,title,medium,year,dimensions,image_url,description,order_index')
        .order('order_index', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true })
        .range(0, artworkPageSize - 1);

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }

      const mapped =
        (data ?? []).map((row: any) => {
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            medium: row.medium ?? '',
            year: row.year !== null && row.year !== undefined ? String(row.year) : '',
            dimensions: row.dimensions ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            description: row.description ?? '',
            orderIndex
          };
        });
      setArtworks(mapped);
      setHasMoreArtworks(mapped.length === artworkPageSize);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('id,description')
        .eq('page', 'fine-arts')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setPageContentError(error.message);
        return;
      }
      if (data) {
        setPageContentId((data as any).id ?? null);
        setPageDescription((data as any).description ?? '');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePageDescription = async () => {
    setPageContentSaving(true);
    setPageContentError('');

    const payload = {
      page: 'fine-arts',
      description: pageDescription
    };

    const { error, data } = pageContentId
      ? await supabase.from('page_content').update(payload).eq('id', pageContentId).select('id')
      : await supabase.from('page_content').insert([payload]).select('id');

    if (error) {
      setPageContentError(error.message);
      setPageContentSaving(false);
      return;
    }

    if (!pageContentId) {
      setPageContentId((data ?? [])[0]?.id ?? null);
    }

    setPageContentSaving(false);
    onSave();
  };

  const handleSave = async (nextArtworks: typeof artworks | React.MouseEvent = artworks) => {
    setSaving(true);
    setError('');

    try {
      const items = Array.isArray(nextArtworks) ? nextArtworks : artworks;
      const existingPayload: Array<Record<string, unknown>> = [];
      const newPayload: Array<Record<string, unknown>> = [];

      items.forEach((artwork, index) => {
        const yearValue = artwork.year?.trim();
        const yearNumber = yearValue ? Number(yearValue) : null;
        const base = {
          title: artwork.title,
          medium: artwork.medium,
          year: Number.isFinite(yearNumber) ? yearNumber : null,
          dimensions: artwork.dimensions,
          image_url: artwork.imageUrl || null,
          description: artwork.description || null,
          order_index: index
        };

        if (artwork.id !== undefined && artwork.id !== null) {
          existingPayload.push({ id: artwork.id, ...base });
        } else {
          newPayload.push(base);
        }
      });

      if (existingPayload.length > 0) {
        const { error } = await supabase.from('fine_arts').upsert(existingPayload).select('id');
        if (error) throw error;
      }

      if (newPayload.length > 0) {
        const { error } = await supabase.from('fine_arts').insert(newPayload).select('id');
        if (error) throw error;
      }

      setEditingIndex(null);
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (fine_arts):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const saveArtwork = async (index: number) => {
    const artwork = artworks[index];
    if (!artwork) return;
    setSaving(true);
    setError('');

    const yearValue = artwork.year?.trim();
    const yearNumber = yearValue ? Number(yearValue) : null;
    const payload: Record<string, unknown> = {
      title: artwork.title,
      medium: artwork.medium,
      year: Number.isFinite(yearNumber) ? yearNumber : null,
      dimensions: artwork.dimensions,
      image_url: artwork.imageUrl || null,
      description: artwork.description || null
    };

    try {
      if (artwork.id !== undefined && artwork.id !== null) {
        const { error } = await supabase.from('fine_arts').update(payload).eq('id', artwork.id);
        if (error) throw error;
      } else {
        const { count, error: countError } = await supabase
          .from('fine_arts')
          .select('id', { count: 'exact', head: true });
        if (countError) throw countError;
        payload.order_index = count ?? 0;
        const { data, error } = await supabase.from('fine_arts').insert([payload]).select('id');
        if (error) throw error;
        const newId = (data ?? [])[0]?.id ?? null;
        if (newId) {
          setArtworks((prev) => {
            const next = [...prev];
            if (next[index]) {
              next[index] = { ...next[index], id: newId };
            }
            return next;
          });
        }
      }

      setEditingIndex(null);
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (fine_arts):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteArtwork = async (index: number) => {
    const target = artworks[index];
    const next = artworks.filter((_, i) => i !== index);
    setArtworks(next);
    if (editingIndex === index) setEditingIndex(null);
    if (!target?.id) return;
    setSaving(true);
    setError('');
    try {
      const { error } = await supabase.from('fine_arts').delete().eq('id', target.id);
      if (error) throw error;
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (fine_arts):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const addArtwork = () => {
    setArtworks([...artworks, { title: '', medium: '', year: '', dimensions: '', imageUrl: '', description: '' }]);
    setEditingIndex(artworks.length);
  };

  const updateArtwork = (index: number, field: string, value: string) => {
    const updated = [...artworks];
    updated[index] = { ...updated[index], [field]: value };
    setArtworks(updated);
  };

  const moveArtwork = (from: number, to: number) => {
    setArtworks(moveItem(artworks, from, to));
    setEditingIndex(to);
  };

  const loadMoreArtworks = async () => {
    if (artworksLoadingMore || !hasMoreArtworks) return;
    setArtworksLoadingMore(true);
    setError('');
    try {
      const lastOrderIndex = artworks[artworks.length - 1]?.orderIndex;
      const baseQuery = supabase
        .from('fine_arts')
        .select('id,title,medium,year,dimensions,image_url,description,order_index')
        .order('order_index', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });
      const { data, error } =
        typeof lastOrderIndex === 'number'
          ? await baseQuery.gt('order_index', lastOrderIndex).limit(artworkPageSize)
          : await baseQuery.range(artworks.length, artworks.length + artworkPageSize - 1);
      if (error) throw error;
      const mapped =
        (data ?? []).map((row: any) => {
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            medium: row.medium ?? '',
            year: row.year !== null && row.year !== undefined ? String(row.year) : '',
            dimensions: row.dimensions ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            description: row.description ?? '',
            orderIndex
          };
        });
      setArtworks((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const next = mapped.filter((item) => !item.id || !seen.has(item.id));
        return [...prev, ...next];
      });
      setHasMoreArtworks(mapped.length === artworkPageSize);
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setArtworksLoadingMore(false);
    }
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">FINE ARTS EDITOR</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave(artworks)}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
            disabled={saving}
          >
            SAVE ORDER
          </button>
          <button
            onClick={addArtwork}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
          >
            [+] NEW
          </button>
        </div>
      </div>

      <div className="border border-gray-400 p-2 mb-3">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
          <span className="text-xs font-mono">PAGE DESCRIPTION</span>
          <button
            onClick={savePageDescription}
            className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
            disabled={pageContentSaving}
          >
            {pageContentSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>
        {pageContentError ? (
          <div className="mb-2 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
            ERROR: {pageContentError}
          </div>
        ) : null}
        <RichTextEditor
          value={pageDescription}
          onChange={(value) => setPageDescription(value)}
          placeholder="Page description..."
          rows={4}
        />
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      {editingIndex !== null && (
        <div className="border border-gray-400 p-2 mb-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
              <span className="text-xs font-mono">EDIT MODE</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => moveArtwork(editingIndex, editingIndex - 1)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                  disabled={editingIndex === 0}
                >
                  UP
                </button>
                <button
                  onClick={() => moveArtwork(editingIndex, editingIndex + 1)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                  disabled={editingIndex === artworks.length - 1}
                >
                  DOWN
                </button>
                <button
                  onClick={() => setEditingIndex(null)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                >
                  CLOSE
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono mb-1">TITLE:</label>
              <input
                type="text"
                value={artworks[editingIndex]?.title || ''}
                onChange={(e) => updateArtwork(editingIndex, 'title', e.target.value)}
                placeholder="Artwork Title"
                className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <ImageUploader
              value={artworks[editingIndex]?.imageUrl || ''}
              onChange={(url) => updateArtwork(editingIndex, 'imageUrl', url)}
              label="Artwork Image"
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-mono mb-1">MEDIUM:</label>
                <input
                  type="text"
                  value={artworks[editingIndex]?.medium || ''}
                  onChange={(e) => updateArtwork(editingIndex, 'medium', e.target.value)}
                  placeholder="Medium"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">YEAR:</label>
                <input
                  type="text"
                  value={artworks[editingIndex]?.year || ''}
                  onChange={(e) => updateArtwork(editingIndex, 'year', e.target.value)}
                  placeholder="Year"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">DIMENSIONS:</label>
                <input
                  type="text"
                  value={artworks[editingIndex]?.dimensions || ''}
                  onChange={(e) => updateArtwork(editingIndex, 'dimensions', e.target.value)}
                  placeholder='Dimensions (e.g., 24"×36")'
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
              <RichTextEditor
                value={artworks[editingIndex]?.description || ''}
                onChange={(value) => updateArtwork(editingIndex, 'description', value)}
                placeholder="Description (optional)..."
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => saveArtwork(editingIndex)}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                      disabled={saving}
                    >
                      {saving ? 'SAVING...' : 'SAVE'}
                    </button>
                    <button
                      onClick={() => deleteArtwork(editingIndex)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-8 gap-2">
        {artworks.length === 0 ? (
          <div className="col-span-8 text-center py-8 text-xs font-mono text-gray-500">NO ARTWORKS DEFINED</div>
        ) : (
          artworks.map((artwork, index) => (
            <div
              key={artwork.id ?? index}
              onClick={() => setEditingIndex(index)}
              className="border border-gray-400 p-1 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              {artwork.imageUrl ? (
                <img
                  src={artwork.imageUrl}
                  alt={artwork.title}
                  className="w-full aspect-square object-cover border border-gray-300 mb-1"
                />
              ) : (
                <div className="w-full aspect-square bg-gray-200 border border-gray-300 mb-1 flex items-center justify-center">
                  <span className="text-xs font-mono text-gray-400">NO IMAGE</span>
                </div>
              )}
              <div className="text-xs font-mono truncate">{artwork.title || '[UNTITLED]'}</div>
              <div className="text-xs font-mono text-gray-500 truncate">
                {artwork.year}
                {artwork.medium && <span> | {artwork.medium}</span>}
              </div>
            </div>
          ))
        )}
      </div>
      {hasMoreArtworks ? (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={loadMoreArtworks}
            className="bg-gray-200 border border-gray-400 px-3 py-1 text-xs font-mono hover:bg-gray-300"
            disabled={artworksLoadingMore}
          >
            {artworksLoadingMore ? 'LOADING...' : 'LOAD MORE'}
          </button>
        </div>
      ) : null}
    </div>
  );
}

// Photography Editor Component
function PhotographyEditor({ onSave }: { onSave: () => void }) {
  const [photos, setPhotos] = useState<Array<{
    id?: string;
    title: string;
    imageUrl: string;
    category: string;
    album: string;
    location: string;
    date: string;
    latitude: string;
    longitude: string;
    orderIndex?: number | null;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [pageDescription, setPageDescription] = useState('');
  const [pageContentId, setPageContentId] = useState<string | null>(null);
  const [pageContentError, setPageContentError] = useState('');
  const [pageContentSaving, setPageContentSaving] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkItems, setBulkItems] = useState<Array<{
    id: string;
    name: string;
    previewUrl: string;
    title: string;
    location: string;
    date: string;
    category: string;
    album: string;
  }>>([]);
  const [bulkError, setBulkError] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);
  const [hasMorePhotos, setHasMorePhotos] = useState(true);
  const [photosLoadingMore, setPhotosLoadingMore] = useState(false);
  const photoPageSize = 10;
  const lastLookupRef = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('photos')
        .select('id,title,image_url,category,album,location,date,latitude,longitude,order_index')
        .order('order_index', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true })
        .range(0, photoPageSize - 1);

      if (!isMounted) return;
      if (error) {
        setError(error.message);
        return;
      }

      const mapped =
        (data ?? []).map((row: any) => {
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            category: row.category ?? '',
            album: row.album ?? '',
            location: row.location ?? '',
            date: row.date ?? '',
            latitude: row.latitude !== null && row.latitude !== undefined ? String(row.latitude) : '',
            longitude: row.longitude !== null && row.longitude !== undefined ? String(row.longitude) : '',
            orderIndex
          };
        });
      setPhotos(mapped);
      setHasMorePhotos(mapped.length === photoPageSize);
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('page_content')
        .select('id,description')
        .eq('page', 'photography')
        .maybeSingle();
      if (!isMounted) return;
      if (error) {
        setPageContentError(error.message);
        return;
      }
      if (data) {
        setPageContentId((data as any).id ?? null);
        setPageDescription((data as any).description ?? '');
      }
    };

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const savePageDescription = async () => {
    setPageContentSaving(true);
    setPageContentError('');

    const payload = {
      page: 'photography',
      description: pageDescription
    };

    const { error, data } = pageContentId
      ? await supabase.from('page_content').update(payload).eq('id', pageContentId).select('id')
      : await supabase.from('page_content').insert([payload]).select('id');

    if (error) {
      setPageContentError(error.message);
      setPageContentSaving(false);
      return;
    }

    if (!pageContentId) {
      setPageContentId((data ?? [])[0]?.id ?? null);
    }

    setPageContentSaving(false);
    onSave();
  };

  const handleSave = async (nextPhotos: typeof photos | React.MouseEvent = photos) => {
    setSaving(true);
    setError('');

    try {
      const items = Array.isArray(nextPhotos) ? nextPhotos : photos;
      const existingPayload: Array<Record<string, unknown>> = [];
      const newPayload: Array<Record<string, unknown>> = [];

      items.forEach((photo, index) => {
        const latitudeValue = photo.latitude?.trim();
        const longitudeValue = photo.longitude?.trim();
        const dateValue = photo.date?.trim();
        const latitude = latitudeValue ? Number(latitudeValue) : null;
        const longitude = longitudeValue ? Number(longitudeValue) : null;
        const base = {
          title: photo.title,
          image_url: photo.imageUrl || null,
          category: photo.category || null,
          album: photo.album || null,
          location: photo.location || null,
          date: dateValue || null,
          latitude: Number.isFinite(latitude) ? latitude : null,
          longitude: Number.isFinite(longitude) ? longitude : null,
          order_index: index
        };

        if (photo.id !== undefined && photo.id !== null) {
          existingPayload.push({ id: photo.id, ...base });
        } else {
          newPayload.push(base);
        }
      });

      if (existingPayload.length > 0) {
        const { error } = await supabase.from('photos').upsert(existingPayload).select('id');
        if (error) throw error;
      }

      if (newPayload.length > 0) {
        const { error } = await supabase.from('photos').insert(newPayload).select('id');
        if (error) throw error;
      }

      setEditingIndex(null);
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (photos):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const savePhoto = async (index: number) => {
    const photo = photos[index];
    if (!photo) return;
    setSaving(true);
    setError('');

    try {
      const latitudeValue = photo.latitude?.trim();
      const longitudeValue = photo.longitude?.trim();
      const dateValue = photo.date?.trim();
      const latitude = latitudeValue ? Number(latitudeValue) : null;
      const longitude = longitudeValue ? Number(longitudeValue) : null;
      const payload: Record<string, unknown> = {
        title: photo.title,
        image_url: photo.imageUrl || null,
        category: photo.category || null,
        album: photo.album || null,
        location: photo.location || null,
        date: dateValue || null,
        latitude: Number.isFinite(latitude) ? latitude : null,
        longitude: Number.isFinite(longitude) ? longitude : null
      };

      if (photo.id !== undefined && photo.id !== null) {
        const { error } = await supabase.from('photos').update(payload).eq('id', photo.id);
        if (error) throw error;
      } else {
        const { count, error: countError } = await supabase
          .from('photos')
          .select('id', { count: 'exact', head: true });
        if (countError) throw countError;
        payload.order_index = count ?? 0;
        const { data, error } = await supabase.from('photos').insert([payload]).select('id');
        if (error) throw error;
        const newId = (data ?? [])[0]?.id ?? null;
        if (newId) {
          setPhotos((prev) => {
            const next = [...prev];
            if (next[index]) {
              next[index] = { ...next[index], id: newId };
            }
            return next;
          });
        }
      }

      setEditingIndex(null);
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (photos):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const deletePhoto = async (index: number) => {
    const target = photos[index];
    const next = photos.filter((_, i) => i !== index);
    setPhotos(next);
    setEditingIndex(null);
    if (!target?.id) return;
    setSaving(true);
    setError('');
    try {
      const { error } = await supabase.from('photos').delete().eq('id', target.id);
      if (error) throw error;
      onSave();
    } catch (err: any) {
      console.error('SAVE FAILED (photos):', err);
      setError(err?.message ?? String(err));
    } finally {
      setSaving(false);
    }
  };

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Failed to read file.'));
      reader.readAsDataURL(file);
    });

  const addBulkFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    try {
      const items = await Promise.all(
        fileArray.map(async (file) => {
          const previewUrl = await readFileAsDataUrl(file);
          const baseName = file.name.replace(/\.[^/.]+$/, '');
          return {
            id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${file.name}`,
            name: file.name,
            previewUrl,
            title: baseName,
            location: '',
            date: '',
            category: '',
            album: ''
          };
        })
      );
      setBulkItems((prev) => [...prev, ...items]);
    } catch (err: any) {
      setBulkError(err?.message ?? String(err));
    }
  };

  const handleBulkDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    await addBulkFiles(event.dataTransfer.files);
  };

  const updateBulkItem = (id: string, field: string, value: string) => {
    setBulkItems((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const removeBulkItem = (id: string) => {
    setBulkItems((prev) => prev.filter((item) => item.id !== id));
  };

  const geocodeLocation = async (locationValue: string) => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      locationValue
    )}`;
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
      throw new Error(`Geocode failed (${response.status})`);
    }
    const results = (await response.json()) as Array<{ lat?: string; lon?: string }>;
    const first = results[0];
    if (!first?.lat || !first?.lon) {
      throw new Error(`No results found for "${locationValue}".`);
    }
    return { lat: String(first.lat), lon: String(first.lon) };
  };

  const handleBulkImport = async () => {
    if (bulkItems.length === 0) {
      setBulkError('Add at least one photo first.');
      return;
    }
    const missing = bulkItems.find((item) => item.location.trim().length === 0);
    if (missing) {
      setBulkError('Every photo needs a location before importing.');
      return;
    }
    setBulkSaving(true);
    setBulkError('');

    try {
      for (let i = 0; i < bulkItems.length; i += 1) {
        const item = bulkItems[i];
        const { lat, lon } = await geocodeLocation(item.location.trim());
        if (i < bulkItems.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1100));
        }
        const dateValue = item.date?.trim();
        const payload: Record<string, unknown> = {
          title: item.title || item.name,
          image_url: item.previewUrl,
          category: item.category || null,
          album: item.album || null,
          location: item.location || null,
          date: dateValue || null,
          latitude: Number(lat),
          longitude: Number(lon)
        };

        const { count, error: countError } = await supabase
          .from('photos')
          .select('id', { count: 'exact', head: true });
        if (countError) throw countError;
        payload.order_index = count ?? 0;

        const { data, error } = await supabase.from('photos').insert([payload]).select('id');
        if (error) throw error;
        const newId = (data ?? [])[0]?.id ?? null;
        if (newId) {
          setPhotos((prev) => [
            ...prev,
            {
              id: newId,
              title: String(payload.title ?? ''),
              imageUrl: String(payload.image_url ?? ''),
              category: String(payload.category ?? ''),
              album: String(payload.album ?? ''),
              location: String(payload.location ?? ''),
              date: String(payload.date ?? ''),
              latitude: String(payload.latitude ?? ''),
              longitude: String(payload.longitude ?? '')
            }
          ]);
        }
      }
      setBulkItems([]);
      setShowBulkUpload(false);
      onSave();
    } catch (err: any) {
      setBulkError(err?.message ?? String(err));
    } finally {
      setBulkSaving(false);
    }
  };

  const addPhoto = () => {
    setPhotos([...photos, { title: '', imageUrl: '', category: '', album: '', location: '', date: '', latitude: '', longitude: '' }]);
    setEditingIndex(photos.length);
  };

  const updatePhoto = (index: number, field: string, value: string) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], [field]: value };
    setPhotos(updated);
  };

  const lookupCoordinates = async (index: number) => {
    const target = photos[index];
    if (!target) return;
    const locationValue = target.location?.trim();
    if (!locationValue) {
      setGeoError('Location is required for lookup.');
      return;
    }

    const now = Date.now();
    if (now - lastLookupRef.current < 1100) {
      setGeoError('Please wait a moment before trying again.');
      return;
    }

    lastLookupRef.current = now;
    setGeoLoading(true);
    setGeoError('');

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        locationValue
      )}`;
      const response = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!response.ok) {
        throw new Error(`Geocode failed (${response.status})`);
      }
      const results = (await response.json()) as Array<{ lat?: string; lon?: string }>;
      const first = results[0];
      if (!first?.lat || !first?.lon) {
        setGeoError('No results found for that location.');
        return;
      }
      setPhotos((prev) => {
        const next = [...prev];
        const current = next[index] ?? null;
        if (!current) return prev;
        next[index] = {
          ...current,
          latitude: String(first.lat),
          longitude: String(first.lon)
        };
        return next;
      });
    } catch (err: any) {
      setGeoError(err?.message ?? String(err));
    } finally {
      setGeoLoading(false);
    }
  };

  const movePhoto = (from: number, to: number) => {
    setPhotos(moveItem(photos, from, to));
    setEditingIndex(to);
  };

  const loadMorePhotos = async () => {
    if (photosLoadingMore || !hasMorePhotos) return;
    setPhotosLoadingMore(true);
    setError('');
    try {
      const lastOrderIndex = photos[photos.length - 1]?.orderIndex;
      const baseQuery = supabase
        .from('photos')
        .select('id,title,image_url,category,album,location,date,latitude,longitude,order_index')
        .order('order_index', { ascending: true, nullsFirst: false })
        .order('id', { ascending: true });
      const { data, error } =
        typeof lastOrderIndex === 'number'
          ? await baseQuery.gt('order_index', lastOrderIndex).limit(photoPageSize)
          : await baseQuery.range(photos.length, photos.length + photoPageSize - 1);
      if (error) throw error;
      const mapped =
        (data ?? []).map((row: any) => {
          const orderIndex = Number.isFinite(Number(row.order_index)) ? Number(row.order_index) : null;
          return {
            id: row.id,
            title: row.title ?? '',
            imageUrl: row.image_url ?? row.imageUrl ?? '',
            category: row.category ?? '',
            album: row.album ?? '',
            location: row.location ?? '',
            date: row.date ?? '',
            latitude: row.latitude !== null && row.latitude !== undefined ? String(row.latitude) : '',
            longitude: row.longitude !== null && row.longitude !== undefined ? String(row.longitude) : '',
            orderIndex
          };
        });
      setPhotos((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const next = mapped.filter((item) => !item.id || !seen.has(item.id));
        return [...prev, ...next];
      });
      setHasMorePhotos(mapped.length === photoPageSize);
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setPhotosLoadingMore(false);
    }
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">PHOTOGRAPHY EDITOR</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSave(photos)}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
            disabled={saving}
          >
            SAVE ORDER
          </button>
          <button
            onClick={() => {
              setBulkError('');
              setShowBulkUpload(true);
            }}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
          >
            BULK UPLOAD
          </button>
          <button
            onClick={addPhoto}
            className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
          >
            [+] NEW
          </button>
        </div>
      </div>

      <div className="border border-gray-400 p-2 mb-3">
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
          <span className="text-xs font-mono">PAGE DESCRIPTION</span>
          <button
            onClick={savePageDescription}
            className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
            disabled={pageContentSaving}
          >
            {pageContentSaving ? 'SAVING...' : 'SAVE'}
          </button>
        </div>
        {pageContentError ? (
          <div className="mb-2 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
            ERROR: {pageContentError}
          </div>
        ) : null}
        <RichTextEditor
          value={pageDescription}
          onChange={(value) => setPageDescription(value)}
          placeholder="Page description..."
          rows={4}
        />
      </div>

      {error && (
        <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
          ERROR: {error}
        </div>
      )}

      {editingIndex !== null && (
        <div className="border border-gray-400 p-2 mb-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
              <span className="text-xs font-mono">EDIT MODE</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => movePhoto(editingIndex, editingIndex - 1)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                  disabled={editingIndex === 0}
                >
                  UP
                </button>
                <button
                  onClick={() => movePhoto(editingIndex, editingIndex + 1)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                  disabled={editingIndex === photos.length - 1}
                >
                  DOWN
                </button>
                <button
                  onClick={() => setEditingIndex(null)}
                  className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                >
                  CLOSE
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono mb-1">TITLE:</label>
              <input
                type="text"
                value={photos[editingIndex]?.title || ''}
                onChange={(e) => updatePhoto(editingIndex, 'title', e.target.value)}
                placeholder="Photo Title"
                className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
              />
            </div>
            <ImageUploader
              value={photos[editingIndex]?.imageUrl || ''}
              onChange={(url) => updatePhoto(editingIndex, 'imageUrl', url)}
              label="Photo Image"
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-mono mb-1">CATEGORY:</label>
                <input
                  type="text"
                  value={photos[editingIndex]?.category || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'category', e.target.value)}
                  placeholder="Category (Portrait, Street, etc.)"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">ALBUM:</label>
                <input
                  type="text"
                  value={photos[editingIndex]?.album || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'album', e.target.value)}
                  placeholder="Album"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-mono mb-1">LOCATION:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={photos[editingIndex]?.location || ''}
                    onChange={(e) => updatePhoto(editingIndex, 'location', e.target.value)}
                    placeholder="Location (e.g., Tokyo, Japan)"
                    className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={() => lookupCoordinates(editingIndex)}
                    className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300 disabled:opacity-50"
                    disabled={geoLoading}
                  >
                    {geoLoading ? '...' : 'LOOKUP'}
                  </button>
                </div>
                {geoError ? <div className="text-xs text-red-600 mt-1">{geoError}</div> : null}
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">DATE/YEAR:</label>
                <input
                  type="text"
                  value={photos[editingIndex]?.date || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'date', e.target.value)}
                  placeholder="Date/Year"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-mono mb-1">LATITUDE:</label>
                <input
                  type="text"
                  value={photos[editingIndex]?.latitude || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'latitude', e.target.value)}
                  placeholder="Latitude (e.g., 35.6762)"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div>
                <label className="block text-xs font-mono mb-1">LONGITUDE:</label>
                <input
                  type="text"
                  value={photos[editingIndex]?.longitude || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'longitude', e.target.value)}
                  placeholder="Longitude (e.g., 139.6503)"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => savePhoto(editingIndex)}
                className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                disabled={saving}
              >
                {saving ? 'SAVING...' : 'SAVE'}
              </button>
              <button
                onClick={() => deletePhoto(editingIndex)}
                className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
              >
                DELETE
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-8 gap-2">
        {photos.length === 0 ? (
          <div className="col-span-8 text-center py-8 text-xs font-mono text-gray-500">NO PHOTOS DEFINED</div>
        ) : (
          photos.map((photo, index) => (
            <div
              key={photo.id ?? index}
              onClick={() => setEditingIndex(index)}
              className="border border-gray-400 p-1 cursor-pointer hover:bg-gray-50 transition-colors"
            >
              {photo.imageUrl ? (
                <img
                  src={photo.imageUrl}
                  alt={photo.title}
                  className="w-full aspect-square object-cover border border-gray-300 mb-1"
                />
              ) : (
                <div className="w-full aspect-square bg-gray-200 border border-gray-300 mb-1 flex items-center justify-center">
                  <span className="text-xs font-mono text-gray-400">NO IMAGE</span>
                </div>
              )}
              <div className="text-xs font-mono truncate">{photo.title || '[UNTITLED]'}</div>
              <div className="text-xs font-mono text-gray-500 truncate">
                {photo.location || 'No location'}
              </div>
            </div>
          ))
        )}
      </div>
      {hasMorePhotos ? (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={loadMorePhotos}
            className="bg-gray-200 border border-gray-400 px-3 py-1 text-xs font-mono hover:bg-gray-300"
            disabled={photosLoadingMore}
          >
            {photosLoadingMore ? 'LOADING...' : 'LOAD MORE'}
          </button>
        </div>
      ) : null}

      {showBulkUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6">
          <div className="bg-white border-2 border-gray-600 max-w-5xl w-full p-4 max-h-[85vh] overflow-y-auto">
            <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-4 mb-4 flex items-center justify-between">
              <span className="font-mono text-xs">BULK UPLOAD PHOTOS</span>
              <button
                type="button"
                onClick={() => setShowBulkUpload(false)}
                className="text-xs font-mono bg-gray-200 border border-gray-400 px-2 py-1 hover:bg-gray-300"
              >
                CLOSE
              </button>
            </div>

            <div
              className="border-2 border-dashed border-gray-400 p-4 text-center text-xs font-mono text-gray-600 mb-4"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleBulkDrop}
            >
              Drag and drop photos here, or{" "}
              <label className="underline cursor-pointer">
                browse
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => {
                    if (event.target.files) {
                      addBulkFiles(event.target.files);
                    }
                  }}
                />
              </label>
            </div>

            {bulkError ? (
              <div className="mb-3 bg-red-100 border border-red-400 px-2 py-1 text-xs font-mono">
                ERROR: {bulkError}
              </div>
            ) : null}

            {bulkItems.length === 0 ? (
              <div className="text-xs font-mono text-gray-500 text-center py-8">NO FILES ADDED</div>
            ) : (
              <div className="space-y-4">
                {bulkItems.map((item) => (
                  <div key={item.id} className="border border-gray-400 p-3">
                    <div className="flex items-start gap-3">
                      <img
                        src={item.previewUrl}
                        alt={item.name}
                        className="w-28 h-20 object-cover border border-gray-300"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={item.title}
                            onChange={(event) => updateBulkItem(item.id, 'title', event.target.value)}
                            placeholder="Title"
                            className="w-full px-2 py-1 border border-gray-400 text-xs font-mono"
                          />
                          <input
                            type="text"
                            value={item.location}
                            onChange={(event) => updateBulkItem(item.id, 'location', event.target.value)}
                            placeholder="Location (required)"
                            className="w-full px-2 py-1 border border-gray-400 text-xs font-mono"
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={item.date}
                            onChange={(event) => updateBulkItem(item.id, 'date', event.target.value)}
                            placeholder="Date/Year"
                            className="w-full px-2 py-1 border border-gray-400 text-xs font-mono"
                          />
                          <input
                            type="text"
                            value={item.category}
                            onChange={(event) => updateBulkItem(item.id, 'category', event.target.value)}
                            placeholder="Category"
                            className="w-full px-2 py-1 border border-gray-400 text-xs font-mono"
                          />
                          <input
                            type="text"
                            value={item.album}
                            onChange={(event) => updateBulkItem(item.id, 'album', event.target.value)}
                            placeholder="Album"
                            className="w-full px-2 py-1 border border-gray-400 text-xs font-mono"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBulkItem(item.id)}
                        className="text-xs font-mono bg-red-100 border border-red-400 px-2 py-1 hover:bg-red-200"
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={handleBulkImport}
                className="flex-1 bg-gray-300 border-2 border-gray-600 py-2 font-mono text-xs hover:bg-gray-400"
                disabled={bulkSaving}
              >
                {bulkSaving ? 'IMPORTING...' : 'IMPORT & GEOLOCATE'}
              </button>
              <button
                type="button"
                onClick={() => setShowBulkUpload(false)}
                className="flex-1 bg-gray-100 border-2 border-gray-400 py-2 font-mono text-xs hover:bg-gray-200"
                disabled={bulkSaving}
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
