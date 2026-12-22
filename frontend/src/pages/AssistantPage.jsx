import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  ExternalLink,
  Globe,
  History,
  MessageSquarePlus,
  RefreshCw,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PageTransition } from '../components/motion';
import { AlertBanner, ConfirmDialog, PageHeader } from '../components/ui';
import { useBaby } from '../context/useBaby';
import { extractApiError } from '../services/api';
import {
  createAiConversation,
  deleteAiConversation,
  getAiConversation,
  getAiStatus,
  listAiConversations,
  sendAiMessage,
} from '../services/aiService';

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
];

const SUGGESTED_CARDS = [
  {
    category: 'Sleep',
    prompt: 'What early sleep cues should I look for before overtiredness?',
  },
  {
    category: 'Growth',
    prompt: 'How can I understand my baby’s recorded growth measurements over time?',
  },
  {
    category: 'Nutrition',
    prompt: 'What gentle nutrition and feeding habits support healthy infant growth?',
  },
  {
    category: 'Play',
    prompt: 'How can I build safe, enjoyable tummy time and developmental play into our day?',
  },
  {
    category: 'Vaccines',
    prompt: 'What helpful questions about upcoming vaccinations can I bring to our pediatrician?',
  },
  {
    category: 'Essentials',
    prompt: 'Can you recommend helpful feeding or sleep essentials from Wings Store?',
  },
];

function AssistantAvatar({ thinking = false, size = 'md' }) {
  const reducedMotion = useReducedMotion();
  const dims = size === 'lg' ? 'h-11 w-11' : 'h-8 w-8';
  const iconDims = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <motion.div
      aria-hidden="true"
      animate={
        !reducedMotion && thinking
          ? { scale: [1, 1.07, 1], rotate: [0, 3, -3, 0] }
          : { scale: 1, rotate: 0 }
      }
      transition={
        thinking && !reducedMotion
          ? { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.2 }
      }
      className={`${dims} rounded-2xl bg-sage-600 text-white flex items-center justify-center shrink-0 shadow-xs`}
    >
      <Sparkles className={iconDims} />
    </motion.div>
  );
}

function TypingIndicator() {
  const reducedMotion = useReducedMotion();
  return (
    <div className="flex items-start gap-2.5">
      <AssistantAvatar thinking />
      <div className="rounded-2xl rounded-tl-md bg-cream border border-sage-200/80 px-4 py-3 text-sm text-muted flex items-center gap-2">
        <span>Wings Assistant is thinking</span>
        <span className="inline-flex gap-1" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <motion.span
              key={idx}
              className="h-1.5 w-1.5 rounded-full bg-sage-500"
              animate={reducedMotion ? { opacity: 0.7 } : { y: [0, -3, 0], opacity: [0.45, 1, 0.45] }}
              transition={
                reducedMotion
                  ? undefined
                  : { duration: 0.9, repeat: Infinity, delay: idx * 0.16, ease: 'easeInOut' }
              }
            />
          ))}
        </span>
      </div>
    </div>
  );
}

function AssistantSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5" aria-busy="true" aria-label="Loading Wings Assistant">
      <div className="lg:col-span-4 rounded-2xl bg-white border border-sage-200/80 p-4 space-y-3">
        <div className="h-4 w-28 rounded-lg tw-skeleton" />
        <div className="h-16 w-full rounded-xl tw-skeleton" />
        <div className="h-12 w-full rounded-xl tw-skeleton" />
        <div className="h-12 w-full rounded-xl tw-skeleton" />
      </div>
      <div className="lg:col-span-8 rounded-2xl bg-white border border-sage-200/80 p-5 space-y-4 min-h-[420px]">
        <div className="h-5 w-48 rounded-lg tw-skeleton" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
          <div className="h-20 rounded-xl tw-skeleton" />
          <div className="h-20 rounded-xl tw-skeleton" />
          <div className="h-20 rounded-xl tw-skeleton" />
          <div className="h-20 rounded-xl tw-skeleton" />
        </div>
      </div>
    </div>
  );
}

function ProductRecommendationCards({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <div className="mt-2.5 w-full max-w-[92%] space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-sage-700 flex items-center gap-1.5">
        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
        Verified Wings Store Catalog Picks
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-xl border border-sage-200/90 bg-white p-3.5 shadow-2xs flex flex-col justify-between gap-2"
          >
            <div className="space-y-1">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-ink leading-snug">{product.title}</p>
                {product.editorialBadge && (
                  <span className="shrink-0 rounded-full bg-sage-100 px-2 py-0.5 text-[10px] font-medium text-sage-700">
                    {product.editorialBadge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted">
                {product.brandName ? `${product.brandName} · ` : ''}
                {product.categoryName} · {product.ageStageTag}
              </p>
              <p className="text-[11px] text-muted line-clamp-2">{product.summary}</p>
            </div>
            <div className="pt-1 border-t border-sage-100 flex items-center justify-between gap-2">
              <span className="text-[10px] text-muted truncate">
                via {product.retailerName}
              </span>
              {product.externalUrl && (
                <a
                  href={product.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-sage-50 border border-sage-200 px-2.5 py-1 text-[11px] font-semibold text-sage-700 hover:bg-sage-100 transition-colors shrink-0"
                >
                  View
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
            {product.affiliateTagged && product.retailerDisclosure && (
              <p className="text-[10px] text-muted/90">{product.retailerDisclosure}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AssistantPage() {
  const { babies } = useBaby();
  const [status, setStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [includeBabyContext, setIncludeBabyContext] = useState(false);
  const [selectedBabyId, setSelectedBabyId] = useState('');
  const [language, setLanguage] = useState('en');
  const [draft, setDraft] = useState('');
  const [failedDraft, setFailedDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const bottomRef = useRef(null);

  const loadConversationDetail = useCallback(async (conversationId) => {
    setLoadingThread(true);
    setError('');
    try {
      const detail = await getAiConversation(conversationId);
      setActiveConversation(detail);
      if (detail?.preferredLanguage) {
        setLanguage(detail.preferredLanguage);
      }
      setSelectedBabyId(detail?.selectedBabyId ? String(detail.selectedBabyId) : '');
      setHistoryOpen(false);
    } catch (err) {
      setError(extractApiError(err, 'Could not load conversation messages.'));
    } finally {
      setLoadingThread(false);
    }
  }, []);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statusData, listData] = await Promise.all([
        getAiStatus(),
        listAiConversations(),
      ]);
      setStatus(statusData);
      setConversations(listData);
      if (listData.length > 0) {
        const detail = await getAiConversation(listData[0].id);
        setActiveConversation(detail);
        if (detail?.preferredLanguage) {
          setLanguage(detail.preferredLanguage);
        }
        setSelectedBabyId(detail?.selectedBabyId ? String(detail.selectedBabyId) : '');
      } else {
        setActiveConversation(null);
      }
    } catch (err) {
      setError(extractApiError(err, 'Could not load Wings Assistant.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError('');
      try {
        const [statusData, listData] = await Promise.all([
          getAiStatus(),
          listAiConversations(),
        ]);
        if (cancelled) return;
        setStatus(statusData);
        setConversations(listData);
        if (listData.length > 0) {
          const detail = await getAiConversation(listData[0].id);
          if (!cancelled) {
            setActiveConversation(detail);
            if (detail?.preferredLanguage) {
              setLanguage(detail.preferredLanguage);
            }
            setSelectedBabyId(detail?.selectedBabyId ? String(detail.selectedBabyId) : '');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractApiError(err, 'Could not load Wings Assistant.'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [activeConversation?.messages?.length, sending]);

  const handleStartNewConversation = async () => {
    if (!status?.configured) return;
    setError('');
    try {
      const consentEnabled = Boolean(status?.aiConsentGiven && includeBabyContext);
      const created = await createAiConversation({
        includeBabyContext: consentEnabled,
        preferredLanguage: language,
        selectedBabyId: consentEnabled && selectedBabyId ? Number(selectedBabyId) : null,
      });
      setConversations((prev) => [created, ...prev]);
      setActiveConversation({ ...created, messages: [] });
      setFailedDraft('');
      setHistoryOpen(false);
    } catch (err) {
      setError(extractApiError(err, 'Could not start a new conversation.'));
    }
  };

  const handleSend = async (textToSend) => {
    const clean = String(textToSend ?? draft).trim();
    if (!clean || !status?.configured || sending) return;
    setSending(true);
    setError('');
    setFailedDraft('');

    const consentEnabled = Boolean(status?.aiConsentGiven && includeBabyContext);
    const babyIdNum = consentEnabled && selectedBabyId ? Number(selectedBabyId) : null;

    try {
      let targetId = activeConversation?.id;
      if (!targetId) {
        const created = await createAiConversation({
          includeBabyContext: consentEnabled,
          preferredLanguage: language,
          selectedBabyId: babyIdNum,
        });
        targetId = created.id;
        setConversations((prev) => [created, ...prev]);
        setActiveConversation({ ...created, messages: [] });
      }

      const exchange = await sendAiMessage(targetId, clean, {
        preferredLanguage: language,
        selectedBabyId: babyIdNum,
      });
      setDraft('');
      setActiveConversation((prev) => {
        const priorMessages = prev?.id === targetId ? prev.messages || [] : [];
        return {
          ...exchange.conversation,
          messages: [...priorMessages, exchange.userMessage, exchange.assistantMessage],
        };
      });
      setConversations((prev) => {
        const without = prev.filter((item) => item.id !== exchange.conversation.id);
        return [exchange.conversation, ...without];
      });
    } catch (err) {
      setFailedDraft(clean);
      setError(extractApiError(err, 'Wings Assistant could not answer right now.'));
    } finally {
      setSending(false);
    }
  };

  const handleCopy = async (msg) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(msg.content);
      }
      setCopiedId(msg.id);
      setTimeout(() => {
        setCopiedId((current) => (current === msg.id ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAiConversation(deleteTarget.id);
      const remaining = conversations.filter((item) => item.id !== deleteTarget.id);
      setConversations(remaining);
      if (activeConversation?.id === deleteTarget.id) {
        if (remaining.length > 0) {
          await loadConversationDetail(remaining[0].id);
        } else {
          setActiveConversation(null);
        }
      }
      setDeleteTarget(null);
    } catch (err) {
      setError(extractApiError(err, 'Could not delete conversation.'));
    } finally {
      setDeleting(false);
    }
  };

  const maxChars = status?.maxMessageLength || 1500;
  const messages = activeConversation?.messages || [];

  const sidebarContent = (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink">Conversations</h2>
        <span className="text-xs text-muted">{conversations.length} saved</span>
      </div>

      {/* Language selector */}
      <div className="rounded-xl bg-cream p-3 border border-sage-100 space-y-2">
        <label htmlFor="ai-language-select" className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
          <Globe className="h-3.5 w-3.5 text-sage-600" aria-hidden="true" />
          Response language
        </label>
        <select
          id="ai-language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Consent & Baby selection */}
      <div className="rounded-xl bg-cream p-3 border border-sage-100 text-xs space-y-2">
        {status?.aiConsentGiven ? (
          <>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeBabyContext}
                onChange={(e) => setIncludeBabyContext(e.target.checked)}
                className="mt-0.5 rounded border-sage-300 text-sage-600 focus:ring-sage-500"
              />
              <span className="text-ink">
                Share minimal non-identifying context (age stage, latest growth numbers, vaccine status counts). Never sends names, photos, DOB, or notes.
              </span>
            </label>
            {includeBabyContext && babies.length > 0 && (
              <div className="pt-1">
                <label htmlFor="ai-baby-select" className="block text-[11px] font-medium text-muted mb-1">
                  Child profile for context
                </label>
                <select
                  id="ai-baby-select"
                  value={selectedBabyId}
                  onChange={(e) => setSelectedBabyId(e.target.value)}
                  className="w-full rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
                >
                  <option value="">All children (age-stage summary)</option>
                  {babies.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.ageSummary})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </>
        ) : (
          <p className="text-muted">
            Optional child context is off. Enable AI consent in{' '}
            <Link to="/settings" className="font-semibold text-sage-700 underline">
              Account Settings
            </Link>{' '}
            to share non-identifying age-stage, growth, or vaccination summaries.
          </p>
        )}
      </div>

      {/* History list */}
      {conversations.length === 0 ? (
        <p className="text-xs text-muted py-4 text-center">
          No conversations yet. Ask a parenting question to begin.
        </p>
      ) : (
        <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
          {conversations.map((conv) => {
            const selected = activeConversation?.id === conv.id;
            return (
              <div
                key={conv.id}
                className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                  selected
                    ? 'border-sage-400 bg-sage-50 text-ink'
                    : 'border-transparent hover:bg-cream text-muted'
                }`}
              >
                <button
                  type="button"
                  onClick={() => loadConversationDetail(conv.id)}
                  className="flex-1 text-left min-w-0 cursor-pointer"
                >
                  <p className="font-medium text-ink truncate text-xs">{conv.title}</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    {conv.messageCount} {conv.messageCount === 1 ? 'message' : 'messages'}
                    {conv.includeBabyContext ? ' · Context on' : ''}
                    {conv.preferredLanguage && conv.preferredLanguage !== 'en'
                      ? ` · ${conv.preferredLanguage.toUpperCase()}`
                      : ''}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(conv)}
                  aria-label={`Delete conversation ${conv.title}`}
                  className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <PageTransition className="space-y-5">
      <PageHeader
        title="Wings Assistant"
        subtitle="Warm, evidence-aligned AI parenting guidance with strict privacy and pediatric safety boundaries."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-sage-50"
            >
              <History className="h-3.5 w-3.5" />
              History
            </button>
            {status?.configured && (
              <button
                type="button"
                onClick={handleStartNewConversation}
                className="inline-flex items-center gap-2 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 transition-colors cursor-pointer"
              >
                <MessageSquarePlus className="h-4 w-4" />
                New conversation
              </button>
            )}
          </div>
        }
      />

      {/* Safety Notice */}
      <div
        role="note"
        className="rounded-2xl border border-sage-200 bg-sage-50/80 px-4 py-3 text-xs text-ink flex items-start gap-2.5"
      >
        <ShieldCheck className="h-4 w-4 text-sage-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-semibold">AI Educational Support Only — Not Medical Advice</p>
          <p className="text-muted mt-0.5">
            {status?.safetyNotice ||
              'Wings Assistant is an AI assistant providing general informational parenting guidance only. It does not diagnose conditions, prescribe medications, or replace your pediatrician. Seek urgent medical care immediately for emergency symptoms.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="space-y-2">
          <AlertBanner type="error" message={error} />
          {failedDraft && status?.configured && (
            <button
              type="button"
              onClick={() => handleSend(failedDraft)}
              disabled={sending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry last question
            </button>
          )}
        </div>
      )}

      {loading ? (
        <AssistantSkeleton />
      ) : (
        <>
          {!status?.configured && (
            <div className="rounded-2xl border border-peach-200 bg-peach-50/75 p-6">
              <div className="flex items-start gap-3">
                <Bot className="h-6 w-6 text-ink shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Wings Assistant is not configured
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    AI parenting guidance is disabled on this server until an administrator configures{' '}
                    <code className="px-1 py-0.5 rounded bg-white text-xs">AI_ENABLED=true</code>,{' '}
                    <code className="px-1 py-0.5 rounded bg-white text-xs">AI_API_KEY</code>, and a supported{' '}
                    <code className="px-1 py-0.5 rounded bg-white text-xs">AI_MODEL</code>.
                    No simulated AI responses are generated when unconfigured.
                  </p>
                  <button
                    type="button"
                    onClick={loadInitial}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3.5 py-2 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Re-check status
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile History Drawer */}
          <AnimatePresence>
            {historyOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs overflow-hidden"
              >
                <div className="flex justify-end mb-2">
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    aria-label="Close history"
                    className="p-1 rounded-lg text-muted hover:bg-cream"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {sidebarContent}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <aside className="hidden lg:flex lg:col-span-4 rounded-2xl bg-white border border-sage-200/80 p-4 shadow-xs flex-col">
              {sidebarContent}
            </aside>

            <section className="lg:col-span-8 rounded-2xl bg-white border border-sage-200/80 shadow-xs flex flex-col min-h-[500px]">
              {/* Chat Header */}
              <div className="border-b border-sage-100 px-5 py-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AssistantAvatar thinking={sending} />
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-ink truncate">
                      {activeConversation?.title || 'Start a new parenting conversation'}
                    </h2>
                    <p className="text-[11px] text-muted">
                      AI Parenting Assistant · {LANGUAGE_OPTIONS.find((l) => l.code === language)?.label || 'English'}
                    </p>
                  </div>
                </div>
                {activeConversation?.includeBabyContext && (
                  <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-medium text-sage-700 shrink-0">
                    Minimal context on
                  </span>
                )}
              </div>

              {/* Message Feed */}
              <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[460px]">
                {loadingThread ? (
                  <div className="space-y-3 py-4" aria-busy="true">
                    <div className="h-12 w-2/3 rounded-2xl tw-skeleton" />
                    <div className="h-16 w-4/5 rounded-2xl tw-skeleton ml-auto" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="space-y-4 py-2">
                    <div className="flex items-center gap-3">
                      <AssistantAvatar size="lg" />
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          Hi! I’m Wings Assistant.
                        </p>
                        <p className="text-xs text-muted">
                          Ask about routines, feeding, sleep, growth records, vaccines, or developmental play — in English, Telugu, or Hindi.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SUGGESTED_CARDS.map((card) => (
                        <button
                          key={card.prompt}
                          type="button"
                          disabled={!status?.configured || sending}
                          onClick={() => handleSend(card.prompt)}
                          className="text-left rounded-2xl border border-sage-200 bg-cream/65 hover:bg-sage-50 px-3.5 py-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <span className="inline-block rounded-full bg-white border border-sage-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sage-700 mb-1.5">
                            {card.category}
                          </span>
                          <p className="text-xs font-medium text-ink leading-snug">{card.prompt}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isUser = msg.role === 'USER';
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        {!isUser && msg.urgentNotice && (
                          <div
                            role="alert"
                            className="mb-2 max-w-[90%] rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 flex items-start gap-2"
                          >
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                            <span>
                              Potential urgent symptom noticed. Contact emergency medical services or a pediatrician immediately.
                            </span>
                          </div>
                        )}
                        <div className={`flex items-start gap-2.5 max-w-[90%] ${isUser ? 'flex-row-reverse' : ''}`}>
                          {!isUser && <AssistantAvatar />}
                          <div className="min-w-0 space-y-1">
                            <div
                              className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                                isUser
                                  ? 'bg-sage-600 text-white rounded-tr-md'
                                  : 'bg-cream border border-sage-200/80 text-ink rounded-tl-md'
                              }`}
                            >
                              {msg.content}
                            </div>
                            {!isUser && (
                              <button
                                type="button"
                                onClick={() => handleCopy(msg)}
                                aria-label="Copy response"
                                className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-ink px-1.5 py-0.5 rounded-md transition-colors cursor-pointer"
                              >
                                {copiedId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 text-sage-600" />
                                    Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    Copy
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                        {!isUser && !msg.urgentNotice && (
                          <ProductRecommendationCards products={msg.recommendedProducts} />
                        )}
                      </motion.div>
                    );
                  })
                )}
                {sending && <TypingIndicator />}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(draft);
                }}
                className="border-t border-sage-100 p-4 space-y-2"
              >
                <div className="flex gap-2">
                  <textarea
                    rows={2}
                    value={draft}
                    maxLength={maxChars}
                    disabled={!status?.configured || sending}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(draft);
                      }
                    }}
                    placeholder={
                      status?.configured
                        ? 'Ask a general parenting question...'
                        : 'Configure AI provider on the server to enable questions'
                    }
                    className="flex-1 rounded-xl border border-sage-200 bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400 disabled:bg-gray-50 disabled:text-muted resize-none"
                  />
                  <button
                    type="submit"
                    disabled={!status?.configured || sending || !draft.trim()}
                    aria-label="Send message"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sage-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sage-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>
                <div className="flex justify-between text-[11px] text-muted">
                  <span>Do not share sensitive personal identifiers.</span>
                  <span className="tabular-nums">
                    {draft.length}/{maxChars}
                  </span>
                </div>
              </form>
            </section>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete conversation"
        message={`Delete "${deleteTarget?.title || 'this conversation'}" permanently?`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        busy={deleting}
      />
    </PageTransition>
  );
}
