import { needsRelaunch } from './launchError';
import { portalEndSession, portalSignOut } from '../../../shared/api/academic.generated';
import { useCallback, useEffect, useState } from 'react';
import { authenticateBotIdentity, claimBotIdentity } from '../api/bot-auth';
import type { BotLaunch } from './types';

const SESSION_KEY = 'uniflow.sessionToken';

function readSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function persistSession(token: string) {
  try {
    if (token) sessionStorage.setItem(SESSION_KEY, token);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Embedded browsers can disable storage. Keep the token in React state only.
  }
}

declare global {
  interface Window {
    WebApp?: { initData?: string; close?: () => void };
    Telegram?: { WebApp?: { initData?: string; close?: () => void } };
  }
}

function readBotLaunch(): BotLaunch {
  const telegramData = window.Telegram?.WebApp?.initData;
  if (telegramData) return { provider: 'telegram', launchData: telegramData };
  const maxData = window.WebApp?.initData;
  if (maxData) return { provider: 'max', launchData: maxData };
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const telegramLaunch = hash.get('tgWebAppData');
  if (telegramLaunch) return { provider: 'telegram', launchData: telegramLaunch };
  if (hash.has('WebAppData')) return { provider: 'max', launchData: window.location.hash.slice(1) };
  const query = window.location.search.slice(1);
  if (new URLSearchParams(query).has('vk_user_id')) return { provider: 'vk', launchData: query };
  return null;
}

export function useBotAuth() {
  const [launch] = useState<BotLaunch>(() => readBotLaunch());
  const [sessionToken, setSessionToken] = useState(readSession);
  const [status, setStatus] = useState<'checking' | 'relaunch' | 'claim' | 'ready' | 'error'>(launch ? 'checking' : sessionToken ? 'ready' : 'claim');
  const [error, setError] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);

  useEffect(() => {
    if (!launch) return undefined;
    persistSession('');
    setSessionToken('');
    let active = true;
    authenticateBotIdentity({ provider: launch.provider, launchData: launch.launchData })
      .then(({ token }) => {
        if (!active) return;
        persistSession(token);
        setSessionToken(token);
        setStatus('ready');
      })
      .catch((cause: Error) => {
        if (!active) return;
        setError(cause.message);
        if (needsRelaunch(cause)) {
          setStatus('relaunch');
          return;
        }
        setStatus(cause.message.toLocaleLowerCase('ru-RU').includes('не привязан') ? 'claim' : 'error');
      });
    return () => { active = false; };
  }, [launch]);

  const submitClaim = useCallback(async (email: string, claimCode: string) => {
    if (!launch) return;
    setClaimBusy(true);
    setError('');
    try {
      const { token } = await claimBotIdentity({
        provider: launch.provider,
        launchData: launch.launchData,
        email: email.trim(),
        claimCode: claimCode.trim(),
      });
      persistSession(token);
      setSessionToken(token);
      setStatus('ready');
      return true;
    } catch (cause) {
      setError((cause as Error).message);
      if (needsRelaunch(cause)) setStatus('relaunch');
    } finally {
      setClaimBusy(false);
    }
  }, [launch]);

  const invalidateSession = useCallback((message: string) => {
    persistSession('');
    setSessionToken('');
    setError(message);
    setStatus('error');
  }, []);

  const signOut = useCallback(async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      if (launch) await portalSignOut({}, sessionToken, controller.signal);
      else await portalEndSession({}, sessionToken, controller.signal);
      persistSession('');
      setSessionToken('');
      setError('');
      setStatus('claim');
    } finally {
      window.clearTimeout(timeout);
    }
  }, [launch, sessionToken]);

  return { signOut, launch, sessionToken, status, error, claimBusy, submitClaim, invalidateSession };
}
