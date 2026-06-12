// ============================================================
// EcoGuide AI — AI Coach Page
// Chat-like coaching interface with recommendations
// ============================================================

import { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge } from '../components/ui';
import { processUserQuery, generateCoachingResponse } from '../services/coachEngine';
import { explainPriority } from '../services/priorityEngine';
import { CATEGORY_LABELS, DIFFICULTY_LABELS } from '../utils/constants';
import { formatEmission } from '../utils/formatters';
import type { CoachMessage, Recommendation } from '../types';
import { Send, Bot, User, ChevronDown, ChevronUp, Leaf, Sparkles } from 'lucide-react';

const QUICK_PROMPTS = [
  '🚗 How can I reduce transport emissions?',
  '🍽️ Tips for sustainable eating?',
  '⚡ How to save energy at home?',
  '🛍️ Reduce shopping footprint?',
  '📊 How am I doing overall?',
  '💡 Give me quick easy tips',
];

export default function CoachPage() {
  const { state } = useApp();
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState('');
  const [expandedRec, setExpandedRec] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Generate initial coaching response
  useEffect(() => {
    if (state.profile && messages.length === 0) {
      const initial = generateCoachingResponse(state.profile);
      setMessages([initial]);
    }
  }, [state.profile]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (text?: string) => {
    const query = text || input.trim();
    if (!query || !state.profile) return;

    const userMsg: CoachMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };

    const response = processUserQuery(state.profile, query);

    setMessages(prev => [...prev, userMsg, response]);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="mb-4 animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Bot className="w-6 h-6 text-emerald-400" />
          AI Carbon Coach
        </h1>
        <p className="text-text-muted mt-1">Your personal sustainability advisor</p>
      </div>

      {/* Chat Area */}
      <Card className="flex-1 overflow-hidden flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex gap-3 ${msg.type === 'user' ? 'justify-end' : ''} animate-fade-in`}>
              {msg.type === 'coach' && (
                <div className="w-8 h-8 rounded-xl gradient-emerald flex items-center justify-center shrink-0">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
              )}

              <div className={`max-w-[80%] ${msg.type === 'user' ? 'order-first' : ''}`}>
                <div className={`rounded-2xl p-4 ${
                  msg.type === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-md'
                    : 'bg-bg-secondary border border-border rounded-bl-md'
                }`}>
                  <div className="text-sm whitespace-pre-wrap leading-relaxed">
                    {msg.content.split('\n').map((line, i) => {
                      // Simple markdown-like bold parsing
                      const parts = line.split(/\*\*(.*?)\*\*/g);
                      return (
                        <p key={i} className={line === '' ? 'h-2' : 'mb-1'}>
                          {parts.map((part, j) =>
                            j % 2 === 1 ? <strong key={j} className="font-semibold">{part}</strong> : part
                          )}
                        </p>
                      );
                    })}
                  </div>
                </div>

                {/* Recommendation Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.recommendations.map(rec => (
                      <RecommendationCard
                        key={rec.id}
                        rec={rec}
                        expanded={expandedRec === rec.id}
                        onToggle={() => setExpandedRec(expandedRec === rec.id ? null : rec.id)}
                      />
                    ))}
                  </div>
                )}

                <p className="text-[10px] text-text-muted mt-1 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {msg.type === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {QUICK_PROMPTS.map(prompt => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="px-3 py-1.5 rounded-full bg-bg-card border border-border text-xs text-text-secondary
                  hover:border-emerald-700/50 hover:text-text-primary whitespace-nowrap transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask your AI coach anything..."
              className="flex-1 px-4 py-3 bg-bg-input border border-border rounded-xl text-text-primary placeholder:text-text-muted
                focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-sm"
              aria-label="Type your message to the AI coach"
            />
            <Button onClick={() => handleSend()} disabled={!input.trim()} icon={<Send className="w-4 h-4" />} aria-label="Send message">
              Send
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

// --- Recommendation Card Sub-component ---

function RecommendationCard({
  rec,
  expanded,
  onToggle,
}: {
  rec: Recommendation;
  expanded: boolean;
  onToggle: () => void;
}) {
  const priorityExplanation = explainPriority(rec);

  return (
    <div className="rounded-xl bg-bg-card border border-border overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-3 text-left hover:bg-bg-card-hover transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium text-text-primary truncate">{rec.action}</span>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-text-muted shrink-0" /> : <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />}
      </button>

      {expanded && (
        <div className="p-3 pt-0 border-t border-border/50 animate-fade-in">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="p-2 rounded-lg bg-bg-secondary">
              <p className="text-[10px] text-text-muted uppercase">Estimated Reduction</p>
              <p className="text-sm font-semibold text-emerald-400">{formatEmission(rec.estimatedReductionKg)}/mo</p>
            </div>
            <div className="p-2 rounded-lg bg-bg-secondary">
              <p className="text-[10px] text-text-muted uppercase">Difficulty</p>
              <p className="text-sm font-semibold" style={{ color: DIFFICULTY_LABELS[rec.difficulty].color }}>
                {DIFFICULTY_LABELS[rec.difficulty].label}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-bg-secondary">
              <p className="text-[10px] text-text-muted uppercase">Timeline</p>
              <p className="text-sm font-semibold text-text-primary">{rec.timeline}</p>
            </div>
            <div className="p-2 rounded-lg bg-bg-secondary">
              <p className="text-[10px] text-text-muted uppercase">Priority Score</p>
              <p className="text-sm font-semibold text-text-primary">{rec.priorityScore}/18</p>
            </div>
          </div>

          {/* Explainability */}
          <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
            <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider mb-1">💡 Why this recommendation?</p>
            <p className="text-xs text-text-secondary leading-relaxed">{rec.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
