import { useEffect, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { loadCatalog, productDestination, saveEntry } from '../../services/store';
import { extractApiError } from '../../services/api';
import '../store/store.css';

const names = { products: 'Product', categories: 'Category', retailers: 'Retailer' };
const definitions = {
  products: [
    ['title', 'Title', 180], ['slug', 'Slug (generated if empty)', 140, 'optional'],
    ['brandName', 'Brand', 120, 'optional'], ['ageStageTag', 'Stage', 40],
    ['categoryId', 'Category', 'categories'], ['retailerId', 'Retailer', 'retailers'],
    ['externalUrl', 'Direct HTTPS product link', 1000], ['summary', 'Description', 600],
    ['safetyNotes', 'Safety notes', 500, 'optional'], ['editorialBadge', 'Badge', 80, 'optional'],
    ['affiliateTagged', 'Affiliate link', 'flag'], ['featured', 'Feature first', 'flag'],
    ['active', 'Publish product', 'flag'],
  ],
  categories: [
    ['name', 'Name', 120], ['slug', 'Slug', 80], ['ageStageTag', 'Stage', 40],
    ['displayOrder', 'Sort order', 'number'], ['description', 'Description', 500, 'optional'],
    ['active', 'Enable category', 'flag'],
  ],
  retailers: [
    ['name', 'Name', 120], ['allowedDomains', 'Registered domains (read only)', 500],
    ['affiliateDisclosure', 'Disclosure', 500], ['enabled', 'Enable retailer', 'flag'],
  ],
};

function Editor({ kind, entry, catalog, onCancel, onSave }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const fields = {};
    for (const [name,, type] of definitions[kind]) {
      const raw = String(body.get(name) ?? '').trim();
      if (type === 'flag') fields[name] = body.has(name);
      else if (['number','categories','retailers'].includes(type)) fields[name] = Number(raw);
      else fields[name] = raw;
    }
    if (kind === 'products') {
      const retailer = catalog.retailers.find(r => r.id === fields.retailerId);
      if (!productDestination({ ...fields, retailerCode: retailer?.code })) {
        setError('Enter a direct HTTPS product link for this retailer. Short links and search pages are unsupported.');
        return;
      }
    }
    setBusy(true);
    setError('');
    try {
      await saveEntry(kind, entry.id, fields);
      onSave();
    } catch (e) {
      setError(extractApiError(e));
      setBusy(false);
    }
  }

  return <form className="ws-panel p-5 space-y-5" onSubmit={submit}>
    <h2>{entry.id ? 'Edit' : 'New'} {names[kind].toLowerCase()}</h2>
    <div className="ws-fields">
      {definitions[kind].map(([key, label, type, optional]) => {
        const value = entry[key] ?? (type === 'number' ? 0 : '');
        const attrs = { name: key, required: !optional, defaultValue: value };
        if (type === 'flag') return <label key={key} className="flex items-center gap-2">
          <input type="checkbox" name={key} defaultChecked={!!value} />{label}</label>;
        return <label key={key} className={type >= 500 ? 'col-span-full' : ''}>
          {label}
          {catalog[type] ? <select {...attrs}>
            <option value="">Choose…</option>
            {catalog[type].map(option => <option value={option.id} key={option.id}>{option.name}
              {(option.active ?? option.enabled) ? '' : ' (inactive)'}</option>)}
          </select> : type >= 500 && !['externalUrl','allowedDomains'].includes(key)
            ? <textarea {...attrs} rows={3} maxLength={type} />
            : <input {...attrs} maxLength={typeof type === 'number' ? type : undefined}
                readOnly={key === 'allowedDomains'}
                type={key === 'externalUrl' ? 'url' : type === 'number' ? 'number' : 'text'} />}
        </label>;
      })}
    </div>
    <p className="ws-muted text-sm">Only published products with an active category and retailer appear in the store. Uncheck the publish or enable box to hide an entry.</p>
    {error && <p role="alert">{error}</p>}
    <div className="ws-actions">
      <button className="ws-primary" disabled={busy} type="submit">{busy ? 'Saving…' : 'Save changes'}</button>
      <button className="ws-chip" disabled={busy} type="button" onClick={onCancel}>Cancel</button>
    </div>
  </form>;
}

export default function AdminCatalogPage() {
  const [kind, setKind] = useState('products');
  const [entry, setEntry] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    loadCatalog(ctrl.signal).then(data => {
      if (!ctrl.signal.aborted) setCatalog(data);
    }).catch(e => {
      if (!ctrl.signal.aborted) setError(extractApiError(e));
    });
    return () => ctrl.abort();
  }, [version]);

  function saved() {
    setEntry(null);
    setMessage(names[kind] + ' saved.');
    reload();
  }

  function reload() {
    setCatalog(null);
    setError('');
    setVersion(v => v + 1);
  }

  function status(item) {
    if (kind !== 'products') return (item.enabled ?? item.active) ? 'Enabled' : 'Hidden';
    if (!item.active) return 'Draft';
    return catalog.categories.some(c => c.id === item.categoryId && c.active) &&
      catalog.retailers.some(r => r.id === item.retailerId && r.enabled) ? 'Published' : 'Hidden';
  }

  return <section className="ws">
    <header className="ws-header"><div>
      <p className="ws-label">Wings Store</p>
      <h1>Store catalog</h1>
    </div>
    {catalog && !entry && kind !== 'retailers' && <button className="ws-primary"
      onClick={() => setEntry({})}><Plus size={17} /> Add {names[kind].toLowerCase()}</button>}
    </header>
    {!entry && <div className="ws-actions">
      {Object.keys(names).map(tab => <button className={kind === tab ? 'ws-primary' : 'ws-chip'}
        aria-pressed={kind === tab} key={tab} onClick={() => { setKind(tab); setMessage(''); }}>
        {tab[0].toUpperCase() + tab.slice(1)} {catalog && '(' + catalog[tab].length + ')'}
      </button>)}
    </div>}
    {error && <p role="alert">{error} <button className="underline" onClick={reload}>Retry</button></p>}
    {!catalog && !error && <p role="status">Opening catalog…</p>}
    {message && !entry && <p role="status">{message}</p>}
    {catalog && (entry
      ? <Editor kind={kind} entry={entry} catalog={catalog} onCancel={() => setEntry(null)} onSave={saved} />
      : <div className="ws-panel">
        {!catalog[kind].length && <p className="p-5">No entries yet.</p>}
        {catalog[kind].map(item => <div className="ws-row" key={item.id}>
          <div className="flex-1 min-w-0">
            <strong>{item.title || item.name}</strong>
            <p className="ws-muted text-sm">{item.retailerName || item.slug || item.code} · {status(item)}</p>
          </div>
          <button className="ws-chip" aria-label={'Edit ' + (item.title || item.name)}
            onClick={() => setEntry(item)}><Pencil size={15} /> Edit</button>
        </div>)}
      </div>)}
  </section>;
}
