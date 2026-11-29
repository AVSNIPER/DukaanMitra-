import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Cloud,
  CloudOff,
  Globe,
  Home,
  Mic,
  Package,
  Phone,
  Play,
} from 'lucide-react';
import type {
  AppLanguage,
  AppSnapshot,
  Customer,
  DisambiguationRequest,
  KhataPurchasedItem,
  NavTab,
  ParsedIntent,
  PendingConfirmation,
  QueuedOfflineOperation,
  VoiceMessage,
  WorkflowStage,
} from './types';
import { formatInr, generateUuid } from './utils/format';
import {
  LANGUAGE_OPTIONS,
  getLanguageOption,
  getTranslations,
} from './utils/i18n';
import {
  FOLLOW_UP_MESSAGE,
  GREETINGS,
  NOISE_FALLBACK_MESSAGE,
  NOISE_RETRY_MESSAGE,
  extractSpokenAmount,
  findMatchingCustomers,
  findMatchingProduct,
  getWelcomeIntroSpeech,
  parseLocalHinglishIntent,
  parseSpokenCustomerDetails,
} from './utils/voiceEngine';
import {
  speakHindiHinglish,
  startBrowserSpeechRecognition,
  stopSpeaking,
} from './utils/speech';
import { OfflineBanner } from './components/OfflineBanner';
import { VoiceWorkspace } from './components/VoiceWorkspace';
import { KhataModule } from './components/KhataModule';
import { InventoryModule } from './components/InventoryModule';
import { SalesDashboardModule } from './components/SalesDashboardModule';
import { SimulatedCallModal } from './components/SimulatedCallModal';
import { WelcomeIntroBanner, WelcomeIntroModal } from './components/WelcomeIntroModal';

const OFFLINE_QUEUE_KEY = 'dukaanmitra_offline_queue_v1';

function loadOfflineQueue(): QueuedOfflineOperation[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [snapshot, setSnapshot] = useState<AppSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [language, setLanguage] = useState<AppLanguage>('HINGLISH');

  // Offline mode & safe pending sync queue
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [browserOffline, setBrowserOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [offlineQueue, setOfflineQueue] = useState<QueuedOfflineOperation[]>(loadOfflineQueue);
  const [isSyncing, setIsSyncing] = useState(false);

  const isOffline = simulatedOffline || browserOffline;

  // Voice assistant conversational state
  const [mobileVoiceOpen, setMobileVoiceOpen] = useState(false);
  const [messages, setMessages] = useState<VoiceMessage[]>([
    { id: 'greeting-0', isUser: false, text: GREETINGS.HINGLISH, timestamp: Date.now() },
  ]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [partialTranscript, setPartialTranscript] = useState('');
  const [activeDisambiguation, setActiveDisambiguation] = useState<DisambiguationRequest | null>(
    null
  );
  const [activeConfirmation, setActiveConfirmation] = useState<PendingConfirmation | null>(null);
  const [workflowStage, setWorkflowStage] = useState<WorkflowStage>('IDLE');
  const [showManualInput, setShowManualInput] = useState(false);
  const [noiseRetryCount, setNoiseRetryCount] = useState(0);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);

  // Simulated Phone Call state
  const [callOpen, setCallOpen] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [callMuted, setCallMuted] = useState(false);
  const [callSpeaker, setCallSpeaker] = useState(true);
  const [callCaption, setCallCaption] = useState(GREETINGS.HINGLISH);

  // Welcome Intro state ("Welcome to DukaanMitra app!")
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);
  const welcomeSpokenRef = useRef(false);

  // Voice-triggered customer creation draft (for opening/pre-filling existing Khata customer creation form)
  const [voiceCustomerDraft, setVoiceCustomerDraft] = useState<{
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  } | null>(null);

  // Toast notifications
  const [toast, setToast] = useState<string | null>(null);

  const stopRecRef = useRef<(() => void) | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  }, []);

  const playWelcomeIntroVoice = useCallback(
    (langOverride?: AppLanguage) => {
      const targetLang = langOverride ?? language;
      const welcomeSpeech = getWelcomeIntroSpeech(targetLang);
      welcomeSpokenRef.current = true;
      speakHindiHinglish(welcomeSpeech, targetLang, true);
      showToast('🔊 "Welcome to DukaanMitra app!"');
    },
    [language, showToast]
  );

  const persistQueue = useCallback((next: QueuedOfflineOperation[]) => {
    setOfflineQueue(next);
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const fetchSnapshot = useCallback(async () => {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('Failed to load state');
      const data = (await res.json()) as AppSnapshot;
      setSnapshot(data);
    } catch {
      // Keep last known snapshot when offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSnapshot();
  }, [fetchSnapshot]);

  // Speak "Welcome to DukaanMitra app!" when the app is opened
  useEffect(() => {
    const welcomeText = getWelcomeIntroSpeech(language);
    speakHindiHinglish(welcomeText, language, true);

    const onFirstInteraction = () => {
      if (!welcomeSpokenRef.current) {
        welcomeSpokenRef.current = true;
        if (
          typeof window !== 'undefined' &&
          'speechSynthesis' in window &&
          !window.speechSynthesis.speaking
        ) {
          speakHindiHinglish(getWelcomeIntroSpeech(language), language, true);
        }
      }
    };

    window.addEventListener('pointerdown', onFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onOnline = () => setBrowserOffline(false);
    const onOffline = () => setBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Call duration timer
  useEffect(() => {
    if (!callOpen) return;
    const id = window.setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [callOpen]);

  const syncOfflineQueue = useCallback(async () => {
    if (isOffline) {
      showToast('Pehle Online Mode chalu karein, phir sync karein.');
      return;
    }
    if (offlineQueue.length === 0) {
      showToast('Sabhi entries pehle se synced hain.');
      return;
    }
    setIsSyncing(true);
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operations: offlineQueue }),
      });
      if (!res.ok) throw new Error('Sync failed');
      const data = await res.json();
      if (data.snapshot) setSnapshot(data.snapshot);
      persistQueue([]);
      showToast(
        `${data.syncedCount} pending entries bina duplicate ke safely sync ho gayin!`
      );
    } catch {
      showToast('Sync abhi fail hua — entries safely queue mein bachi hain.');
    } finally {
      setIsSyncing(false);
    }
  }, [isOffline, offlineQueue, persistQueue, showToast]);

  const appendAssistantReply = useCallback(
    (
      text: string,
      opts?: {
        richCard?: VoiceMessage['richCard'];
        isWarning?: boolean;
        followUp?: string;
      }
    ) => {
      const now = Date.now();
      const batch: VoiceMessage[] = [
        {
          id: generateUuid(),
          isUser: false,
          text,
          timestamp: now,
          richCard: opts?.richCard,
          isWarning: opts?.isWarning,
        },
      ];
      if (opts?.followUp) {
        batch.push({
          id: generateUuid(),
          isUser: false,
          text: opts.followUp,
          timestamp: now + 1,
        });
      }
      setMessages((prev) => [...prev, ...batch]);
      const fullSpoken = opts?.followUp ? `${text} ${opts.followUp}` : text;
      if (callOpen) {
        setCallCaption(fullSpoken);
        if (!callMuted) speakHindiHinglish(fullSpoken, language, true);
      } else {
        speakHindiHinglish(fullSpoken, language, ttsEnabled);
      }
    },
    [callMuted, callOpen, language, ttsEnabled]
  );

  const resetVoiceSession = useCallback(
    (langOverride?: AppLanguage) => {
      stopSpeaking();
      const activeLang = langOverride ?? language;
      const greeting = GREETINGS[activeLang];
      setActiveDisambiguation(null);
      setActiveConfirmation(null);
      setWorkflowStage('IDLE');
      setNoiseRetryCount(0);
      setInfoBanner(null);
      setMessages([{ id: generateUuid(), isUser: false, text: greeting, timestamp: Date.now() }]);
      setCallCaption(greeting);
      speakHindiHinglish(greeting, activeLang, ttsEnabled);
    },
    [language, ttsEnabled]
  );

  const buildKhataConfirmation = useCallback(
    (customer: Customer, txType: 'UDHAAR' | 'PAYMENT', amount: number, note: string) => {
      const actionPhrase = txType === 'UDHAAR' ? 'udhaar dena hai' : 'payment jama karna hai';
      const prompt = `${customer.name} (${customer.locality}) ko ${formatInr(amount)} ${actionPhrase}. Kya main ise save kar doon?`;
      const confirm: PendingConfirmation = {
        kind: 'KHATA',
        operationUuid: generateUuid(),
        customer,
        txType,
        amount,
        note,
        readbackPrompt: prompt,
      };
      setActiveConfirmation(confirm);
      setWorkflowStage('CONFIRM');
      appendAssistantReply(prompt);
    },
    [appendAssistantReply]
  );

  const handleSelectDisambiguated = useCallback(
    (customer: Customer) => {
      const disamb = activeDisambiguation;
      setMessages((prev) => [
        ...prev,
        {
          id: generateUuid(),
          isUser: true,
          text: `${customer.name} — ${customer.locality}`,
          timestamp: Date.now(),
        },
      ]);
      setActiveDisambiguation(null);
      if (!disamb) return;

      if (disamb.intentType === 'CHECK_BALANCE') {
        setWorkflowStage('RESPOND');
        appendAssistantReply(
          `${customer.name} (${customer.locality}) ka kul baaki ${formatInr(customer.balance)} hai.`,
          { richCard: { customerBalance: customer }, followUp: FOLLOW_UP_MESSAGE }
        );
        return;
      }

      if (!disamb.amount) {
        setWorkflowStage('VALIDATE');
        appendAssistantReply(
          `${customer.name} (${customer.locality}) ke liye kitne rupaye likhne hain?`
        );
        return;
      }

      buildKhataConfirmation(
        customer,
        disamb.intentType === 'RECORD_PAYMENT' ? 'PAYMENT' : 'UDHAAR',
        disamb.amount,
        disamb.note
      );
    },
    [activeDisambiguation, appendAssistantReply, buildKhataConfirmation]
  );

  const handleCorrectAmount = useCallback(
    (newAmount: number) => {
      if (!activeConfirmation) return;
      setMessages((prev) => [
        ...prev,
        {
          id: generateUuid(),
          isUser: true,
          text: `Nahi, sahi amount ${formatInr(newAmount)} hai.`,
          timestamp: Date.now(),
        },
      ]);

      if (newAmount <= 0 || newAmount > 500000) {
        appendAssistantReply('Kripya ₹1 se ₹5,00,000 ke beech ka sahi amount batayein.', {
          isWarning: true,
        });
        return;
      }

      if (activeConfirmation.kind === 'KHATA') {
        const label =
          activeConfirmation.txType === 'UDHAAR' ? 'udhaar dena hai' : 'payment jama karna hai';
        const prompt = `Amount theek kar diya: ${activeConfirmation.customer.name} (${activeConfirmation.customer.locality}) ko ${formatInr(newAmount)} ${label}. Kya main ise save kar doon?`;
        setActiveConfirmation({ ...activeConfirmation, amount: newAmount, readbackPrompt: prompt });
        setWorkflowStage('CONFIRM');
        appendAssistantReply(prompt);
      } else if (activeConfirmation.kind === 'NEW_CUSTOMER') {
        const prompt = `Opening udhaar theek kar diya: Naya customer ${activeConfirmation.name} (${activeConfirmation.locality}) ko ${formatInr(newAmount)} opening balance ke saath khata mein add karna hai. Kya main save kar doon?`;
        setActiveConfirmation({
          ...activeConfirmation,
          initialBalance: newAmount,
          readbackPrompt: prompt,
        });
        setWorkflowStage('CONFIRM');
        appendAssistantReply(prompt);
      } else if (activeConfirmation.kind === 'SALE') {
        const prompt = `Amount theek kar diya: ${formatInr(newAmount)} (${activeConfirmation.paymentMode}) ki sale save karni hai. Kya main save kar doon?`;
        setActiveConfirmation({ ...activeConfirmation, amount: newAmount, readbackPrompt: prompt });
        setWorkflowStage('CONFIRM');
        appendAssistantReply(prompt);
      } else {
        const newQty = Math.round(newAmount);
        const prompt = `Quantity theek kar di: ${activeConfirmation.product.name} ka stock ${newQty} ${activeConfirmation.product.unit} set karna hai. Kya main save kar doon?`;
        setActiveConfirmation({
          ...activeConfirmation,
          newQuantity: newQty,
          readbackPrompt: prompt,
        });
        setWorkflowStage('CONFIRM');
        appendAssistantReply(prompt);
      }
    },
    [activeConfirmation, appendAssistantReply]
  );

  const handleConfirmPending = useCallback(async () => {
    const confirm = activeConfirmation;
    if (!confirm) return;
    setActiveConfirmation(null);
    setWorkflowStage('SAVE');
    setIsProcessing(true);
    setMessages((prev) => [
      ...prev,
      { id: generateUuid(), isUser: true, text: 'Haan, save kar do.', timestamp: Date.now() },
    ]);

    const source = callOpen ? 'CALL' : 'VOICE';

    // Manual & Voice shared customer creation workflow
    if (confirm.kind === 'NEW_CUSTOMER') {
      if (isOffline) {
        setWorkflowStage('IDLE');
        setIsProcessing(false);
        appendAssistantReply(
          'Naya customer add karne ke liye kripya Online Mode chalu karein.',
          { isWarning: true }
        );
        return;
      }
      try {
        setWorkflowStage('VERIFY');
        const res = await fetch('/api/customers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: confirm.name,
            locality: confirm.locality,
            phone: confirm.phone,
            initialBalance: confirm.initialBalance,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Customer add nahi ho saka.');
        if (data.snapshot) setSnapshot(data.snapshot);
        setVoiceCustomerDraft(null);
        showToast(`${data.customer.name} (${data.customer.locality}) khata mein jud gaye!`);
        setWorkflowStage('RESPOND');
        const balText =
          confirm.initialBalance > 0
            ? ` Opening udhaar ${formatInr(confirm.initialBalance)} bhi add ho gaya.`
            : '';
        appendAssistantReply(
          `Ho gaya! Naya customer ${data.customer.name} (${data.customer.locality}) khata mein successfully jud gaya.${balText}`,
          {
            richCard: data.customer ? { customerBalance: data.customer } : undefined,
            followUp: FOLLOW_UP_MESSAGE,
          }
        );
      } catch (err) {
        setWorkflowStage('IDLE');
        const msg = err instanceof Error ? err.message : 'Customer save nahi ho saka.';
        appendAssistantReply(`Maaf kijiye, customer add karte waqt samasya aayi: ${msg}`, {
          isWarning: true,
        });
      } finally {
        setIsProcessing(false);
      }
      return;
    }

      // Offline protection: safely queue with operationUuid so zero duplicates happen on sync
      if (isOffline) {
        let queuedOp: QueuedOfflineOperation;
        if (confirm.kind === 'KHATA') {
          queuedOp = {
            operationUuid: confirm.operationUuid,
            operationType: confirm.txType === 'UDHAAR' ? 'ADD_UDHAAR' : 'RECORD_PAYMENT',
            summary: `${confirm.txType === 'UDHAAR' ? 'Udhaar' : 'Payment'} ${formatInr(confirm.amount)} — ${confirm.customer.name} (${confirm.customer.locality})`,
            createdAt: Date.now(),
            payload: {
              customerId: confirm.customer.id,
              amount: confirm.amount,
              note: confirm.note,
              source,
            },
          };
        } else if (confirm.kind === 'SALE') {
          queuedOp = {
            operationUuid: confirm.operationUuid,
            operationType: 'ADD_SALE',
            summary: `Sale ${formatInr(confirm.amount)} (${confirm.paymentMode})`,
            createdAt: Date.now(),
            payload: {
              amount: confirm.amount,
              paymentMode: confirm.paymentMode,
              itemsSummary: confirm.itemsSummary,
              source,
            },
          };
        } else {
          queuedOp = {
            operationUuid: confirm.operationUuid,
            operationType: 'UPDATE_STOCK',
            summary: `Stock: ${confirm.product.name} → ${confirm.newQuantity} ${confirm.product.unit}`,
            createdAt: Date.now(),
            payload: {
              productId: confirm.product.id,
              newQuantity: confirm.newQuantity,
            },
          };
        }
        persistQueue([...offlineQueue, queuedOp]);
        setWorkflowStage('RESPOND');
        setIsProcessing(false);
        appendAssistantReply(
          `Internet band hai, isliye "${queuedOp.summary}" ko safely queue kar liya gaya hai. Network aate hi bina duplicate ke save ho jayega.`,
          { isWarning: true, followUp: FOLLOW_UP_MESSAGE }
        );
        return;
      }

      try {
        setWorkflowStage('VERIFY');
        if (confirm.kind === 'KHATA') {
          const res = await fetch('/api/khata/transaction', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customerId: confirm.customer.id,
              type: confirm.txType,
              amount: confirm.amount,
              note: confirm.note,
              source,
              operationUuid: confirm.operationUuid,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Transaction failed');
          if (data.snapshot) setSnapshot(data.snapshot);
          setWorkflowStage('RESPOND');
          appendAssistantReply(data.message, {
            richCard: data.customer ? { customerBalance: data.customer } : undefined,
            followUp: FOLLOW_UP_MESSAGE,
          });
        } else if (confirm.kind === 'SALE') {
          const res = await fetch('/api/sales', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: confirm.amount,
              paymentMode: confirm.paymentMode,
              itemsSummary: confirm.itemsSummary,
              source,
              operationUuid: confirm.operationUuid,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Sale save failed');
          if (data.snapshot) setSnapshot(data.snapshot);
          setWorkflowStage('RESPOND');
          appendAssistantReply(data.message, {
            richCard: data.snapshot ? { salesSummary: data.snapshot.todaySummary } : undefined,
            followUp: FOLLOW_UP_MESSAGE,
          });
        } else {
          const res = await fetch(`/api/products/${confirm.product.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: confirm.newQuantity }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Stock update failed');
          if (data.snapshot) setSnapshot(data.snapshot);
          setWorkflowStage('RESPOND');
          appendAssistantReply(data.message, {
            richCard: data.product ? { productStock: data.product } : undefined,
            isWarning: data.product && data.product.quantity <= data.product.minThreshold,
            followUp: FOLLOW_UP_MESSAGE,
          });
        }
      } catch (err) {
        setWorkflowStage('IDLE');
        const msg = err instanceof Error ? err.message : 'Save nahi ho saka.';
        appendAssistantReply(`Maaf kijiye, save karte waqt samasya aayi: ${msg}`, {
          isWarning: true,
        });
      } finally {
        setIsProcessing(false);
      }
    }, [activeConfirmation, appendAssistantReply, callOpen, isOffline, offlineQueue, persistQueue]);

  const handleCancelPending = useCallback(() => {
    setActiveConfirmation(null);
    setActiveDisambiguation(null);
    setWorkflowStage('IDLE');
    setMessages((prev) => [
      ...prev,
      { id: generateUuid(), isUser: true, text: 'Nahi, cancel kar do.', timestamp: Date.now() },
    ]);
    appendAssistantReply(
      'Theek hai, yeh entry radd (cancel) kar di gayi hai. Kuch bhi save nahi hua.',
      { followUp: FOLLOW_UP_MESSAGE }
    );
  }, [appendAssistantReply]);

  const handleNoisyAudio = useCallback(() => {
    setMessages((prev) => [
      ...prev,
      {
        id: generateUuid(),
        isUser: true,
        text: '[Background Shop / Traffic Noise Detected]',
        timestamp: Date.now(),
        isWarning: true,
      },
    ]);
    const nextRetry = noiseRetryCount + 1;
    if (nextRetry <= 2) {
      setNoiseRetryCount(nextRetry);
      appendAssistantReply(`${NOISE_RETRY_MESSAGE} (Koshish ${nextRetry}/2)`, {
        isWarning: true,
      });
    } else {
      setNoiseRetryCount(0);
      setShowManualInput(true);
      appendAssistantReply(NOISE_FALLBACK_MESSAGE, { isWarning: true });
    }
  }, [appendAssistantReply, noiseRetryCount]);

  const handleUserUtterance = useCallback(
    async (rawText: string) => {
      const clean = rawText.trim();
      if (!clean) {
        handleNoisyAudio();
        return;
      }
      setNoiseRetryCount(0);
      setInfoBanner(null);

      // Handle active confirmation reply
      if (activeConfirmation) {
        const lower = clean.toLowerCase();
        const extractedAmt = extractSpokenAmount(clean);
        if (
          extractedAmt !== null &&
          ['nahi', 'galat', 'badal', 'change', 'wrong', 'नहीं', 'गलत', 'rupaye', 'rs'].some((k) =>
            lower.includes(k)
          )
        ) {
          handleCorrectAmount(extractedAmt);
          return;
        }
        if (
          ['haan', 'han', 'yes', 'save', 'theek', 'thik', 'ok', 'kar do', 'kardo', 'confirm', 'ji', 'हाँ', 'हां'].some(
            (k) => lower === k || lower.includes(k)
          )
        ) {
          await handleConfirmPending();
          return;
        }
        if (['nahi', 'no', 'cancel', 'mat', 'radd', 'नहीं', 'रद्द'].some((k) => lower === k || lower.includes(k))) {
          handleCancelPending();
          return;
        }
        if (extractedAmt !== null) {
          handleCorrectAmount(extractedAmt);
          return;
        }
        setMessages((prev) => [
          ...prev,
          { id: generateUuid(), isUser: true, text: clean, timestamp: Date.now() },
        ]);
        appendAssistantReply(
          "Kripya 'Haan save kar do' ya 'Nahi cancel karo' bolein. Agar amount galat ho toh sahi amount batayein."
        );
        return;
      }

      // Handle active disambiguation reply
      if (activeDisambiguation) {
        const lower = clean.toLowerCase();
        if (['cancel', 'nahi', 'chhodo', 'रद्द'].some((k) => lower.includes(k))) {
          handleCancelPending();
          return;
        }
        const matched =
          activeDisambiguation.candidates.find((c) => {
            const locWords = c.locality.toLowerCase().split(' ').filter((w) => w.length >= 3);
            return (
              lower.includes(c.locality.toLowerCase()) ||
              locWords.some((w) => lower.includes(w)) ||
              lower.includes(c.phone.slice(-4)) ||
              lower.includes(c.phone)
            );
          }) ||
          (lower.includes('pehla') || lower.includes('first') || lower === '1'
            ? activeDisambiguation.candidates[0]
            : lower.includes('doosra') || lower.includes('dusra') || lower.includes('second') || lower === '2'
              ? activeDisambiguation.candidates[1]
              : undefined);

        if (matched) {
          handleSelectDisambiguated(matched);
          return;
        }
        setMessages((prev) => [
          ...prev,
          { id: generateUuid(), isUser: true, text: clean, timestamp: Date.now() },
        ]);
        const opts = activeDisambiguation.candidates
          .map((c) => `${c.locality} wale (${c.phone.slice(-4)})`)
          .join(' ya ');
        appendAssistantReply(
          `Maaf kijiye, samajh nahi aaya. Kripya locality ya phone ke aakhiri 4 digit batayein: ${opts}?`,
          { isWarning: true }
        );
        return;
      }

      // Fresh intent turn
      setMessages((prev) => [
        ...prev,
        { id: generateUuid(), isUser: true, text: clean, timestamp: Date.now() },
      ]);
      setWorkflowStage('UNDERSTAND');
      setIsProcessing(true);

      const customers = snapshot?.customers ?? [];
      const products = snapshot?.products ?? [];

      let parsed: ParsedIntent | null = null;
      const localCandidate = parseLocalHinglishIntent(clean, customers, products);
      if (!isOffline && localCandidate.intent === 'UNKNOWN') {
        try {
          const res = await fetch('/api/voice/parse', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ utterance: clean, pendingStateHint: 'IDLE' }),
            signal: AbortSignal.timeout(1200),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.usedGemini && data.parsed?.intent) {
              parsed = data.parsed as ParsedIntent;
            }
          }
        } catch {
          // Fallback to local bilingual Hinglish NLU
        }
      }
      if (!parsed) {
        parsed = localCandidate;
      }

      setIsProcessing(false);

      // Route intent
      switch (parsed.intent) {
        case 'ADD_CUSTOMER': {
          const details = parseSpokenCustomerDetails(clean, customers);
          const candidateName = (parsed.customerName?.trim() || details.name).trim();
          if (!candidateName || candidateName.length < 2) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply(
              "Kis naam se naya customer add karna hai? Udaharan: 'Naya customer Deepak Kushwaha Gandhi Nagar add kar do'."
            );
            return;
          }
          const locality = parsed.localityHint?.trim() || details.locality || 'Main Market';
          const phone =
            parsed.phoneHint && parsed.phoneHint.replace(/\D/g, '').length === 10
              ? parsed.phoneHint.replace(/\D/g, '')
              : details.phone;
          const initialBalance =
            typeof parsed.amount === 'number' && parsed.amount > 0
              ? parsed.amount
              : details.initialBalance;

          const existingByNameLoc = customers.find(
            (c) =>
              c.name.toLowerCase() === candidateName.toLowerCase() &&
              c.locality.toLowerCase() === locality.toLowerCase()
          );
          if (existingByNameLoc) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply(
              `${existingByNameLoc.name} (${existingByNameLoc.locality}) pehle se khata mein maujood hain (Balance: ${formatInr(existingByNameLoc.balance)}).`,
              { richCard: { customerBalance: existingByNameLoc }, isWarning: true }
            );
            return;
          }

          const draft = {
            name: candidateName,
            locality,
            phone,
            initialBalance,
          };
          setVoiceCustomerDraft(draft);

          const balPhrase =
            initialBalance > 0 ? ` aur opening udhaar ${formatInr(initialBalance)}` : '';
          const prompt = `Naya customer ${candidateName} (${locality})${balPhrase} khata mein add karna hai. Kya main ise save kar doon?`;
          setActiveConfirmation({
            kind: 'NEW_CUSTOMER',
            operationUuid: generateUuid(),
            name: candidateName,
            locality,
            phone,
            initialBalance,
            readbackPrompt: prompt,
          });
          setWorkflowStage('CONFIRM');
          appendAssistantReply(prompt);
          return;
        }

        case 'ADD_UDHAAR':
        case 'RECORD_PAYMENT': {
          const isPayment = parsed.intent === 'RECORD_PAYMENT';
          const name = parsed.customerName?.trim();
          const amount = parsed.amount ?? null;
          if (!name) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply(
              isPayment
                ? 'Kis customer ka payment jama karna hai? Naam aur amount batayein.'
                : 'Kis customer ka udhaar likhna hai? Naam aur amount batayein.'
            );
            return;
          }
          if (!amount || amount <= 0) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply(`${name} ke liye kitne rupaye likhne hain? Kripya amount batayein.`);
            return;
          }
          const matches = findMatchingCustomers(
            name,
            parsed.localityHint,
            parsed.phoneHint,
            customers
          );
          if (matches.length === 0) {
            if (!isPayment) {
              const details = parseSpokenCustomerDetails(clean, customers);
              const newName = details.name || name;
              const newLoc = parsed.localityHint?.trim() || details.locality || 'Main Market';
              const prompt = `'${newName}' abhi khata mein nahi hain. Kya main naya customer ${newName} (${newLoc}) banakar ${formatInr(amount)} udhaar save kar doon?`;
              setActiveConfirmation({
                kind: 'NEW_CUSTOMER',
                operationUuid: generateUuid(),
                name: newName,
                locality: newLoc,
                phone: details.phone,
                initialBalance: amount,
                readbackPrompt: prompt,
              });
              setWorkflowStage('CONFIRM');
              appendAssistantReply(prompt);
              return;
            }
            setWorkflowStage('VALIDATE');
            appendAssistantReply(
              `'${name}' naam ka koi customer khata mein nahi mila. Aap bol kar naya customer add kar sakte hain: 'Naya customer ${name} add kar do'.`,
              { isWarning: true }
            );
            return;
          }
          if (matches.length > 1) {
            setWorkflowStage('VALIDATE');
            setActiveDisambiguation({
              intentType: parsed.intent,
              amount,
              note: clean,
              candidates: matches,
            });
            const locOptions = matches.map((m) => `${m.locality} wale`).join(' ya ');
            const countWord = matches.length === 2 ? 'do' : String(matches.length);
            appendAssistantReply(`${matches[0].name} ${countWord} hain. ${locOptions}?`);
            return;
          }
          buildKhataConfirmation(
            matches[0],
            isPayment ? 'PAYMENT' : 'UDHAAR',
            amount,
            isPayment ? 'Voice payment entry' : 'Voice udhaar entry'
          );
          return;
        }

        case 'CHECK_SALES': {
          // Read-only: zero confirmation required, direct real DB summary
          let currentSnap = snapshot;
          if (!isOffline) {
            try {
              const r = await fetch('/api/state');
              if (r.ok) {
                currentSnap = (await r.json()) as AppSnapshot;
                setSnapshot(currentSnap);
              }
            } catch {
              // Use cached snapshot
            }
          }
          const summary = currentSnap?.todaySummary;
          setWorkflowStage('RESPOND');
          if (!summary) {
            appendAssistantReply('Sales data load ho raha hai, kripya ek second mein dobara puchein.');
            return;
          }
          appendAssistantReply(
            `Aaj aapki total sale ${formatInr(summary.totalAmount)} hui hai. Ismein Cash ${formatInr(summary.cashAmount)} aur UPI ${formatInr(summary.upiAmount)} (${summary.billCount} bills) shamil hain.`,
            { richCard: { salesSummary: summary }, followUp: FOLLOW_UP_MESSAGE }
          );
          return;
        }

        case 'CHECK_STOCK': {
          const query = parsed.productName?.trim() ?? '';
          setWorkflowStage('RESPOND');
          if (!query || query.toLowerCase() === 'low') {
            const lowItems = products.filter((p) => p.quantity <= p.minThreshold);
            if (lowItems.length === 0) {
              appendAssistantReply('Sabhi items ka stock paryapt hai. Koi low-stock alert nahi hai.', {
                followUp: FOLLOW_UP_MESSAGE,
              });
            } else {
              const listStr = lowItems
                .map((p) => `${p.name.split(' (')[0]} (${p.quantity} ${p.unit})`)
                .join(', ');
              appendAssistantReply(`Abhi ${lowItems.length} items kam stock mein hain: ${listStr}.`, {
                richCard: { productStock: lowItems[0] },
                isWarning: true,
                followUp: FOLLOW_UP_MESSAGE,
              });
            }
            return;
          }

          const product = findMatchingProduct(query, products);
          if (!product) {
            appendAssistantReply(
              `'${query}' stock register mein nahi mila. Aap Stock tab mein check ya naya item add kar sakte hain.`,
              { isWarning: true, followUp: FOLLOW_UP_MESSAGE }
            );
            return;
          }

          const shortName = product.name.split(' (')[0];
          const isLow = product.quantity <= product.minThreshold;
          const alertText = isLow
            ? ` Kam Stock Alert: Minimum ${product.minThreshold} ${product.unit} hona chahiye — distributor ko order de dein!`
            : ` Stock theek hai (minimum threshold: ${product.minThreshold} ${product.unit}).`;
          appendAssistantReply(
            `Aapke paas ${product.quantity} ${product.unit} ${shortName} ke available hain.${alertText}`,
            {
              richCard: { productStock: product },
              isWarning: isLow,
              followUp: FOLLOW_UP_MESSAGE,
            }
          );
          return;
        }

        case 'UPDATE_STOCK': {
          const query = parsed.productName?.trim() ?? '';
          const qty = parsed.quantity ?? null;
          const product = query ? findMatchingProduct(query, products) : null;
          if (!product || qty === null || qty < 0) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply(
              "Kis item ka stock update karna hai aur kitni quantity? Udaharan: 'Maggi mein 20 packet add kar do'."
            );
            return;
          }
          const newQty = parsed.stockDeltaMode === 'ADD' ? product.quantity + qty : qty;
          const prompt = `${product.name} ka stock ${product.quantity} se badalkar ${newQty} ${product.unit} karna hai. Kya main ise save kar doon?`;
          setActiveConfirmation({
            kind: 'STOCK',
            operationUuid: generateUuid(),
            product,
            newQuantity: newQty,
            readbackPrompt: prompt,
          });
          setWorkflowStage('CONFIRM');
          appendAssistantReply(prompt);
          return;
        }

        case 'CHECK_BALANCE': {
          const name = parsed.customerName?.trim() ?? '';
          if (!name) {
            const total = snapshot?.totalUdhaar ?? 0;
            const dueCount = customers.filter((c) => c.balance > 0).length;
            setWorkflowStage('RESPOND');
            appendAssistantReply(
              `Kul ${dueCount} customers par total udhaar ${formatInr(total)} baaki hai.`,
              { followUp: FOLLOW_UP_MESSAGE }
            );
            return;
          }
          const matches = findMatchingCustomers(
            name,
            parsed.localityHint,
            parsed.phoneHint,
            customers
          );
          if (matches.length === 0) {
            setWorkflowStage('RESPOND');
            appendAssistantReply(`'${name}' naam ka koi customer khata mein nahi mila.`, {
              isWarning: true,
              followUp: FOLLOW_UP_MESSAGE,
            });
            return;
          }
          if (matches.length > 1) {
            setWorkflowStage('VALIDATE');
            setActiveDisambiguation({
              intentType: 'CHECK_BALANCE',
              note: clean,
              candidates: matches,
            });
            const locOptions = matches.map((m) => `${m.locality} wale`).join(' ya ');
            appendAssistantReply(
              `${matches[0].name} ${matches.length} hain. ${locOptions} ka balance dekhna hai?`
            );
            return;
          }
          setWorkflowStage('RESPOND');
          appendAssistantReply(
            `${matches[0].name} (${matches[0].locality}) ka total baaki ${formatInr(matches[0].balance)} hai.`,
            { richCard: { customerBalance: matches[0] }, followUp: FOLLOW_UP_MESSAGE }
          );
          return;
        }

        case 'ADD_SALE': {
          const amount = parsed.amount ?? null;
          if (!amount || amount <= 0) {
            setWorkflowStage('VALIDATE');
            appendAssistantReply('Kitne rupaye ki sale add karni hai? Kripya amount batayein.');
            return;
          }
          const mode = parsed.paymentMode === 'UPI' ? 'UPI' : 'CASH';
          const prompt = `Aaj ke sales register mein ${formatInr(amount)} (${mode}) ki sale add karni hai. Kya main ise save kar doon?`;
          setActiveConfirmation({
            kind: 'SALE',
            operationUuid: generateUuid(),
            amount,
            paymentMode: mode,
            itemsSummary: 'Voice counter sale',
            readbackPrompt: prompt,
          });
          setWorkflowStage('CONFIRM');
          appendAssistantReply(prompt);
          return;
        }

        case 'END_CONVERSATION': {
          setActiveConfirmation(null);
          setActiveDisambiguation(null);
          setWorkflowStage('IDLE');
          appendAssistantReply(
            'Dhanyawad! Dukaan ke kaam ke liye jab bhi zaroorat ho, mujhe phir bulaiyega. Namaste!'
          );
          return;
        }

        default: {
          setWorkflowStage('IDLE');
          appendAssistantReply(
            "Maaf kijiye, main yeh samajh nahi paaya. Main aapki in kaamon mein madad kar sakta hoon:\n1. Naya customer add karna (jaise: 'Naya customer Ravi Kumar Lalbagh add karo')\n2. Udhaar ya Payment likhna (jaise: 'Rahul Sharma ko 500 rupaye ka udhaar diya')\n3. Aaj ki Sale check karna (jaise: 'Aaj kitni sale hui?')\n4. Stock check karna (jaise: 'Dukaan mein kitna Maggi stock bacha hai?')\nKripya dobara bolein.",
            { isWarning: true }
          );
        }
      }
    },
    [
      activeConfirmation,
      activeDisambiguation,
      appendAssistantReply,
      buildKhataConfirmation,
      handleCancelPending,
      handleConfirmPending,
      handleCorrectAmount,
      handleNoisyAudio,
      handleSelectDisambiguated,
      isOffline,
      snapshot,
    ]
  );

  const handleMicToggle = useCallback(() => {
    if (isListening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setIsListening(false);
      setPartialTranscript('');
      return;
    }
    stopSpeaking();
    setInfoBanner(null);
    const stopFn = startBrowserSpeechRecognition({
      lang: language,
      onStart: () => setIsListening(true),
      onPartial: (p) => setPartialTranscript(p),
      onFinal: (finalText) => {
        setIsListening(false);
        setPartialTranscript('');
        handleUserUtterance(finalText);
      },
      onNoiseOrUnclear: () => {
        setIsListening(false);
        setPartialTranscript('');
        handleNoisyAudio();
      },
      onEnd: () => setIsListening(false),
      onUnavailable: (reason) => {
        setIsListening(false);
        setShowManualInput(true);
        setInfoBanner(reason);
      },
    });
    stopRecRef.current = stopFn;
  }, [handleNoisyAudio, handleUserUtterance, isListening, language]);

  const runDemoScenario = (utterance: string, openMobile = true) => {
    setActiveTab('home');
    if (openMobile) setMobileVoiceOpen(true);
    setActiveDisambiguation(null);
    setActiveConfirmation(null);
    setWorkflowStage('IDLE');
    setNoiseRetryCount(0);
    setMessages([
      { id: generateUuid(), isUser: false, text: GREETINGS[language], timestamp: Date.now() },
    ]);
    window.setTimeout(() => {
      handleUserUtterance(utterance);
    }, 60);
  };

  const handleStartCall = () => {
    resetVoiceSession();
    setCallSeconds(0);
    setCallMuted(false);
    setCallSpeaker(true);
    setCallCaption(GREETINGS[language]);
    setCallOpen(true);
  };

  // Manual CRUD handlers synced with server / offline queue
  const handleAddCustomer = async (payload: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => {
    if (isOffline) {
      showToast('Naya customer add karne ke liye Online Mode chalu karein.');
      return { ok: false, error: 'Offline mode active hai.' };
    }
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Customer add nahi ho saka.' };
    if (data.snapshot) setSnapshot(data.snapshot);
    setVoiceCustomerDraft(null);
    if (activeConfirmation?.kind === 'NEW_CUSTOMER') {
      setActiveConfirmation(null);
      setWorkflowStage('IDLE');
    }
    showToast(`${data.customer.name} (${data.customer.locality}) khata mein jud gaye!`);
    return { ok: true, customer: data.customer as Customer };
  };

  const handleOpenCustomerCreationForm = useCallback(
    (draft: { name: string; locality: string; phone: string; initialBalance: number }) => {
      setVoiceCustomerDraft(draft);
      setActiveTab('khata');
      setMobileVoiceOpen(false);
    },
    []
  );

  const handleUpdateCustomer = async (payload: {
    id: number;
    name: string;
    locality: string;
    phone: string;
  }) => {
    if (isOffline) {
      showToast('Customer details badalne ke liye Online Mode chalu karein.');
      return { ok: false, error: 'Offline mode active hai.' };
    }
    try {
      const res = await fetch(`/api/customers/${payload.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          locality: payload.locality,
          phone: payload.phone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Customer details update nahi ho sake.' };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      showToast(`${data.customer.name} (${data.customer.locality}) ki jankari update ho gayi!`);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Server se connect nahi ho saka. Kripya dobara koshish karein.' };
    }
  };

  const handleDeleteCustomer = async (customerId: number) => {
    if (isOffline) {
      showToast('Customer delete karne ke liye Online Mode chalu karein.');
      return { ok: false, error: 'Offline mode active hai.' };
    }
    try {
      const res = await fetch(`/api/customers/${customerId}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || 'Customer delete nahi ho saka.' };
      }
      if (data.snapshot) setSnapshot(data.snapshot);
      const removedName = data.deletedCustomer?.name ?? 'Customer';
      const removedLocality = data.deletedCustomer?.locality
        ? ` (${data.deletedCustomer.locality})`
        : '';
      showToast(`${removedName}${removedLocality} ka khata delete kar diya gaya.`);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Server se connect nahi ho saka. Kripya dobara koshish karein.' };
    }
  };

  const handleManualKhataTx = async (payload: {
    customerId: number;
    type: 'UDHAAR' | 'PAYMENT';
    amount: number;
    note: string;
    items?: KhataPurchasedItem[];
    timestamp?: number;
  }) => {
    const opUuid = generateUuid();
    const customer = snapshot?.customers.find((c) => c.id === payload.customerId);
    if (isOffline) {
      const queued: QueuedOfflineOperation = {
        operationUuid: opUuid,
        operationType: payload.type === 'UDHAAR' ? 'ADD_UDHAAR' : 'RECORD_PAYMENT',
        summary: `${payload.type === 'UDHAAR' ? 'Udhaar' : 'Payment'} ${formatInr(payload.amount)} — ${customer?.name ?? 'Customer'}`,
        createdAt: Date.now(),
        payload: { ...payload, source: 'MANUAL' },
      };
      persistQueue([...offlineQueue, queued]);
      showToast('Offline Mode: Entry safe queue mein save ho gayi.');
      return;
    }
    const res = await fetch('/api/khata/transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, source: 'MANUAL', operationUuid: opUuid }),
    });
    const data = await res.json();
    if (res.ok && data.snapshot) {
      setSnapshot(data.snapshot);
      showToast(data.message);
    } else {
      showToast(data.error || 'Save nahi ho saka.');
    }
  };

  const handleAddProduct = async (payload: {
    name: string;
    hindiAliases: string;
    category: string;
    quantity: number;
    unit: string;
    minThreshold: number;
    pricePerUnit: number;
  }) => {
    if (isOffline) {
      return { ok: false, error: 'Naya product add karne ke liye Online Mode chalu karein.' };
    }
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error || 'Product add nahi ho saka.' };
    if (data.snapshot) setSnapshot(data.snapshot);
    showToast(`${data.product.name} stock register mein add ho gaya!`);
    return { ok: true };
  };

  const handleManualStockUpdate = async (payload: {
    productId: number;
    quantity: number;
    minThreshold: number;
  }) => {
    const product = snapshot?.products.find((p) => p.id === payload.productId);
    if (isOffline) {
      const queued: QueuedOfflineOperation = {
        operationUuid: generateUuid(),
        operationType: 'UPDATE_STOCK',
        summary: `Stock: ${product?.name ?? 'Item'} → ${payload.quantity}`,
        createdAt: Date.now(),
        payload: {
          productId: payload.productId,
          newQuantity: payload.quantity,
          newMinThreshold: payload.minThreshold,
        },
      };
      persistQueue([...offlineQueue, queued]);
      showToast('Offline Mode: Stock update safe queue mein save ho gaya.');
      return;
    }
    const res = await fetch(`/api/products/${payload.productId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quantity: payload.quantity,
        minThreshold: payload.minThreshold,
      }),
    });
    const data = await res.json();
    if (res.ok && data.snapshot) {
      setSnapshot(data.snapshot);
      showToast(data.message);
    } else {
      showToast(data.error || 'Stock update nahi ho saka.');
    }
  };

  const handleManualSale = async (payload: {
    amount: number;
    paymentMode: 'CASH' | 'UPI';
    itemsSummary: string;
  }) => {
    const opUuid = generateUuid();
    if (isOffline) {
      const queued: QueuedOfflineOperation = {
        operationUuid: opUuid,
        operationType: 'ADD_SALE',
        summary: `Sale ${formatInr(payload.amount)} (${payload.paymentMode})`,
        createdAt: Date.now(),
        payload: { ...payload, source: 'MANUAL' },
      };
      persistQueue([...offlineQueue, queued]);
      showToast('Offline Mode: Sale safe queue mein save ho gayi.');
      return;
    }
    const res = await fetch('/api/sales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, source: 'MANUAL', operationUuid: opUuid }),
    });
    const data = await res.json();
    if (res.ok && data.snapshot) {
      setSnapshot(data.snapshot);
      showToast(data.message);
    } else {
      showToast(data.error || 'Sale record nahi ho saki.');
    }
  };

  const t = getTranslations(language);
  const currentLangOption = getLanguageOption(language);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#171C19] pb-20 lg:pb-8">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E3DFD5] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="text-xl font-extrabold tracking-tight text-[#0E4D3B] whitespace-nowrap shrink-0"
          >
            DukaanMitra
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#535D57]">
            {(
              [
                ['home', t.navHome],
                ['khata', t.navKhata],
                ['stock', t.navStock],
                ['sales', t.navSales],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab
                    ? 'font-bold text-[#0E4D3B] underline decoration-2 underline-offset-8'
                    : 'hover:text-[#171C19]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (activeTab !== 'home') setActiveTab('home');
                setMobileVoiceOpen(true);
                handleMicToggle();
              }}
              aria-label="Global Voice Assistant Mic"
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0 ${
                isListening
                  ? 'bg-[#C42424] hover:bg-[#A61C1C]'
                  : 'bg-[#D9581A] hover:bg-[#B34410]'
              }`}
            >
              <Mic className="h-4 w-4" />
              <span className="hidden sm:inline">{t.speakActionBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleStartCall}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#083528] whitespace-nowrap shrink-0"
            >
              <Phone className="h-4 w-4" />
              {t.callAssistantBtn}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {/* Spoken Welcome Intro Banner ("Welcome to DukaanMitra app!") */}
        <WelcomeIntroBanner
          language={language}
          onPlayWelcomeVoice={() => playWelcomeIntroVoice()}
          onOpenModal={() => {
            setWelcomeModalOpen(true);
            playWelcomeIntroVoice();
          }}
        />

        {/* Workspace Utility Toolbar (Language Switch + Regional Languages + Offline Test Switch) */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#E3DFD5] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#535D57]">
            {t.registeredDukaanLabel}{' '}
            <strong className="font-bold text-[#171C19]">Amit Kushwaha</strong> (Amit Kushwaha
            Kirana Store) · <span className="text-xs">{t.shopTagline}</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary & Regional Language Selector Pills + Dropdown */}
            <div
              role="group"
              aria-label="Interface Language Selector"
              className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EFEDE7] p-1"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    resetVoiceSession(opt.code);
                  }}
                  title={`${opt.nativeLabel} (${opt.englishName} - ${opt.regionLabel})`}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === opt.code
                      ? 'bg-[#0E4D3B] text-white shadow-xs'
                      : 'text-[#535D57] hover:bg-white/60 hover:text-[#171C19]'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#E3DFD5] bg-[#F7F6F2] px-2.5 py-1.5 text-xs text-[#0E4D3B]">
              <Globe className="h-3.5 w-3.5 shrink-0" />
              <select
                aria-label="Select Regional Language"
                value={language}
                onChange={(e) => {
                  const nextLang = e.target.value as AppLanguage;
                  setLanguage(nextLang);
                  resetVoiceSession(nextLang);
                }}
                className="bg-transparent font-semibold text-[#0E4D3B] focus:outline-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel} ({opt.englishName})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                const next = !simulatedOffline;
                setSimulatedOffline(next);
                if (!next && offlineQueue.length > 0) {
                  window.setTimeout(() => syncOfflineQueue(), 120);
                } else if (next) {
                  showToast('Offline Mode ON — ab entries safe sync queue mein store hongi.');
                }
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isOffline
                  ? 'border-[#B45309] bg-[#FEF3E2] text-[#B45309]'
                  : 'border-[#E3DFD5] bg-white text-[#0E4D3B] hover:bg-[#F7F6F2]'
              }`}
            >
              {isOffline ? <CloudOff className="h-4 w-4" /> : <Cloud className="h-4 w-4" />}
              {isOffline ? t.offlineModeBtn : t.onlineSyncBtn}
            </button>
          </div>
        </div>

        {/* Connectivity / Pending Operations Banner */}
        <div className="mb-5">
          <OfflineBanner
            isOffline={isOffline}
            pendingCount={offlineQueue.length}
            isSyncing={isSyncing}
            language={language}
            onSyncNow={syncOfflineQueue}
            onGoOnline={() => {
              setSimulatedOffline(false);
              window.setTimeout(() => syncOfflineQueue(), 120);
            }}
          />
        </div>

        {loading && !snapshot ? (
          <div className="rounded-2xl border border-[#E3DFD5] bg-white p-12 text-center text-sm text-[#535D57]">
            {t.loadingDbText}
          </div>
        ) : activeTab === 'home' && snapshot ? (
          /* Home Tab: 2-column responsive layout (Voice Anchor + Live Pulse + Quick Demos on Left, Live Conversational Assistant Docked on Right on Desktop) */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-6">
              {/* Dominant Focal Anchor: Prominent "Speak to DukaanMitra" Mic Hero */}
              <section className="rounded-3xl bg-[#0E4D3B] px-6 py-8 text-center text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/90">
                  <Globe className="h-3.5 w-3.5" />
                  {currentLangOption.nativeLabel} · {currentLangOption.regionLabel}
                </span>
                <h1 className="mx-auto mt-3 max-w-md text-2xl font-bold leading-snug sm:text-3xl">
                  {t.heroTitle}
                </h1>
                <p className="mt-2 text-sm text-white/80">
                  {t.heroSubtitle}
                </p>

                <div className="mt-6 flex flex-col items-center">
                  <div className="relative flex items-center justify-center">
                    <span className="animate-mic-ripple absolute h-28 w-28 rounded-full bg-[#D9581A]/40" />
                    <button
                      type="button"
                      onClick={() => {
                        setMobileVoiceOpen(true);
                        handleMicToggle();
                      }}
                      aria-label={t.speakToDukaanMitraBtn}
                      className={`relative flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95 ${
                        isListening
                          ? 'bg-[#C42424]'
                          : 'bg-[#D9581A] hover:bg-[#B34410]'
                      }`}
                    >
                      <Mic className="h-10 w-10 text-white" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setMobileVoiceOpen(true);
                      handleMicToggle();
                    }}
                    className="mt-5 inline-flex min-h-[52px] w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-white px-6 text-base font-bold text-[#083528] transition-colors hover:bg-[#E8F3EE]"
                  >
                    <Mic className="h-5 w-5 text-[#D9581A]" />
                    {t.speakToDukaanMitraBtn}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileVoiceOpen(true)}
                    className="mt-2 text-xs font-medium text-white/80 underline-offset-4 hover:underline lg:hidden"
                  >
                    {t.openVoiceSheetLink}
                  </button>
                </div>
              </section>

              {/* Live Business Pulse Strip */}
              <section>
                <h2 className="mb-3 text-base font-bold text-[#171C19]">{t.livePulseHeading}</h2>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('sales')}
                    className="rounded-2xl border border-[#E3DFD5] bg-white p-3.5 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <p className="text-xs text-[#535D57]">{t.todaySaleCardTitle}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#157A3E] tabular-nums sm:text-xl">
                      {formatInr(snapshot.todaySummary.totalAmount)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7B857F]">
                      {snapshot.todaySummary.billCount} {t.billsCountSuffix}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('khata')}
                    className="rounded-2xl border border-[#E3DFD5] bg-white p-3.5 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <p className="text-xs text-[#535D57]">{t.totalUdhaarCardTitle}</p>
                    <p className="mt-1 font-mono text-lg font-bold text-[#D9581A] tabular-nums sm:text-xl">
                      {formatInr(snapshot.totalUdhaar)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7B857F]">{t.pendingCollectionSub}</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('stock')}
                    className="rounded-2xl border border-[#E3DFD5] bg-white p-3.5 text-left transition-colors hover:bg-[#FAF9F6]"
                  >
                    <p className="text-xs text-[#535D57]">{t.lowStockCardTitle}</p>
                    <p
                      className={`mt-1 font-mono text-lg font-bold tabular-nums sm:text-xl ${
                        snapshot.lowStockCount > 0 ? 'text-[#C42424]' : 'text-[#0E4D3B]'
                      }`}
                    >
                      {snapshot.lowStockCount} {t.itemsCountSuffix}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7B857F]">
                      {snapshot.lowStockCount > 0 ? t.orderNowSub : t.allGoodSub}
                    </p>
                  </button>
                </div>
              </section>

              {/* Quick Spoken Demo Scenarios */}
              <section>
                <div className="mb-3">
                  <h2 className="text-base font-bold text-[#171C19]">
                    {t.demosHeading}
                  </h2>
                  <p className="text-xs text-[#535D57]">
                    {t.demosSubtitle}
                  </p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-[#E3DFD5] bg-white divide-y divide-[#EFEDE7]">
                  {[
                    {
                      title:
                        language === 'HINDI'
                          ? 'माइक से बोलकर नया ग्राहक (नाम) जोड़ें'
                          : language === 'ENGLISH'
                            ? 'Add New Customer Name via Voice Mic'
                            : 'Mic se Bol kar Naya Customer Name Add Karein',
                      subtitle:
                        '"Naya customer Deepak Kushwaha Gandhi Nagar khata mein add kar do."',
                      action: () =>
                        runDemoScenario(
                          'Naya customer Deepak Kushwaha Gandhi Nagar khata mein add kar do.'
                        ),
                    },
                    {
                      title: t.demo1Title,
                      subtitle: t.demo1Sub,
                      action: () => runDemoScenario('Rahul Sharma ko 500 rupaye ka udhaar diya.'),
                    },
                    {
                      title: t.demo2Title,
                      subtitle: t.demo2Sub,
                      action: () => runDemoScenario('Aaj kitni sale hui?'),
                    },
                    {
                      title: t.demo3Title,
                      subtitle: t.demo3Sub,
                      action: () => runDemoScenario('Dukaan mein kitna Maggi stock bacha hai?'),
                    },
                    {
                      title: t.demo4Title,
                      subtitle: t.demo4Sub,
                      action: () => runDemoScenario('Meena Devi ko 5000 rupaye ka udhaar diya.'),
                    },
                    {
                      title: t.demo5Title,
                      subtitle: t.demo5Sub,
                      action: () => runDemoScenario('Priya Verma ne 300 rupaye jama kiye.'),
                    },
                    {
                      title: t.demo6Title,
                      subtitle: t.demo6Sub,
                      action: () => {
                        setMobileVoiceOpen(true);
                        handleNoisyAudio();
                      },
                    },
                    {
                      title: t.demo7Title,
                      subtitle: t.demo7Sub,
                      action: handleStartCall,
                    },
                  ].map((demo) => (
                    <button
                      key={demo.title}
                      type="button"
                      onClick={demo.action}
                      className="flex min-h-[60px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[#F7F6F2]"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#171C19]">{demo.title}</p>
                        <p className="truncate text-xs text-[#535D57]">{demo.subtitle}</p>
                      </div>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F3EE] text-[#0E4D3B]">
                        <Play className="h-4 w-4" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column on Desktop: Always-Visible Live Conversational Voice Workspace */}
            <div className="hidden lg:sticky lg:top-22 lg:col-span-6 lg:block lg:h-[calc(100vh-7.5rem)]">
              <VoiceWorkspace
                messages={messages}
                isListening={isListening}
                isProcessing={isProcessing}
                partialTranscript={partialTranscript}
                activeDisambiguation={activeDisambiguation}
                activeConfirmation={activeConfirmation}
                workflowStage={workflowStage}
                showManualInput={showManualInput}
                ttsEnabled={ttsEnabled}
                isOffline={isOffline}
                infoBanner={infoBanner}
                language={language}
                onMicClick={handleMicToggle}
                onSubmitText={handleUserUtterance}
                onSelectCustomer={handleSelectDisambiguated}
                onConfirm={handleConfirmPending}
                onCorrectAmount={handleCorrectAmount}
                onCancel={handleCancelPending}
                onSimulateNoise={handleNoisyAudio}
                onToggleTts={() => {
                  const next = !ttsEnabled;
                  setTtsEnabled(next);
                  if (!next) stopSpeaking();
                }}
                onToggleManualInput={() => setShowManualInput((v) => !v)}
                onNewSession={() => resetVoiceSession()}
                onNavigateTab={setActiveTab}
                onOpenCustomerCreationForm={handleOpenCustomerCreationForm}
              />
            </div>
          </div>
        ) : activeTab === 'khata' && snapshot ? (
          <KhataModule
            customers={snapshot.customers}
            transactions={snapshot.transactions}
            products={snapshot.products}
            totalUdhaar={snapshot.totalUdhaar}
            todayPayments={snapshot.todayPayments}
            language={language}
            voiceCustomerDraft={voiceCustomerDraft}
            onClearVoiceCustomerDraft={() => setVoiceCustomerDraft(null)}
            onAddCustomer={handleAddCustomer}
            onUpdateCustomer={handleUpdateCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onRecordKhataTx={handleManualKhataTx}
            onNotify={showToast}
          />
        ) : activeTab === 'stock' && snapshot ? (
          <InventoryModule
            products={snapshot.products}
            language={language}
            onAddProduct={handleAddProduct}
            onUpdateStock={handleManualStockUpdate}
            onVoiceStockSearch={() => {
              setActiveTab('home');
              setMobileVoiceOpen(true);
              handleMicToggle();
            }}
          />
        ) : activeTab === 'sales' && snapshot ? (
          <SalesDashboardModule
            todaySummary={snapshot.todaySummary}
            sevenDayChart={snapshot.sevenDayChart}
            sales={snapshot.sales}
            insights={snapshot.insights}
            language={language}
            onAddSale={handleManualSale}
          />
        ) : null}
      </main>

      {/* Mobile Full-Screen Voice Sheet */}
      {mobileVoiceOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 p-2 sm:p-4 lg:hidden">
          <div className="mx-auto h-full max-w-lg">
            <VoiceWorkspace
              messages={messages}
              isListening={isListening}
              isProcessing={isProcessing}
              partialTranscript={partialTranscript}
              activeDisambiguation={activeDisambiguation}
              activeConfirmation={activeConfirmation}
              workflowStage={workflowStage}
              showManualInput={showManualInput}
              ttsEnabled={ttsEnabled}
              isOffline={isOffline}
              infoBanner={infoBanner}
              language={language}
              onMicClick={handleMicToggle}
              onSubmitText={handleUserUtterance}
              onSelectCustomer={handleSelectDisambiguated}
              onConfirm={handleConfirmPending}
              onCorrectAmount={handleCorrectAmount}
              onCancel={handleCancelPending}
              onSimulateNoise={handleNoisyAudio}
              onToggleTts={() => {
                const next = !ttsEnabled;
                setTtsEnabled(next);
                if (!next) stopSpeaking();
              }}
              onToggleManualInput={() => setShowManualInput((v) => !v)}
              onNewSession={() => resetVoiceSession()}
              onNavigateTab={setActiveTab}
              onOpenCustomerCreationForm={handleOpenCustomerCreationForm}
              onCloseMobile={() => setMobileVoiceOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar (Android-first thumb zone, 4 destinations) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E3DFD5] bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid h-16 grid-cols-4 items-center">
          {(
            [
              ['home', t.navHome, Home],
              ['khata', t.navKhata, BookOpen],
              ['stock', t.navStock, Package],
              ['sales', t.navSales, BarChart3],
            ] as const
          ).map(([tab, label, IconComp]) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative flex h-full flex-col items-center justify-center gap-0.5 ${
                  active ? 'text-[#0E4D3B]' : 'text-[#535D57]'
                }`}
              >
                <div className="relative">
                  <IconComp className="h-5 w-5" />
                  {tab === 'stock' && (snapshot?.lowStockCount ?? 0) > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C42424] px-1 text-[10px] font-bold text-white">
                      {snapshot?.lowStockCount}
                    </span>
                  )}
                </div>
                <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Simulated Phone Call Modal */}
      <SimulatedCallModal
        isOpen={callOpen}
        elapsedSeconds={callSeconds}
        isListening={isListening}
        isMuted={callMuted}
        isSpeakerOn={callSpeaker}
        lastCaption={callCaption}
        language={language}
        activeDisambiguation={activeDisambiguation}
        activeConfirmation={activeConfirmation}
        onToggleMute={() => {
          const next = !callMuted;
          setCallMuted(next);
          if (next) stopSpeaking();
        }}
        onToggleSpeaker={() => setCallSpeaker((v) => !v)}
        onMicClick={handleMicToggle}
        onQuickPhrase={(phrase) => handleUserUtterance(phrase)}
        onSelectCustomer={handleSelectDisambiguated}
        onConfirm={handleConfirmPending}
        onCancel={handleCancelPending}
        onEndCall={() => {
          stopSpeaking();
          stopRecRef.current?.();
          setIsListening(false);
          setCallOpen(false);
          showToast('DukaanMitra call samapt hui. Sabhi confirmed entries synced hain.');
        }}
      />

      {/* Welcome to DukaanMitra App Intro Modal */}
      <WelcomeIntroModal
        language={language}
        isOpenModal={welcomeModalOpen}
        onPlayWelcomeVoice={() => playWelcomeIntroVoice()}
        onCloseModal={() => setWelcomeModalOpen(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl bg-[#171C19] px-4 py-3 text-center text-sm font-medium text-white shadow-lg md:bottom-6"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
