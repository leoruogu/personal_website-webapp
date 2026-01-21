import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { RichTextEditor } from '../components/RichTextEditor';
import { ImageUploader } from '../components/ImageUploader';

type Section = 'home' | 'products' | 'finance' | 'other-things' | 'fine-arts' | 'photography';

export function Admin() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>('home');
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const auth = sessionStorage.getItem('admin_authenticated');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_authenticated', 'true');
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_authenticated');
    navigate('/');
  };

  const showSaveMessage = () => {
    setSaveMessage('Saved successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-200 flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="bg-white border-2 border-gray-400 p-4">
            <div className="text-center mb-4">
              <div className="font-mono text-xs text-gray-600 mb-2">[ ADMIN LOGIN ]</div>
              <div className="text-lg font-bold">RESTRICTED ACCESS</div>
            </div>
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="block text-xs font-mono mb-1">PASSWORD:</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-2 py-1 border-2 border-gray-400 font-mono text-sm focus:outline-none focus:border-black"
                  autoFocus
                />
                <label className="flex items-center mt-1 text-xs">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(e) => setShowPassword(e.target.checked)}
                    className="mr-1"
                  />
                  <span className="font-mono">SHOW</span>
                </label>
              </div>
              {error && (
                <div className="bg-red-100 border border-red-400 px-2 py-1 mb-3 text-xs font-mono">
                  ERROR: {error}
                </div>
              )}
              <button
                type="submit"
                className="w-full bg-gray-300 border-2 border-gray-500 px-3 py-2 font-mono text-sm hover:bg-gray-400 active:border-gray-700"
              >
                [ LOGIN ]
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-200">
      <header className="bg-white border-b-2 border-black">
        <div className="max-w-full px-4 py-2 flex items-center justify-between">
          <h1 className="font-mono text-sm">ADMIN PANEL v1.0</h1>
          <button
            onClick={handleLogout}
            className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
          >
            LOGOUT
          </button>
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
                  { id: 'finance', label: 'FINANCE' },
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
            {activeSection === 'finance' && <FinanceEditor onSave={showSaveMessage} />}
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

  useEffect(() => {
    const saved = localStorage.getItem('admin_home');
    if (saved) {
      const data = JSON.parse(saved);
      setBio(data.bio || { title: '', description: '' });
      setWork(data.work || ['']);
      setEducation(data.education || [{ degree: '', school: '', year: '', description: '' }]);
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_home', JSON.stringify({ bio, work, education }));
    onSave();
  };

  const addWork = () => setWork([...work, '']);
  const removeWork = (index: number) => setWork(work.filter((_, i) => i !== index));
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
                {work.length > 1 && (
                  <button
                    onClick={() => removeWork(index)}
                    className="bg-red-100 border border-red-400 px-2 text-xs font-mono hover:bg-red-200"
                  >
                    DEL
                  </button>
                )}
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
      >
        [ SAVE CHANGES ]
      </button>
    </div>
  );
}

// Products Editor Component
function ProductsEditor({ onSave }: { onSave: () => void }) {
  const [products, setProducts] = useState<Array<{
    title: string;
    description: string;
    link: string;
    status: string;
    year: string;
    coText: string;
    imageUrl: string;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('admin_products');
    if (saved) {
      setProducts(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_products', JSON.stringify(products));
    setEditingIndex(null);
    onSave();
  };

  const addProduct = () => {
    setProducts([...products, { title: '', description: '', link: '', status: '', year: '', coText: '', imageUrl: '' }]);
    setEditingIndex(products.length);
  };

  const removeProduct = (index: number) => {
    setProducts(products.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const updateProduct = (index: number, field: string, value: string) => {
    const updated = [...products];
    updated[index] = { ...updated[index], [field]: value };
    setProducts(updated);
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

      <div className="space-y-2">
        {products.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO PRODUCTS DEFINED</div>
        ) : (
          products.map((product, index) => (
            <div key={index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                    >
                      CLOSE
                    </button>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TITLE:</label>
                    <input
                      type="text"
                      value={product.title}
                      onChange={(e) => updateProduct(index, 'title', e.target.value)}
                      placeholder="Product Title"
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
                  <div className="grid grid-cols-3 gap-2">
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
                    <div>
                      <label className="block text-xs font-mono mb-1">YEAR:</label>
                      <input
                        type="text"
                        value={product.year}
                        onChange={(e) => updateProduct(index, 'year', e.target.value)}
                        placeholder="Year"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono mb-1">CO-TEXT:</label>
                      <input
                        type="text"
                        value={product.coText}
                        onChange={(e) => updateProduct(index, 'coText', e.target.value)}
                        placeholder="Co-text (after year)"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">LINK URL:</label>
                    <input
                      type="text"
                      value={product.link}
                      onChange={(e) => updateProduct(index, 'link', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <ImageUploader
                      value={product.imageUrl}
                      onChange={(url) => updateProduct(index, 'imageUrl', url)}
                      label="Product Image"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                    >
                      SAVE
                    </button>
                    <button
                      onClick={() => removeProduct(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-3">
                    {product.imageUrl && (
                      <img
                        src={product.imageUrl}
                        alt={product.title}
                        className="w-20 h-20 object-cover border border-gray-400"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-sm mb-1">{product.title || '[UNTITLED]'}</div>
                          <div 
                            className="text-xs text-gray-600 mb-1"
                            dangerouslySetInnerHTML={{ __html: product.description || 'No description' }}
                          />
                          <div className="text-xs font-mono text-gray-500">
                            {product.status && <span>STATUS: {product.status}</span>}
                            {product.year && <span> | {product.year}</span>}
                            {product.coText && <span> · {product.coText}</span>}
                            {product.link && <span> | <a href={product.link} target="_blank" rel="noopener noreferrer" className="underline">LINK</a></span>}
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

// Finance Editor Component
function FinanceEditor({ onSave }: { onSave: () => void }) {
  const [experiences, setExperiences] = useState<Array<{
    role: string;
    company: string;
    period: string;
    description: string;
    location: string;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('admin_finance');
    if (saved) {
      setExperiences(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_finance', JSON.stringify(experiences));
    setEditingIndex(null);
    onSave();
  };

  const addExperience = () => {
    setExperiences([...experiences, { role: '', company: '', period: '', description: '', location: '' }]);
    setEditingIndex(experiences.length);
  };

  const removeExperience = (index: number) => {
    setExperiences(experiences.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const updateExperience = (index: number, field: string, value: string) => {
    const updated = [...experiences];
    updated[index] = { ...updated[index], [field]: value };
    setExperiences(updated);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">FINANCE EDITOR</span>
        <button
          onClick={addExperience}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      <div className="space-y-2">
        {experiences.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO EXPERIENCES DEFINED</div>
        ) : (
          experiences.map((exp, index) => (
            <div key={index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                    >
                      CLOSE
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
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
                      <label className="block text-xs font-mono mb-1">ROLE / TITLE:</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => updateExperience(index, 'role', e.target.value)}
                        placeholder="Role / Title"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-mono mb-1">PERIOD:</label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => updateExperience(index, 'period', e.target.value)}
                        placeholder="Period (e.g., 2020-2023)"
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
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">DESCRIPTION:</label>
                    <RichTextEditor
                      value={exp.description}
                      onChange={(value) => updateExperience(index, 'description', value)}
                      placeholder="Description..."
                      rows={4}
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                    >
                      SAVE
                    </button>
                    <button
                      onClick={() => removeExperience(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-mono text-sm mb-1">{exp.company || '[NO COMPANY]'} - {exp.role || '[UNTITLED]'}</div>
                      <div className="text-xs font-mono text-gray-500 mb-1">
                        {exp.period}
                        {exp.location && <span> | {exp.location}</span>}
                      </div>
                      <div 
                        className="text-xs text-gray-600"
                        dangerouslySetInnerHTML={{ __html: exp.description || 'No description' }}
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
    title: string;
    description: string;
    link: string;
    status: string;
    year: string;
    coText: string;
    imageUrl: string;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('admin_other_things');
    if (saved) {
      setProjects(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_other_things', JSON.stringify(projects));
    setEditingIndex(null);
    onSave();
  };

  const addProject = () => {
    setProjects([...projects, { title: '', description: '', link: '', status: '', year: '', coText: '', imageUrl: '' }]);
    setEditingIndex(projects.length);
  };

  const removeProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const updateProject = (index: number, field: string, value: string) => {
    const updated = [...projects];
    updated[index] = { ...updated[index], [field]: value };
    setProjects(updated);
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

      <div className="space-y-2">
        {projects.length === 0 ? (
          <div className="text-center py-8 text-xs font-mono text-gray-500">NO PROJECTS DEFINED</div>
        ) : (
          projects.map((project, index) => (
            <div key={index} className="border border-gray-400 p-2">
              {editingIndex === index ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
                    <span className="text-xs font-mono">EDIT MODE</span>
                    <button
                      onClick={() => setEditingIndex(null)}
                      className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
                    >
                      CLOSE
                    </button>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">TITLE:</label>
                    <input
                      type="text"
                      value={project.title}
                      onChange={(e) => updateProject(index, 'title', e.target.value)}
                      placeholder="Project Title"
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
                  <div className="grid grid-cols-3 gap-2">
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
                    <div>
                      <label className="block text-xs font-mono mb-1">YEAR:</label>
                      <input
                        type="text"
                        value={project.year}
                        onChange={(e) => updateProject(index, 'year', e.target.value)}
                        placeholder="Year"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono mb-1">CO-TEXT:</label>
                      <input
                        type="text"
                        value={project.coText}
                        onChange={(e) => updateProject(index, 'coText', e.target.value)}
                        placeholder="Co-text (after year)"
                        className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-mono mb-1">LINK URL:</label>
                    <input
                      type="text"
                      value={project.link}
                      onChange={(e) => updateProject(index, 'link', e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <ImageUploader
                      value={project.imageUrl}
                      onChange={(url) => updateProject(index, 'imageUrl', url)}
                      label="Project Image"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
                    >
                      SAVE
                    </button>
                    <button
                      onClick={() => removeProject(index)}
                      className="bg-red-100 border border-red-400 px-3 py-1 text-xs font-mono hover:bg-red-200"
                    >
                      DELETE
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex gap-3">
                    {project.imageUrl && (
                      <img
                        src={project.imageUrl}
                        alt={project.title}
                        className="w-20 h-20 object-cover border border-gray-400"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-mono text-sm mb-1">{project.title || '[UNTITLED]'}</div>
                          <div 
                            className="text-xs text-gray-600 mb-1"
                            dangerouslySetInnerHTML={{ __html: project.description || 'No description' }}
                          />
                          <div className="text-xs font-mono text-gray-500">
                            {project.status && <span>STATUS: {project.status}</span>}
                            {project.year && <span> | {project.year}</span>}
                            {project.coText && <span> · {project.coText}</span>}
                            {project.link && <span> | <a href={project.link} target="_blank" rel="noopener noreferrer" className="underline">LINK</a></span>}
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
    title: string;
    medium: string;
    year: string;
    dimensions: string;
    imageUrl: string;
    description: string;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('admin_fine_arts');
    if (saved) {
      setArtworks(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_fine_arts', JSON.stringify(artworks));
    setEditingIndex(null);
    onSave();
  };

  const addArtwork = () => {
    setArtworks([...artworks, { title: '', medium: '', year: '', dimensions: '', imageUrl: '', description: '' }]);
    setEditingIndex(artworks.length);
  };

  const removeArtwork = (index: number) => {
    setArtworks(artworks.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const updateArtwork = (index: number, field: string, value: string) => {
    const updated = [...artworks];
    updated[index] = { ...updated[index], [field]: value };
    setArtworks(updated);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">FINE ARTS EDITOR</span>
        <button
          onClick={addArtwork}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      {editingIndex !== null && (
        <div className="border border-gray-400 p-2 mb-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
              <span className="text-xs font-mono">EDIT MODE</span>
              <button
                onClick={() => setEditingIndex(null)}
                className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
              >
                CLOSE
              </button>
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
                onClick={handleSave}
                className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
              >
                SAVE
              </button>
              <button
                onClick={() => removeArtwork(editingIndex)}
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
              key={index}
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
    </div>
  );
}

// Photography Editor Component
function PhotographyEditor({ onSave }: { onSave: () => void }) {
  const [photos, setPhotos] = useState<Array<{
    title: string;
    imageUrl: string;
    category: string;
    album: string;
    location: string;
    date: string;
    latitude: string;
    longitude: string;
  }>>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('admin_photography');
    if (saved) {
      setPhotos(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('admin_photography', JSON.stringify(photos));
    setEditingIndex(null);
    onSave();
  };

  const addPhoto = () => {
    setPhotos([...photos, { title: '', imageUrl: '', category: '', album: '', location: '', date: '', latitude: '', longitude: '' }]);
    setEditingIndex(photos.length);
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  };

  const updatePhoto = (index: number, field: string, value: string) => {
    const updated = [...photos];
    updated[index] = { ...updated[index], [field]: value };
    setPhotos(updated);
  };

  return (
    <div className="bg-white border-2 border-gray-400 p-3">
      <div className="bg-gray-300 border border-gray-400 px-2 py-1 mb-3 -m-3 mb-3 flex items-center justify-between">
        <span className="font-mono text-xs">PHOTOGRAPHY EDITOR</span>
        <button
          onClick={addPhoto}
          className="bg-white border border-gray-600 px-2 py-1 text-xs font-mono hover:bg-gray-100"
        >
          [+] NEW
        </button>
      </div>

      {editingIndex !== null && (
        <div className="border border-gray-400 p-2 mb-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-gray-300">
              <span className="text-xs font-mono">EDIT MODE</span>
              <button
                onClick={() => setEditingIndex(null)}
                className="bg-gray-200 border border-gray-400 px-2 text-xs font-mono hover:bg-gray-300"
              >
                CLOSE
              </button>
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
                <input
                  type="text"
                  value={photos[editingIndex]?.location || ''}
                  onChange={(e) => updatePhoto(editingIndex, 'location', e.target.value)}
                  placeholder="Location (e.g., Tokyo, Japan)"
                  className="w-full px-2 py-1 border border-gray-400 text-sm focus:outline-none focus:border-black"
                />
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
                onClick={handleSave}
                className="bg-gray-300 border border-gray-600 px-3 py-1 text-xs font-mono hover:bg-gray-400"
              >
                SAVE
              </button>
              <button
                onClick={() => removePhoto(editingIndex)}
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
              key={index}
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
    </div>
  );
}