import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Camera, Check, ChevronDown, ChevronUp, CircleUserRound, Cloud, Download, ExternalLink, FileUp, ImagePlus, Layers3, LogOut, Plus, Save, Settings2, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';
import { Seo } from '../components/ui/Seo.jsx';
import { Logo } from '../components/ui/Logo.jsx';
import { usePortfolio } from '../services/usePortfolio.js';
import { jsonEquivalent } from '../services/jsonEquivalent.js';
import { compressImageFile, seedSnapshot, uploadPortfolioMedia } from '../services/portfolioStore.js';
import { validatePortfolioBackup } from '../services/portfolioBackup.js';
import { normalizePortfolioMediaRefs } from '../services/portfolioMedia.js';
import { safeHttpsUrl } from '../services/safeUrls.js';

const tabs = [
  { id: 'photography', number: '01', label: 'Photography', icon: Camera },
  { id: 'design', number: '02', label: 'Design Works', icon: Layers3 },
  { id: 'experience', number: '03', label: 'Experience', icon: Settings2 },
  { id: 'about', number: '04', label: 'About Me', icon: CircleUserRound },
];
const categories = ['Photography', 'Design', 'Organization', 'Education'];
const designCategories = ['Automotive Poster', 'Event & Branding', 'Social Media'];

const makeId = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const clone = (value) => JSON.parse(JSON.stringify(value));
const moveItem = (items, from, to) => {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });
}

function TextField({ label, value, onChange, placeholder = '', type = 'text', required = false, ...props }) {
  return <label className="admin-field"><span>{label}</span><input type={type} value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} required={required} {...props} /></label>;
}

function TextAreaField({ label, value, onChange, placeholder = '', rows = 3, ...props }) {
  return <label className="admin-field"><span>{label}</span><textarea value={value || ''} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} rows={rows} {...props} /></label>;
}

function SelectField({ label, value, onChange, options }) {
  return <label className="admin-field"><span>{label}</span><select value={value || ''} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option value={option} key={option}>{option || 'Choose a category'}</option>)}</select></label>;
}

function CheckboxField({ label, checked, onChange }) {
  return <label className="admin-checkbox"><input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} />{label}</label>;
}

function ActionButton({ children, variant = 'ghost', ...props }) {
  return <button type="button" className={`button button-${variant}`} {...props}>{children}</button>;
}

async function confirmRemoval(title, text) {
  const response = await Swal.fire({
    title,
    text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Delete',
    cancelButtonText: 'Keep it',
    customClass: { popup: 'ajinot-swal-popup', title: 'ajinot-swal-title', htmlContainer: 'ajinot-swal-body', confirmButton: 'ajinot-swal-confirm' },
    buttonsStyling: false,
  });
  return response.isConfirmed;
}

export default function AdminPage() {
  const {
    portfolio, loading, mode, modeError, isAuthenticated, login, logout, savePortfolio, saveProfileSettings, resetPortfolio, supabase,
  } = usePortfolio();
  const [draft, setDraft] = useState(portfolio);
  const [profileDraft, setProfileDraft] = useState(portfolio.about);
  const [savedProfile, setSavedProfile] = useState(portfolio.about);
  const [tab, setTab] = useState('photography');
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState('success');
  const [busy, setBusy] = useState(false);
  const [loginValues, setLoginValues] = useState({ email: '', password: '', passcode: '' });
  const [loginError, setLoginError] = useState('');
  const [collectionId, setCollectionId] = useState(portfolio.photographyCollections[0]?.id || '');
  const [collectionEditor, setCollectionEditor] = useState(null);
  const [selectedPhotoId, setSelectedPhotoId] = useState('');
  const [photoEditor, setPhotoEditor] = useState(null);
  const [designId, setDesignId] = useState(portfolio.designItems[0]?.id || '');
  const [designEditor, setDesignEditor] = useState(null);
  const [experienceId, setExperienceId] = useState(portfolio.experience[0]?.id || '');
  const [experienceEditor, setExperienceEditor] = useState(null);
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [uploading, setUploading] = useState(false);
  const [orderDirty, setOrderDirty] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [draggedPhotoId, setDraggedPhotoId] = useState('');
  const [draggedDesignId, setDraggedDesignId] = useState('');
  const [draggingOver, setDraggingOver] = useState(false);
  const photoInput = useRef(null);
  const designInput = useRef(null);
  const avatarInput = useRef(null);

  useEffect(() => {
    setDraft(portfolio);
    setProfileDraft(portfolio.about);
    setSavedProfile(portfolio.about);
  }, [portfolio]);

  const activeCollection = draft.photographyCollections.find((item) => item.id === collectionId) || draft.photographyCollections[0];
  const activeDesign = draft.designItems.find((item) => item.id === designId) || draft.designItems[0];
  const activeExperience = draft.experience.find((item) => item.id === experienceId) || draft.experience[0];
  const visibleExperience = useMemo(() => experienceFilter === 'All' ? draft.experience : draft.experience.filter((item) => item.category === experienceFilter), [draft.experience, experienceFilter]);
  const profileDirty = !jsonEquivalent(profileDraft, savedProfile);

  useEffect(() => {
    if (!profileDirty) return undefined;
    const warnBeforeLeave = (event) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warnBeforeLeave);
    return () => window.removeEventListener('beforeunload', warnBeforeLeave);
  }, [profileDirty]);

  useEffect(() => {
    if (!activeCollection) setCollectionEditor(null);
    else setCollectionEditor(clone(activeCollection));
    setSelectedPhotoId(activeCollection?.photos[0]?.id || '');
  }, [collectionId, activeCollection]);

  useEffect(() => {
    const photo = activeCollection?.photos.find((item) => item.id === selectedPhotoId);
    setPhotoEditor(photo ? clone(photo) : null);
  }, [selectedPhotoId, activeCollection?.photos]);

  useEffect(() => {
    setDesignEditor(activeDesign ? clone(activeDesign) : null);
  }, [designId, activeDesign]);

  useEffect(() => {
    setExperienceEditor(activeExperience ? clone(activeExperience) : null);
  }, [experienceId, activeExperience]);

  const notify = (text, kind = 'success') => {
    setMessage(text);
    setMessageKind(kind);
    window.setTimeout(() => setMessage(''), 4000);
  };

  const persist = async (next, successText = 'Changes saved.') => {
    setBusy(true);
    try {
      await savePortfolio(next);
      setDraft(next);
      setOrderDirty(false);
      notify(successText);
      return true;
    } catch (error) {
      notify(error.message || 'Could not save the changes.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async () => {
    const snapshot = clone(profileDraft);
    const unsafeCv = snapshot.cvUrl?.trim() && !safeHttpsUrl(snapshot.cvUrl);
    const unsafeSocial = (snapshot.socials || []).some((social) => social.url?.trim() && !safeHttpsUrl(social.url));
    if (unsafeCv || unsafeSocial) {
      notify('Use a valid HTTPS URL for the CV and social links.', 'error');
      return false;
    }
    snapshot.cvUrl = safeHttpsUrl(snapshot.cvUrl);
    snapshot.socials = (snapshot.socials || []).map((social) => ({ ...social, url: safeHttpsUrl(social.url) }));
    const next = { ...portfolio, about: snapshot };
    setBusy(true);
    try {
      await saveProfileSettings(snapshot);
      setDraft(next);
      setProfileDraft(snapshot);
      setSavedProfile(snapshot);
      setOrderDirty(false);
      notify('Profile changes saved.');
      return true;
    } catch (error) {
      notify(error.message || 'Could not save the profile changes.', 'error');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const switchTab = async (nextTab) => {
    if (tab === 'about' && profileDirty) {
      const result = await Swal.fire({
        title: 'Unsaved profile changes',
        text: 'Save these changes before switching tabs?',
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: 'Save and switch',
        denyButtonText: 'Discard and switch',
        cancelButtonText: 'Stay here',
        customClass: { popup: 'ajinot-swal-popup', title: 'ajinot-swal-title', htmlContainer: 'ajinot-swal-body', confirmButton: 'ajinot-swal-confirm' },
        buttonsStyling: false,
      });
      if (result.isConfirmed) {
        if (!(await saveProfile())) return;
      } else if (!result.isDenied) return;
    }
    setTab(nextTab);
    setMessage('');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    setBusy(true);
    try {
      await login(loginValues);
    } catch (error) {
      setLoginError(error.message || 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const exportBackup = () => {
    const backupPortfolio = normalizePortfolioMediaRefs(portfolio);
    const blob = new Blob([JSON.stringify({ app: 'AJINOT Portfolio', version: 1, exportedAt: new Date().toISOString(), portfolio: backupPortfolio }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ajinot-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const imported = validatePortfolioBackup(parsed);
      if (await persist(imported, 'Backup restored.')) setProfileDraft(imported.about);
    } catch (error) {
      notify(error.message || 'Could not read this backup.', 'error');
    } finally {
      event.target.value = '';
    }
  };

  const resetData = async () => {
    const confirmed = await confirmRemoval('Reset portfolio data?', 'This replaces the current content with the original AJINOT seed data.');
    if (!confirmed) return;
    setBusy(true);
    try {
      const next = await resetPortfolio();
      setDraft(next);
      setProfileDraft(next.about);
      setCollectionId(next.photographyCollections[0]?.id || '');
      setDesignId(next.designItems[0]?.id || '');
      setExperienceId(next.experience[0]?.id || '');
      notify('The original seed data has been restored.');
    } catch (error) {
      notify(error.message || 'Could not reset the data.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const saveCollection = async () => {
    if (!collectionEditor?.title.trim()) return notify('Add a collection title first.', 'error');
    const exists = draft.photographyCollections.some((item) => item.id === collectionEditor.id);
    const photographyCollections = exists
      ? draft.photographyCollections.map((item) => item.id === collectionEditor.id ? collectionEditor : item)
      : [...draft.photographyCollections, collectionEditor];
    const next = { ...draft, photographyCollections };
    if (await persist(next, 'Collection saved.')) setCollectionId(collectionEditor.id);
  };

  const newCollection = () => {
    const id = String(Date.now());
    const index = String(draft.photographyCollections.length + 1).padStart(2, '0');
    const newItem = { id, index, title: 'New collection', subtitle: '', description: '', date: '', location: '', published: true, coverImage: '', photos: [] };
    setDraft({ ...draft, photographyCollections: [...draft.photographyCollections, newItem] });
    setCollectionId(id);
    setCollectionEditor(newItem);
  };

  const removeCollection = async (id) => {
    if (!(await confirmRemoval('Delete collection?', 'Its photos will also be removed from the portfolio.'))) return;
    const photographyCollections = draft.photographyCollections.filter((item) => item.id !== id);
    const next = { ...draft, photographyCollections };
    if (await persist(next, 'Collection deleted.')) setCollectionId(photographyCollections[0]?.id || '');
  };

  const reorderCollection = async (index, offset) => {
    const moved = moveItem(draft.photographyCollections, index, index + offset).map((item, order) => ({ ...item, index: String(order + 1).padStart(2, '0') }));
    await persist({ ...draft, photographyCollections: moved }, 'Collection order saved.');
  };

  const addPhotos = async (files) => {
    if (!files.length || !activeCollection) return;
    setUploading(true);
    try {
      const additions = [];
      for (const [index, file] of [...files].entries()) {
        setUploadProgress(`Preparing ${index + 1} of ${files.length}…`);
        const compressed = await compressImageFile(file, 2000);
        const src = mode === 'supabase' && supabase ? await uploadPortfolioMedia(supabase, compressed, `photos/${activeCollection.id}`) : await fileToDataUrl(compressed);
        additions.push({ id: makeId(), src, alt: `${activeCollection.title} — frame ${String(activeCollection.photos.length + index + 1).padStart(2, '0')}`, caption: `Frame ${String(activeCollection.photos.length + index + 1).padStart(2, '0')}`, camera: '', lens: '', settings: '', published: true });
      }
      const photographyCollections = draft.photographyCollections.map((item) => item.id === activeCollection.id ? {
        ...item,
        photos: [...item.photos, ...additions],
        coverImage: item.coverImage || additions[0]?.src || '',
      } : item);
      await persist({ ...draft, photographyCollections }, `${additions.length} photo${additions.length === 1 ? '' : 's'} added.`);
      if (additions[0]) setSelectedPhotoId(additions[0].id);
    } catch (error) {
      notify(error.message || 'Photo upload failed.', 'error');
    } finally {
      setUploading(false);
      setUploadProgress('');
      if (photoInput.current) photoInput.current.value = '';
    }
  };

  const reorderPhoto = async (from, to) => {
    if (!activeCollection) return;
    const photos = moveItem(activeCollection.photos, from, to);
    const photographyCollections = draft.photographyCollections.map((item) => item.id === activeCollection.id ? { ...item, photos } : item);
    setDraft({ ...draft, photographyCollections });
    setOrderDirty(true);
  };

  const editPhoto = async () => {
    if (!activeCollection || !photoEditor) return;
    const photographyCollections = draft.photographyCollections.map((item) => item.id === activeCollection.id ? {
      ...item,
      photos: item.photos.map((photo) => photo.id === photoEditor.id ? photoEditor : photo),
    } : item);
    await persist({ ...draft, photographyCollections }, 'Photo details saved.');
  };

  const setCover = async (photo) => {
    if (!activeCollection) return;
    const photographyCollections = draft.photographyCollections.map((item) => item.id === activeCollection.id ? { ...item, coverImage: photo.src } : item);
    await persist({ ...draft, photographyCollections }, 'Collection cover updated.');
  };

  const deletePhoto = async (photo) => {
    if (!(await confirmRemoval('Delete this photo?', 'This removes the photo from its gallery.'))) return;
    const photographyCollections = draft.photographyCollections.map((item) => item.id === activeCollection.id ? {
      ...item,
      photos: item.photos.filter((candidate) => candidate.id !== photo.id),
      coverImage: item.coverImage === photo.src ? item.photos.find((candidate) => candidate.id !== photo.id)?.src || '' : item.coverImage,
    } : item);
    await persist({ ...draft, photographyCollections }, 'Photo deleted.');
    if (selectedPhotoId === photo.id) setSelectedPhotoId('');
  };

  const newDesign = () => {
    const item = { id: makeId(), title: 'New design work', category: designCategories[0], year: '', description: '', tools: [], images: [], coverImage: '', published: true };
    setDraft({ ...draft, designItems: [...draft.designItems, item] });
    setDesignId(item.id);
    setDesignEditor(item);
  };

  const saveDesign = async () => {
    if (!designEditor?.title.trim()) return notify('Add a project title first.', 'error');
    const exists = draft.designItems.some((item) => item.id === designEditor.id);
    const designItems = exists ? draft.designItems.map((item) => item.id === designEditor.id ? { ...designEditor, coverImage: designEditor.images?.[0] || designEditor.coverImage || '' } : item) : [...draft.designItems, designEditor];
    await persist({ ...draft, designItems }, 'Design work saved.');
  };

  const addDesignImages = async (files) => {
    if (!designEditor || !files.length) return;
    setUploading(true);
    try {
      const images = [...(designEditor.images || [])];
      for (const [index, file] of [...files].entries()) {
        setUploadProgress(`Preparing ${index + 1} of ${files.length}…`);
        const compressed = await compressImageFile(file, 2000);
        images.push(mode === 'supabase' && supabase ? await uploadPortfolioMedia(supabase, compressed, `design/${designEditor.id}`) : await fileToDataUrl(compressed));
      }
      const nextEditor = { ...designEditor, images, coverImage: images[0] || '' };
      setDesignEditor(nextEditor);
      const designItems = draft.designItems.map((item) => item.id === nextEditor.id ? nextEditor : item);
      if (!designItems.some((item) => item.id === nextEditor.id)) designItems.push(nextEditor);
      await persist({ ...draft, designItems }, `${files.length} design image${files.length === 1 ? '' : 's'} added.`);
    } catch (error) {
      notify(error.message || 'Design image upload failed.', 'error');
    } finally {
      setUploading(false);
      setUploadProgress('');
      if (designInput.current) designInput.current.value = '';
    }
  };

  const reorderDesign = async (from, to) => {
    const designItems = moveItem(draft.designItems, from, to);
    await persist({ ...draft, designItems }, 'Design order saved.');
  };

  const deleteDesign = async (item) => {
    if (!(await confirmRemoval('Delete this design work?', 'This removes it from the public design grid.'))) return;
    const designItems = draft.designItems.filter((candidate) => candidate.id !== item.id);
    if (await persist({ ...draft, designItems }, 'Design work deleted.')) setDesignId(designItems[0]?.id || '');
  };

  const newExperience = () => {
    const item = { id: makeId(), title: '', organization: '', category: 'Photography', startDate: '', endDate: '', summary: '', details: [], tools: [], published: true };
    setDraft({ ...draft, experience: [...draft.experience, item] });
    setExperienceId(item.id);
    setExperienceEditor(item);
  };

  const saveExperience = async () => {
    if (!experienceEditor?.title.trim() || !experienceEditor?.organization.trim()) return notify('Role and organization are required.', 'error');
    const exists = draft.experience.some((item) => item.id === experienceEditor.id);
    const experience = exists ? draft.experience.map((item) => item.id === experienceEditor.id ? experienceEditor : item) : [...draft.experience, experienceEditor];
    await persist({ ...draft, experience }, 'Experience entry saved.');
  };

  const reorderExperience = async (from, to) => {
    const experience = moveItem(draft.experience, from, to);
    await persist({ ...draft, experience }, 'Experience order saved.');
  };

  const deleteExperience = async (item) => {
    if (!(await confirmRemoval('Delete this experience entry?', 'This removes it from the public timeline.'))) return;
    const experience = draft.experience.filter((candidate) => candidate.id !== item.id);
    if (await persist({ ...draft, experience }, 'Experience entry deleted.')) setExperienceId(experience[0]?.id || '');
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 2000);
      const avatar = mode === 'supabase' && supabase ? await uploadPortfolioMedia(supabase, compressed, 'profile') : await fileToDataUrl(compressed);
      setProfileDraft({ ...profileDraft, avatar });
    } catch (error) {
      notify(error.message || 'The profile image could not be uploaded.', 'error');
    } finally {
      if (avatarInput.current) avatarInput.current.value = '';
    }
  };

  const reorderSocial = (index, offset) => setProfileDraft({ ...profileDraft, socials: moveItem(profileDraft.socials || [], index, index + offset) });

  if (loading) return <main className="admin-page"><Seo title="Admin" description="Owner-only AJINOT portfolio administration." noindex /><div className="admin-shell route-loading">Loading your portfolio…</div></main>;

  return (
    <main className="admin-page">
      <Seo title="Admin" description="Owner-only AJINOT portfolio administration." noindex />
      <div className="admin-shell">
        <header className="admin-header">
          <div className="admin-brand"><Logo /><div className="admin-brand-copy"><span>PORTFOLIO CONTROL</span></div></div>
          <div className="admin-header-actions">
            <span className={`admin-mode-status ${mode === 'supabase' ? 'is-remote' : ''}`}>{mode === 'local' ? 'MODE: LOCAL PREVIEW (IndexedDB)' : 'MODE: SUPABASE'}</span>
            {isAuthenticated && <ActionButton onClick={logout}><LogOut size={14} /> Sign out</ActionButton>}
            <Link className="admin-icon-button" to="/" aria-label="Return to portfolio"><ArrowLeft size={15} /></Link>
          </div>
        </header>

        {modeError && <div className="admin-message is-error" role="status">{modeError}{mode === 'supabase' && ' Run supabase/schema.sql, then check your project URL and anon key.'}</div>}

        {!isAuthenticated ? <section className="admin-login-wrap">
          <div className="admin-login-card">
            <span className="eyebrow"><ShieldCheck size={13} /> OWNER ACCESS</span>
            <h1 className="type-h2">Portfolio admin</h1>
            <p>{mode === 'local' ? 'Enter the local preview passcode to manage your portfolio on this browser.' : 'Sign in with the owner account connected to this Supabase project.'}</p>
            <form className="admin-form" onSubmit={handleLogin}>
              {mode === 'local' ? <TextField label="Passcode" value={loginValues.passcode} onChange={(passcode) => setLoginValues({ ...loginValues, passcode })} type="password" placeholder="Enter your passcode" required autoComplete="current-password" /> : <>
                <TextField label="Owner email" value={loginValues.email} onChange={(email) => setLoginValues({ ...loginValues, email })} type="email" placeholder="you@example.com" required autoComplete="username" />
                <TextField label="Password" value={loginValues.password} onChange={(password) => setLoginValues({ ...loginValues, password })} type="password" placeholder="Your password" required autoComplete="current-password" />
              </>}
              {loginError && <div className="admin-message is-error" role="alert">{loginError}</div>}
              <ActionButton variant="primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Open dashboard'} <ArrowRight size={15} /></ActionButton>
            </form>
            <p className="admin-login-note">Local preview uses the passcode in VITE_ADMIN_PASSCODE. Supabase mode uses email and password sign-in only.</p>
          </div>
        </section> : <>
          <section className="admin-intro">
            <div><span className="eyebrow">AJINOT / CONTENT MANAGER</span><h1 className="type-h2">Portfolio dashboard</h1><p>Update the work, timeline, and profile that appear on the public site.</p></div>
            {mode === 'local' && <div className="admin-editor-actions"><ActionButton onClick={exportBackup}><Download size={14} /> Export JSON Backup</ActionButton><label className="button button-ghost"><FileUp size={14} /> Import JSON Backup<input type="file" accept="application/json,.json" onChange={importBackup} hidden /></label><ActionButton onClick={resetData} disabled={busy}><Trash2 size={14} /> Reset to Seed Data</ActionButton></div>}
          </section>

          <nav className="admin-tabs" aria-label="Portfolio editor tabs">{tabs.map(({ id, number, label, icon: Icon }) => <button key={id} className={`admin-tab ${tab === id ? 'active' : ''}`} type="button" onClick={() => switchTab(id)} aria-current={tab === id ? 'page' : undefined}><span className="admin-tab-number">{number}</span><Icon size={14} />{label}</button>)}</nav>

          {message && <div className={`admin-message ${messageKind === 'error' ? 'is-error' : 'is-success'}`} role="status">{message}</div>}

          {tab === 'photography' && <section className="admin-panel" aria-labelledby="photography-admin-title">
            <div className="admin-panel-head"><div><h2 id="photography-admin-title" className="type-h3">Photography arranger</h2><p>Manage collection details, gallery order, covers, and image metadata.</p></div><div className="admin-panel-actions"><Link className="admin-preview-link" to={`/artwork/fotografi/${activeCollection?.id || '1'}`} target="_blank"><ExternalLink size={13} /> View Public Gallery</Link></div></div>
            <div className="admin-grid">
              <aside className="admin-card"><div className="admin-panel-head"><div><h3>Collections</h3><p>{draft.photographyCollections.length} total · change the order here.</p></div><ActionButton onClick={newCollection}><Plus size={14} /> New</ActionButton></div>
                <div className="admin-item-list">{draft.photographyCollections.map((collection, index) => <div className={`admin-item-row ${collection.id === activeCollection?.id ? 'selected' : ''}`} key={collection.id}><button type="button" onClick={() => setCollectionId(collection.id)}><strong><span className="admin-item-index">{collection.index}</span> {collection.title}</strong><small>{collection.photos.length} photos · {collection.published === false ? 'Hidden' : 'Published'}</small></button><button className="admin-icon-button" type="button" aria-label="Move collection up" onClick={() => reorderCollection(index, -1)}><ChevronUp size={14} /></button><button className="admin-icon-button" type="button" aria-label="Move collection down" onClick={() => reorderCollection(index, 1)}><ChevronDown size={14} /></button></div>)}{!draft.photographyCollections.length && <p className="admin-local-note">Create a collection to start arranging photos.</p>}</div>
              </aside>
              <div className="admin-form">
                {collectionEditor && <section className="admin-card"><div className="admin-panel-head"><div><h3>Collection details</h3><p>Title, description, date, and visibility.</p></div>{activeCollection && <button className="admin-icon-button is-danger" type="button" aria-label="Delete collection" onClick={() => removeCollection(activeCollection.id)}><Trash2 size={14} /></button>}</div>
                  <div className="admin-form"><div className="admin-field-row"><TextField label="Collection title" value={collectionEditor.title} onChange={(title) => setCollectionEditor({ ...collectionEditor, title })} required /><TextField label="Subtitle" value={collectionEditor.subtitle} onChange={(subtitle) => setCollectionEditor({ ...collectionEditor, subtitle })} /></div>
                    <TextAreaField label="Description" value={collectionEditor.description} onChange={(description) => setCollectionEditor({ ...collectionEditor, description })} rows={2} />
                    <div className="admin-field-row"><TextField label="Date" value={collectionEditor.date} onChange={(date) => setCollectionEditor({ ...collectionEditor, date })} placeholder="Optional" /><TextField label="Location" value={collectionEditor.location} onChange={(location) => setCollectionEditor({ ...collectionEditor, location })} placeholder="Optional" /></div>
                    <div className="admin-save-row"><CheckboxField label="Published on the public site" checked={collectionEditor.published !== false} onChange={(published) => setCollectionEditor({ ...collectionEditor, published })} /><ActionButton variant="primary" disabled={busy} onClick={saveCollection}><Save size={14} /> Save Collection</ActionButton></div>
                  </div>
                </section>}
                {activeCollection && <>
                  <section className="admin-card"><div className="admin-panel-head"><div><h3>Upload photos</h3><p>JPEG, PNG, or WebP · resized to a maximum 2000px edge.</p></div><Upload size={16} color="var(--accent)" /></div>
                    <label className={`admin-dropzone ${draggingOver ? 'is-dragging' : ''}`} onDragOver={(event) => { event.preventDefault(); setDraggingOver(true); }} onDragLeave={() => setDraggingOver(false)} onDrop={(event) => { event.preventDefault(); setDraggingOver(false); addPhotos(event.dataTransfer.files); }}>
                      <span><ImagePlus size={20} /><strong>Drop images here or choose files</strong><p>{uploading ? uploadProgress : 'Multiple images are supported. Captions and alt text can be added below.'}</p></span><input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => addPhotos(event.target.files)} />
                    </label>
                  </section>
                  <section className="admin-card"><div className="admin-panel-head"><div><h3>Visual photo arranger</h3><p>Drag tiles, use the arrows, or mark the cover photo.</p></div><div className="admin-editor-actions"><span className={orderDirty ? 'admin-published admin-hidden' : 'admin-published'}>{orderDirty ? 'UNSAVED ORDER' : busy ? 'SAVING…' : 'ORDER SAVED'}</span>{orderDirty && <ActionButton variant="primary" disabled={busy} onClick={() => persist(draft, 'Photo order saved.')}><Save size={13} /> Save Order</ActionButton>}</div></div>
                    <div className="admin-photo-grid">{activeCollection.photos.map((photo, index) => <div className={`admin-photo-tile ${activeCollection.coverImage === photo.src ? 'is-cover' : ''}`} key={photo.id} draggable onDragStart={() => setDraggedPhotoId(photo.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => { const from = activeCollection.photos.findIndex((item) => item.id === draggedPhotoId); reorderPhoto(from, index); setDraggedPhotoId(''); }}>
                      <img src={photo.src} alt={photo.alt || photo.caption || `Photo ${index + 1}`} />{activeCollection.coverImage === photo.src && <span className="admin-cover-badge">COVER</span>}
                      <div className="admin-photo-meta"><span>#{String(index + 1).padStart(2, '0')}</span><div className="admin-photo-actions"><button type="button" className="admin-icon-button" aria-label={`Move photo ${index + 1} up`} onClick={() => reorderPhoto(index, index - 1)}><ArrowUp size={12} /></button><button type="button" className="admin-icon-button" aria-label={`Move photo ${index + 1} down`} onClick={() => reorderPhoto(index, index + 1)}><ArrowDown size={12} /></button><button type="button" className="admin-icon-button" aria-label={`Edit photo ${index + 1}`} onClick={() => setSelectedPhotoId(photo.id)}><Settings2 size={12} /></button><button type="button" className="admin-icon-button" aria-label={`Set photo ${index + 1} as cover`} onClick={() => setCover(photo)}><Check size={12} /></button><button type="button" className="admin-icon-button is-danger" aria-label={`Delete photo ${index + 1}`} onClick={() => deletePhoto(photo)}><X size={12} /></button></div></div>
                    </div>)}{!activeCollection.photos.length && <p className="admin-local-note">This collection is empty. Add the first image above.</p>}</div>
                  </section>
                  {photoEditor && <section className="admin-card"><div className="admin-panel-head"><div><h3>Edit photo details</h3><p>Alt text describes the image. Caption appears under the frame.</p></div><span className="eyebrow">{selectedPhotoId}</span></div><div className="admin-field-row"><TextField label="Caption" value={photoEditor.caption} onChange={(caption) => setPhotoEditor({ ...photoEditor, caption })} /><TextField label="Alt text" value={photoEditor.alt} onChange={(alt) => setPhotoEditor({ ...photoEditor, alt })} /></div><div className="admin-field-row three"><TextField label="Camera" value={photoEditor.camera} onChange={(camera) => setPhotoEditor({ ...photoEditor, camera })} /><TextField label="Lens" value={photoEditor.lens} onChange={(lens) => setPhotoEditor({ ...photoEditor, lens })} /><TextField label="Settings" value={photoEditor.settings} onChange={(settings) => setPhotoEditor({ ...photoEditor, settings })} /></div><div className="admin-save-row"><CheckboxField label="Visible in gallery" checked={photoEditor.published !== false} onChange={(published) => setPhotoEditor({ ...photoEditor, published })} /><ActionButton variant="primary" onClick={editPhoto} disabled={busy}><Save size={14} /> Save Photo Details</ActionButton></div></section>}
                </>}
              </div>
            </div>
          </section>}

          {tab === 'design' && <section className="admin-panel" aria-labelledby="design-admin-title">
            <div className="admin-panel-head"><div><h2 id="design-admin-title" className="type-h3">Design works</h2><p>Upload projects, set their category, and choose what is visible.</p></div><div className="admin-panel-actions"><Link className="admin-preview-link" to="/artwork/design" target="_blank"><ExternalLink size={13} /> View Public Design</Link><ActionButton onClick={newDesign}><Plus size={14} /> New Project</ActionButton></div></div>
            <div className="admin-grid"><aside className="admin-card"><h3>Project order</h3><p>Use the arrow buttons or drag a project to change the public order.</p><div className="admin-item-list">{draft.designItems.map((item, index) => <div className={`admin-item-row ${item.id === activeDesign?.id ? 'selected' : ''}`} key={item.id} draggable onDragStart={() => setDraggedDesignId(item.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => { const from = draft.designItems.findIndex((candidate) => candidate.id === draggedDesignId); reorderDesign(from, index); setDraggedDesignId(''); }}><button type="button" onClick={() => setDesignId(item.id)}><strong>{item.title}</strong><small>{item.category} · {item.published === false ? 'Hidden' : 'Published'}</small></button><button className="admin-icon-button" type="button" aria-label="Move design up" onClick={() => reorderDesign(index, index - 1)}><ChevronUp size={14} /></button><button className="admin-icon-button" type="button" aria-label="Move design down" onClick={() => reorderDesign(index, index + 1)}><ChevronDown size={14} /></button></div>)}{!draft.designItems.length && <p className="admin-local-note">Add the first design project with New Project.</p>}</div></aside>
              <div className="admin-form">{designEditor && <section className="admin-card"><div className="admin-panel-head"><div><h3>Project details</h3><p>Project metadata and visibility.</p></div><button type="button" className="admin-icon-button is-danger" aria-label="Delete design work" onClick={() => deleteDesign(designEditor)}><Trash2 size={14} /></button></div>
                <div className="admin-form"><TextField label="Title" value={designEditor.title} onChange={(title) => setDesignEditor({ ...designEditor, title })} required /><div className="admin-field-row"><SelectField label="Category" value={designEditor.category} onChange={(category) => setDesignEditor({ ...designEditor, category })} options={designCategories} /><TextField label="Year" value={designEditor.year} onChange={(year) => setDesignEditor({ ...designEditor, year })} /></div><TextAreaField label="Description" value={designEditor.description} onChange={(description) => setDesignEditor({ ...designEditor, description })} rows={3} /><TextField label="Tools / tags (comma separated)" value={(designEditor.tools || []).join(', ')} onChange={(value) => setDesignEditor({ ...designEditor, tools: value.split(',').map((word) => word.trim()).filter(Boolean) })} /><CheckboxField label="Published on the public site" checked={designEditor.published !== false} onChange={(published) => setDesignEditor({ ...designEditor, published })} />
                  <div className="admin-dropzone" onDragOver={(event) => { event.preventDefault(); setDraggingOver(true); }} onDragLeave={() => setDraggingOver(false)} onDrop={(event) => { event.preventDefault(); setDraggingOver(false); addDesignImages(event.dataTransfer.files); }}><div><ImagePlus size={18} /><strong>Project images</strong><p>{uploading ? uploadProgress : 'Choose or drop one or more images.'}</p><button type="button" className="admin-icon-button" onClick={() => designInput.current?.click()} aria-label="Choose design images"><Upload size={13} /></button><input ref={designInput} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => addDesignImages(event.target.files)} hidden /></div></div>
                  {designEditor.images?.length > 0 && <div className="admin-photo-grid">{designEditor.images.map((image, index) => <div className={`admin-photo-tile ${designEditor.coverImage === image ? 'is-cover' : ''}`} key={`${image}-${index}`}><img src={image} alt={`${designEditor.title} image ${index + 1}`} /><div className="admin-photo-meta"><span>#{String(index + 1).padStart(2, '0')}</span><div className="admin-photo-actions"><button type="button" className="admin-icon-button" aria-label="Move image left" onClick={() => { const images = moveItem(designEditor.images, index, index - 1); setDesignEditor({ ...designEditor, images, coverImage: images[0] }); }}><ArrowLeft size={11} /></button><button type="button" className="admin-icon-button" aria-label="Move image right" onClick={() => { const images = moveItem(designEditor.images, index, index + 1); setDesignEditor({ ...designEditor, images, coverImage: images[0] }); }}><ArrowRight size={11} /></button><button type="button" className="admin-icon-button is-danger" aria-label="Remove image" onClick={() => { const images = designEditor.images.filter((_, imageIndex) => imageIndex !== index); setDesignEditor({ ...designEditor, images, coverImage: images[0] || '' }); }}><X size={11} /></button></div></div></div>)}</div>}
                  <div className="admin-save-row"><ActionButton variant="primary" disabled={busy} onClick={saveDesign}><Save size={14} /> Save Design</ActionButton></div>
                </div>
              </section>}</div>
            </div>
          </section>}

          {tab === 'experience' && <section className="admin-panel" aria-labelledby="experience-admin-title">
            <div className="admin-panel-head"><div><h2 id="experience-admin-title" className="type-h3">Experience timeline</h2><p>Edit role details, category, highlights, and public order.</p></div><div className="admin-panel-actions"><Link className="admin-preview-link" to="/experience" target="_blank"><ExternalLink size={13} /> View Public Experience</Link><ActionButton onClick={newExperience}><Plus size={14} /> New Entry</ActionButton></div></div>
            <div className="admin-tabs admin-subtabs"><button className={`admin-tab ${experienceFilter === 'All' ? 'active' : ''}`} type="button" onClick={() => setExperienceFilter('All')}>All</button>{categories.map((category) => <button className={`admin-tab ${experienceFilter === category ? 'active' : ''}`} type="button" onClick={() => setExperienceFilter(category)} key={category}>{category}</button>)}</div>
            <div className="admin-grid"><aside className="admin-card"><h3>Timeline order</h3><p>Use the arrow buttons or drag entries to reorder the public timeline.</p><div className="admin-item-list">{visibleExperience.map((item) => { const index = draft.experience.findIndex((candidate) => candidate.id === item.id); return <div className={`admin-item-row ${item.id === activeExperience?.id ? 'selected' : ''}`} key={item.id} draggable onDragStart={(event) => { event.dataTransfer.setData('text/plain', item.id); }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { const from = draft.experience.findIndex((candidate) => candidate.id === event.dataTransfer.getData('text/plain')); reorderExperience(from, index); }}><button type="button" onClick={() => setExperienceId(item.id)}><strong>{item.title || 'New experience'}</strong><small>{item.organization} · {item.category}</small></button><button className="admin-icon-button" type="button" aria-label="Move experience up" onClick={() => reorderExperience(index, index - 1)}><ChevronUp size={14} /></button><button className="admin-icon-button" type="button" aria-label="Move experience down" onClick={() => reorderExperience(index, index + 1)}><ChevronDown size={14} /></button></div>; })}{!visibleExperience.length && <p className="admin-local-note">No entries in this category.</p>}</div></aside>
              <div className="admin-form">{experienceEditor && <section className="admin-card"><div className="admin-panel-head"><div><h3>Entry details</h3><p>Use the wording and dates you want shown publicly.</p></div><button type="button" className="admin-icon-button is-danger" aria-label="Delete experience entry" onClick={() => deleteExperience(experienceEditor)}><Trash2 size={14} /></button></div>
                <div className="admin-form"><TextField label="Role / title" value={experienceEditor.title} onChange={(title) => setExperienceEditor({ ...experienceEditor, title })} required /><div className="admin-field-row"><TextField label="Organization / client" value={experienceEditor.organization} onChange={(organization) => setExperienceEditor({ ...experienceEditor, organization })} required /><SelectField label="Category" value={experienceEditor.category} onChange={(category) => setExperienceEditor({ ...experienceEditor, category })} options={categories} /></div><div className="admin-field-row"><TextField label="Timeframe" value={experienceEditor.startDate} onChange={(startDate) => setExperienceEditor({ ...experienceEditor, startDate })} placeholder="2025 or 2024 & 2025" /><TextField label="End timeframe" value={experienceEditor.endDate} onChange={(endDate) => setExperienceEditor({ ...experienceEditor, endDate })} placeholder="Optional" /></div><TextAreaField label="Summary" value={experienceEditor.summary} onChange={(summary) => setExperienceEditor({ ...experienceEditor, summary })} rows={3} /><TextAreaField label="Highlights (one per line)" value={(experienceEditor.details || []).join('\n')} onChange={(value) => setExperienceEditor({ ...experienceEditor, details: value.split('\n').map((item) => item.trim()).filter(Boolean) })} rows={4} /><TextField label="Tools / tags (comma separated)" value={(experienceEditor.tools || []).join(', ')} onChange={(value) => setExperienceEditor({ ...experienceEditor, tools: value.split(',').map((item) => item.trim()).filter(Boolean) })} /><CheckboxField label="Published on the public site" checked={experienceEditor.published !== false} onChange={(published) => setExperienceEditor({ ...experienceEditor, published })} /><div className="admin-save-row"><ActionButton variant="primary" disabled={busy} onClick={saveExperience}><Save size={14} /> Save Experience</ActionButton></div></div>
              </section>}</div>
            </div>
          </section>}

          {tab === 'about' && <section className="admin-panel" aria-labelledby="about-admin-title">
            <div className="admin-panel-head"><div><h2 id="about-admin-title" className="type-h3">About me & profile</h2><p>Profile changes appear on the opening and About pages after saving.</p></div><Link className="admin-preview-link" to="/about" target="_blank"><ExternalLink size={13} /> View Public About Me</Link></div>
            <div className="admin-grid">
              <section className="admin-card"><h3>Profile details</h3><p>Keep name, role, and biography current.</p><div className="admin-form" style={{ marginTop: 14 }}>
                <div className="admin-field-row"><TextField label="Brand wordmark" value={profileDraft.brand} onChange={(brand) => setProfileDraft({ ...profileDraft, brand })} /><TextField label="Full name" value={profileDraft.name} onChange={(name) => setProfileDraft({ ...profileDraft, name })} /></div>
                <div className="admin-field-row"><TextField label="Short name" value={profileDraft.shortName} onChange={(shortName) => setProfileDraft({ ...profileDraft, shortName })} /><TextField label="Role / headline" value={profileDraft.role} onChange={(role) => setProfileDraft({ ...profileDraft, role })} /></div>
                <TextField label="Opening tagline" value={profileDraft.tagline} onChange={(tagline) => setProfileDraft({ ...profileDraft, tagline })} />
                <TextAreaField label="Biography" value={profileDraft.bio} onChange={(bio) => setProfileDraft({ ...profileDraft, bio })} rows={5} />
                <TextAreaField label="Quote / statement" value={profileDraft.quote} onChange={(quote) => setProfileDraft({ ...profileDraft, quote })} rows={2} />
                <div className="admin-field-row"><TextField label="Years active" value={profileDraft.yearsActive} onChange={(yearsActive) => setProfileDraft({ ...profileDraft, yearsActive })} /><TextField label="CV URL (optional)" value={profileDraft.cvUrl} onChange={(cvUrl) => setProfileDraft({ ...profileDraft, cvUrl })} type="url" placeholder="https://" /></div>
                <TextField label="Focus tags (comma separated)" value={(profileDraft.highlights || []).join(', ')} onChange={(value) => setProfileDraft({ ...profileDraft, highlights: value.split(',').map((tag) => tag.trim()).filter(Boolean) })} />
                <div className="admin-save-row"><ActionButton variant="primary" disabled={busy || !profileDirty} onClick={saveProfile}><Save size={14} /> Save Profile Changes</ActionButton><span className="type-small">{profileDirty ? 'Unsaved changes' : 'All changes saved'}</span></div>
              </div></section>
              <div className="admin-form">
                <section className="admin-card"><h3>Profile avatar</h3><p>Upload an image or restore the editorial placeholder.</p><div className="admin-avatar-preview"><img src={profileDraft.avatar} alt="Profile preview" /></div><div className="admin-save-row"><input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadAvatar(event.target.files?.[0])} hidden /><ActionButton onClick={() => avatarInput.current?.click()}><Upload size={14} /> Upload Avatar</ActionButton><ActionButton onClick={() => setProfileDraft({ ...profileDraft, avatar: seedSnapshot().about.avatar })}>Reset Avatar</ActionButton></div></section>
                <section className="admin-card"><div className="admin-panel-head"><div><h3>Social links</h3><p>Only add verified public URLs.</p></div><ActionButton onClick={() => setProfileDraft({ ...profileDraft, socials: [...(profileDraft.socials || []), { name: '', handle: '', url: '', label: '' }] })}><Plus size={14} /> Add Link</ActionButton></div>
                  <div className="admin-links-list">{(profileDraft.socials || []).map((social, index) => <div className="admin-social-editor" key={`${social.url}-${index}`}><div className="admin-field-row"><TextField label="Platform" value={social.name} onChange={(name) => { const socials = [...profileDraft.socials]; socials[index] = { ...socials[index], name }; setProfileDraft({ ...profileDraft, socials }); }} /><TextField label="Handle" value={social.handle} onChange={(handle) => { const socials = [...profileDraft.socials]; socials[index] = { ...socials[index], handle }; setProfileDraft({ ...profileDraft, socials }); }} /></div><TextField label="URL" value={social.url} onChange={(url) => { const socials = [...profileDraft.socials]; socials[index] = { ...socials[index], url }; setProfileDraft({ ...profileDraft, socials }); }} type="url" placeholder="https://" /><div className="admin-editor-actions"><button type="button" className="admin-icon-button" aria-label="Move social link up" onClick={() => reorderSocial(index, -1)}><ChevronUp size={13} /></button><button type="button" className="admin-icon-button" aria-label="Move social link down" onClick={() => reorderSocial(index, 1)}><ChevronDown size={13} /></button><button type="button" className="admin-icon-button is-danger" aria-label="Remove social link" onClick={() => setProfileDraft({ ...profileDraft, socials: profileDraft.socials.filter((_, socialIndex) => socialIndex !== index) })}><Trash2 size={13} /></button></div></div>)}{!(profileDraft.socials || []).length && <p className="admin-local-note">No social links have been added yet.</p>}</div>
                </section>
              </div>
            </div>
          </section>}

          <section className="admin-local-note">{mode === 'local' ? <>Local mode stores portfolio text and compressed images in this browser only. Use <strong>Export JSON Backup</strong> before changing devices or clearing browser data. The local passcode is a convenience gate for the preview.</> : <><Cloud size={13} /> Supabase mode stores published data in the configured project. Public visitors can read content; owner writes require an authenticated Supabase account.</>}</section>
        </>}
      </div>
    </main>
  );
}
