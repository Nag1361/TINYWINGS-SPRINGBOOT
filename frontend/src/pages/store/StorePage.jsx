import { useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, BookOpen, Heart, MoonStar, Shirt, Sparkles, Sprout, Utensils } from 'lucide-react';
import { PageTransition } from '../../components/motion';
import { changeSave, loadShop, productDestination } from '../../services/store';
import { extractApiError } from '../../services/api';
import './store.css';

const motifs = {
  'clothing-comfort': [Shirt, '#f2dace', '#874937'],
  'developmental-toys': [BookOpen, '#e4e0f1', '#4c557d'],
  'feeding-nursing': [Utensils, '#f4e5c0', '#795128'],
  'nursery-sleep': [MoonStar, '#dbe6f0', '#3a537a'],
  'baby-care-hygiene': [Sparkles, '#dde9db', '#355944'],
};

function Cover({ item }) {
  const [Icon, background, color] = motifs[item.categorySlug] || [Sprout, '#dde9db', '#355944'];
  return <div className="ws-cover" aria-hidden="true" style={{ background, color }}>
    <span className="ws-halo"><Icon size={55} strokeWidth={1.3} /></span>
    <Sparkles className="ws-stars" size={20} strokeWidth={1.4} />
  </div>;
}

function Filters({ items }) {
  const [search, setSearch] = useSearchParams();
  function set(key, value) {
    const next = new URLSearchParams(search);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearch(next, { replace: true });
  }
  return <div className="ws-filters">
    <input type="search" value={search.get('q') || ''} placeholder="Search products or brands"
      aria-label="Search products or brands" onChange={e => set('q', e.target.value)} />
    {Object.entries({ categoryName: 'All categories', retailerName: 'All retailers', ageStageTag: 'All stages' })
      .map(([key, label]) => <select key={key} aria-label={label} value={search.get(key) || ''}
        onChange={e => set(key, e.target.value)}>
        <option value="">{label}</option>
        {[...new Set(items.map(p => p[key]))].sort().map(value => <option key={value}>{value}</option>)}
      </select>)}
    {search.size > 0 && <button onClick={() => setSearch({}, { replace: true })}>Clear filters</button>}
  </div>;
}

function Card({ item, detail, saved, busy, toggle, back }) {
  const url = productDestination(item);
  const to = '/store/product/' + encodeURIComponent(item.slug);
  const Heading = detail ? 'h1' : 'h2';
  return <article className={'ws-panel ws-card' + (detail ? ' ws-detail' : '')}>
    <Cover item={item} />
    <div className="ws-body">
      <p className="ws-label">{item.brandName || item.categoryName} · {item.ageStageTag}</p>
      {item.editorialBadge && <span className="text-sm font-semibold">{item.editorialBadge}</span>}
      <Heading>{detail ? item.title : <Link state={{ back }} to={to}>{item.title}</Link>}</Heading>
      <p className="ws-muted">{item.summary}</p>
      {detail && <>
        <p>{item.categoryName} · {item.retailerName}</p>
        {item.safetyNotes && <p>{item.safetyNotes}</p>}
        {item.affiliateTagged && <p className="text-sm">{item.retailerDisclosure}</p>}
        <p className="ws-muted text-sm">Check current prices, age guidance and availability on the retailer’s site. The retailer handles your order and returns.</p>
      </>}
      {!detail && <p className="text-sm font-semibold">{item.retailerName}{item.affiliateTagged && ' · Affiliate link'}</p>}
      <div className="ws-actions mt-auto pt-2">
        {detail ? (url ? <a className="ws-primary" href={url} target="_blank"
          rel={item.affiliateTagged ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}>
          Visit {item.retailerName} <ArrowUpRight size={17} /></a> : <span>Link unavailable</span>)
          : <Link state={{ back }} className="ws-primary" to={to}>View details</Link>}
        <button className="ws-chip" disabled={busy} aria-pressed={saved}
          aria-label={(saved ? 'Remove from wishlist · ' : 'Save to wishlist · ') + item.title}
          onClick={() => toggle(item.id, saved)}>
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save'}
        </button>
      </div>
    </div>
  </article>;
}

export default function StorePage({ wishlist = false }) {
  const { slug } = useParams();
  return <StoreContent key={slug ? 'product-' + slug : (wishlist ? 'saved' : 'all')} slug={slug} wishlist={wishlist} />;
}

function StoreContent({ slug, wishlist }) {
  const [search] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    loadShop(slug, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(e => {
      if (!controller.signal.aborted) setError(extractApiError(e));
    });
    return () => controller.abort();
  }, [slug, version]);

  async function toggle(id, remove) {
    setBusy(true);
    setError('');
    try {
      await changeSave(id, remove);
      setData(prev => prev && ({ ...prev,
        saved: remove ? prev.saved.filter(value => value !== id) : [...new Set([...prev.saved, id])] }));
    } catch (e) {
      setError(extractApiError(e));
    } finally {
      setBusy(false);
    }
  }

  const items = data?.products.filter(p => !wishlist || data.saved.includes(p.id)) || [];
  const query = (search.get('q') || '').trim().toLowerCase();
  const shown = slug ? items : items.filter(p =>
    [p.title, p.brandName, p.summary].join(' ').toLowerCase().includes(query) &&
    ['categoryName','ageStageTag','retailerName'].every(key => !search.get(key) || search.get(key) === p[key]));
  const path = wishlist ? '/store/wishlist' : '/store';
  const back = path + (search.size ? '?' + search.toString() : '');
  return <PageTransition><section className="ws">
    <header className="ws-header">
      {slug ? <BackLink /> : <div>
        <p className="ws-label">For parents</p>
        <h1>{wishlist ? 'Your wishlist' : 'Wings Store'}</h1>
        <p className="ws-muted">Save ideas here. Shop directly with the retailer.</p>
      </div>}
      {wishlist ? <Link className="ws-chip" to="/store"><ArrowLeft size={16} /> All products</Link>
        : <Link className="ws-chip" to="/store/wishlist"><Heart size={16} /> Wishlist {data && '(' + data.saved.length + ')'}</Link>}
    </header>
    {error && <p className="ws-panel p-4" role="alert">{error} <button className="underline" onClick={() => { setError(''); setData(null); setVersion(v => v + 1); }}>Reload</button></p>}
    {!data && !error && <p role="status">Opening the store…</p>}
    {data && <>
      {!slug && items.length > 0 && <Filters items={items} />}
      {!slug && shown.length > 0 && <p className="ws-muted text-sm" role="status">{shown.length} {shown.length === 1 ? 'product' : 'products'}</p>}
      <div className={slug ? '' : 'ws-grid'}>
        {shown.map(p => <Card key={p.id} item={p} detail={!!slug} back={back} saved={data.saved.includes(p.id)}
          busy={busy} toggle={toggle} />)}
      </div>
      {!shown.length && <div className="ws-panel p-8 text-center">
        {items.length ? 'No matches. Try clearing your filters.' : wishlist ? 'Tap Save on a product to keep it here.' : 'No products are available right now.'}
      </div>}
    </>}
  </section></PageTransition>;
}

function BackLink() {
  const { state } = useLocation();
  const back = state?.back || '';
  return <Link className="ws-chip" to={/^\/store(?:\/wishlist)?(?:\?|$)/.test(back) ? back : '/store'}>
    <ArrowLeft size={16} /> Back to products
  </Link>;
}
