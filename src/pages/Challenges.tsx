// ============================================================
// EcoGuide AI — Challenges Page
// Eco challenges with gamification
// ============================================================

import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, Button, Badge, ProgressRing } from '../components/ui';
import { getAllChallenges, startChallenge, updateChallengeProgress } from '../services/gamificationService';
import { CATEGORY_LABELS } from '../utils/constants';
import { ACHIEVEMENTS } from '../data/challenges';
import type { Challenge } from '../types';
import { Trophy, Star, Flame, Award, Play, CheckCircle2 } from 'lucide-react';

export default function ChallengesPage() {
  const { state } = useApp();
  const [activeTab, setActiveTab] = useState<'challenges' | 'achievements'>('challenges');
  const [toast, setToast] = useState<string | null>(null);

  const challenges = useMemo(() => getAllChallenges(), [state.gamification]);

  const handleStart = (challengeId: string) => {
    startChallenge(challengeId);
    setToast('Challenge started! 🎯');
    setTimeout(() => setToast(null), 3000);
  };

  const handleComplete = (challengeId: string) => {
    const result = updateChallengeProgress(challengeId, 100);
    if (result.pointsEarned > 0) {
      setToast(`Challenge completed! +${result.pointsEarned} points 🎉`);
      // Update gamification state in context
      const gamification = { ...state.gamification };
      gamification.totalPoints += result.pointsEarned;
      gamification.completedChallenges = [...gamification.completedChallenges, challengeId];
      gamification.activeChallenges = gamification.activeChallenges.filter(id => id !== challengeId);
      // Don't dispatch here as gamification service already saves
    } else {
      setToast('Challenge completed! 🎉');
    }
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-medium shadow-lg animate-slide-in-right" role="alert">
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-400" />
          Challenges & Achievements
        </h1>
        <p className="text-text-muted mt-1">Push yourself with eco challenges and earn rewards</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-slide-up">
        <Card className="text-center py-4">
          <Star className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-text-primary">{state.gamification.totalPoints}</p>
          <p className="text-xs text-text-muted">Total Points</p>
        </Card>
        <Card className="text-center py-4">
          <Flame className="w-5 h-5 text-red-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-text-primary">{state.gamification.currentStreak}</p>
          <p className="text-xs text-text-muted">Day Streak</p>
        </Card>
        <Card className="text-center py-4">
          <Trophy className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-text-primary">{state.gamification.completedChallenges.length}</p>
          <p className="text-xs text-text-muted">Completed</p>
        </Card>
        <Card className="text-center py-4">
          <Award className="w-5 h-5 text-purple-400 mx-auto mb-1" />
          <p className="text-2xl font-bold text-text-primary">Lvl {state.gamification.level}</p>
          <p className="text-xs text-text-muted">Current Level</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'challenges'}
          onClick={() => setActiveTab('challenges')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer
            ${activeTab === 'challenges' ? 'gradient-emerald text-white shadow-lg' : 'bg-bg-card border border-border text-text-secondary hover:text-text-primary'}`}
        >
          🎯 Challenges
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'achievements'}
          onClick={() => setActiveTab('achievements')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer
            ${activeTab === 'achievements' ? 'gradient-emerald text-white shadow-lg' : 'bg-bg-card border border-border text-text-secondary hover:text-text-primary'}`}
        >
          🏅 Achievements
        </button>
      </div>

      {/* Challenges Grid */}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {challenges.map((challenge, i) => {
            const isActive = state.gamification.activeChallenges.includes(challenge.id);
            const isCompleted = state.gamification.completedChallenges.includes(challenge.id);

            return (
              <Card
                key={challenge.id}
                className={`animate-slide-up ${isCompleted ? 'opacity-60' : ''}`}
                style={{ animationDelay: `${i * 0.05}s` } as React.CSSProperties}
                variant={isActive ? 'highlighted' : 'default'}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl" aria-hidden="true">{challenge.icon}</span>
                  {isCompleted && <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-label="Completed" />}
                </div>
                <h3 className="text-sm font-semibold text-text-primary mb-1">{challenge.title}</h3>
                <p className="text-xs text-text-muted mb-3">{challenge.description}</p>

                <div className="flex items-center gap-2 mb-3">
                  <Badge color={challenge.category === 'transport' ? 'amber' : challenge.category === 'energy' ? 'blue' : challenge.category === 'food' ? 'emerald' : challenge.category === 'shopping' ? 'purple' : 'red'} size="sm">
                    {CATEGORY_LABELS[challenge.category]}
                  </Badge>
                  <Badge color="teal" size="sm">{challenge.durationDays}d</Badge>
                  <Badge color="amber" size="sm">+{challenge.pointsReward} pts</Badge>
                </div>

                {isCompleted ? (
                  <p className="text-xs text-emerald-400 font-medium">✅ Completed</p>
                ) : isActive ? (
                  <Button size="sm" onClick={() => handleComplete(challenge.id)} className="w-full">
                    Mark Complete
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => handleStart(challenge.id)} className="w-full" icon={<Play className="w-3 h-3" />}>
                    Start Challenge
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Achievements Grid */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((achievement, i) => {
            const unlocked = state.gamification.unlockedAchievements.includes(achievement.id);

            return (
              <Card
                key={achievement.id}
                className={`text-center py-6 animate-slide-up ${!unlocked ? 'opacity-40 grayscale' : ''}`}
                style={{ animationDelay: `${i * 0.05}s` } as React.CSSProperties}
                variant={unlocked ? 'highlighted' : 'default'}
              >
                <span className="text-4xl block mb-3" aria-hidden="true">{achievement.icon}</span>
                <h3 className="text-sm font-semibold text-text-primary mb-1">{achievement.title}</h3>
                <p className="text-xs text-text-muted mb-2">{achievement.description}</p>
                <Badge color={unlocked ? 'emerald' : 'red'} size="sm">
                  {unlocked ? '🔓 Unlocked' : `🔒 ${achievement.condition}`}
                </Badge>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
