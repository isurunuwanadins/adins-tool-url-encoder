'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Link2,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Copy,
  Trash2,
  ArrowLeftRight,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal,
} from 'lucide-react';

export default function UrlEncoderPage() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [scope, setScope] = useState<'component' | 'full'>('component');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const result = useMemo(() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      if (mode === 'encode') {
        return {
          output: scope === 'component' ? encodeURIComponent(input) : encodeURI(input),
          error: null,
        };
      } else {
        return {
          output: scope === 'component' ? decodeURIComponent(input) : decodeURI(input),
          error: null,
        };
      }
    } catch {
      return { output: '', error: 'Malformed URI sequence for decoding.' };
    }
  }, [input, mode, scope]);

  const queryParams = useMemo(() => {
    const target = mode === 'decode' && !result.error && result.output ? result.output : input;
    const qIdx = target.indexOf('?');
    const qs = qIdx >= 0 ? target.slice(qIdx + 1) : target.includes('=') && !target.includes(' ') ? target : '';
    if (!qs) return [];
    try {
      return Array.from(new URLSearchParams(qs).entries());
    } catch {
      return [];
    }
  }, [input, mode, result]);

  const handleSwap = () => {
    if (!result.output || result.error) return;
    setInput(result.output);
    setMode((m) => (m === 'encode' ? 'decode' : 'encode'));
    showToast('Swapped input & output');
  };

  const handleCopy = async () => {
    if (!result.output) return;
    await navigator.clipboard.writeText(result.output);
    showToast('Copied output to clipboard');
  };

  return (
    <div className="fixed inset-0 z-[90] w-full h-[100dvh] overflow-hidden flex flex-col bg-[#F3F5F8] dark:bg-[#0B0F17] text-[#0F172A] dark:text-slate-100 transition-colors">
      <header className="h-[52px] shrink-0 bg-white dark:bg-[#111827] border-b border-[#E5E7EB] dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 hover:bg-[#EFF6FF] dark:hover:bg-slate-700 text-[12px] font-semibold shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Back to Tools</span>
            <span className="sm:hidden">Tools</span>
          </Link>
          <div className="min-w-0">
            <div className="text-[14px] font-bold truncate flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-[#2563EB] shrink-0" />
              URL Encoder / Decoder &amp; Query Parser
            </div>
            <div className="text-[11px] text-[#94A3B8] truncate">
              encodeURIComponent • encodeURI • Query Parameter Inspector • 100% Offline
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!result.output || !!result.error}
            className="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 disabled:opacity-40 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Swap</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!result.output}
            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 text-rose-500 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-[#CBD5E1] dark:border-slate-700 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className={`hidden md:flex flex-col shrink-0 bg-white dark:bg-[#111827] border-r border-[#E5E7EB] dark:border-slate-800 transition-all duration-200 ${railCollapsed ? 'w-[52px]' : 'w-[252px]'}`}>
          <div className="p-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            {!railCollapsed && (
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1.5 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#2563EB]" /> URL Options
              </span>
            )}
            <button type="button" onClick={() => setRailCollapsed((v) => !v)} className="p-1.5 rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-slate-800 text-slate-500 ml-auto cursor-pointer">
              {railCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
          {!railCollapsed && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Direction</div>
                <button
                  type="button"
                  onClick={() => setMode('encode')}
                  className={`w-full px-3 py-2 rounded-lg font-bold text-left cursor-pointer ${mode === 'encode' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Encode URL
                </button>
                <button
                  type="button"
                  onClick={() => setMode('decode')}
                  className={`w-full px-3 py-2 rounded-lg font-bold text-left cursor-pointer ${mode === 'decode' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Decode URL
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Encoding Scope</div>
                <button
                  type="button"
                  onClick={() => setScope('component')}
                  className={`w-full px-3 py-2 rounded-lg font-semibold text-left cursor-pointer ${scope === 'component' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Component (Full escape)
                </button>
                <button
                  type="button"
                  onClick={() => setScope('full')}
                  className={`w-full px-3 py-2 rounded-lg font-semibold text-left cursor-pointer ${scope === 'full' ? 'bg-[#EFF6FF] dark:bg-blue-600/20 text-[#2563EB] dark:text-blue-400' : 'bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-600 dark:text-slate-300'}`}
                >
                  Full URI (Keep :/?&amp;=)
                </button>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col overflow-y-auto p-3 sm:p-4 gap-3 min-w-0">
          {toastMsg && (
            <div className="fixed top-20 right-6 z-50 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {toastMsg}
            </div>
          )}

          <div className="flex md:hidden gap-2 shrink-0">
            <button type="button" onClick={() => setMode('encode')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'encode' ? 'bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-800 border'}`}>Encode</button>
            <button type="button" onClick={() => setMode('decode')} className={`px-3 py-1.5 rounded-lg text-xs font-bold ${mode === 'decode' ? 'bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-800 border'}`}>Decode</button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 min-h-[280px] flex-1">
            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Input String / URL</span>
                <span className="text-[11px] font-mono text-slate-400">{input.length} chars</span>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                spellCheck={false}
                placeholder="Paste URL or text here (e.g. https://adins.lk/search?q=hello world&tab=tools)..."
                className="flex-1 w-full p-4 bg-transparent font-mono text-[13px] leading-relaxed outline-none resize-none"
              />
            </section>

            <section className="rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
              <div className="px-4 py-2.5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {mode === 'encode' ? 'Encoded Output' : 'Decoded Output'}
                </span>
                <span className="text-[11px] font-mono text-slate-400">{result.output.length} chars</span>
              </div>
              {result.error ? (
                <div className="flex-1 p-5 bg-rose-50/60 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-mono text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{result.error}</span>
                </div>
              ) : (
                <textarea
                  value={result.output}
                  readOnly
                  spellCheck={false}
                  placeholder="Result updates live as you type..."
                  className="flex-1 w-full p-4 bg-transparent font-mono text-[13px] leading-relaxed text-emerald-700 dark:text-emerald-300 outline-none resize-none break-all"
                />
              )}
            </section>
          </div>

          {queryParams.length > 0 && (
            <section className="p-4 rounded-2xl bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-slate-800 shadow-sm space-y-2 shrink-0">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Parsed Query Parameters ({queryParams.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {queryParams.map(([k, v], i) => (
                  <div key={`${k}-${i}`} className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#E5E7EB] dark:border-slate-700 font-mono text-xs">
                    <div className="text-[10px] text-slate-400 font-bold">{k}</div>
                    <div className="text-[#2563EB] dark:text-blue-400 break-all">{v}</div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

// Copyright (c) 2026 Isuru Sameera (https://adins.lk)
