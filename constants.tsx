
import React from 'react';
import { User, Poll } from './types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alex Rivera',
    username: 'arivera',
    avatar: 'https://picsum.photos/seed/u1/200',
    friends: ['u2', 'u3']
  },
  {
    id: 'u2',
    name: 'Sarah Chen',
    username: 'schen',
    avatar: 'https://picsum.photos/seed/u2/200',
    friends: ['u1']
  },
  {
    id: 'u3',
    name: 'Jordan Smith',
    username: 'jsmith',
    avatar: 'https://picsum.photos/seed/u3/200',
    friends: ['u1']
  }
];

export const MOCK_POLLS: Poll[] = [
  {
    id: 'p1',
    creatorId: 'u1',
    title: 'Which sunset vibe is better?',
    description: 'Help me choose my new wallpaper!',
    createdAt: Date.now() - 3600000,
    voterIds: ['u2'],
    userVotes: { 'u2': 'o1' },
    options: [
      { id: 'o1', imageUrl: 'https://picsum.photos/seed/sunset1/800/600', voteCount: 12, description: 'A calm evening by the coast with gentle waves.' },
      { id: 'o2', imageUrl: 'https://picsum.photos/seed/sunset2/800/600', voteCount: 8, description: 'Fiery orange skies behind a mountain silhouette.' }
    ],
    aiCritique: "The first one captures a serene coastal energy, while the second is all about that dramatic mountain glow. Prediction: The ocean wins by a hair!"
  },
  {
    id: 'p2',
    creatorId: 'u2',
    title: 'New Logo Concepts',
    description: 'Which one feels more tech-forward?',
    createdAt: Date.now() - 7200000,
    voterIds: [],
    userVotes: {},
    options: [
      { id: 'o3', imageUrl: 'https://picsum.photos/seed/logo1/800/600', voteCount: 45, description: 'Minimalist geometric shape representing growth.' },
      { id: 'o4', imageUrl: 'https://picsum.photos/seed/logo2/800/600', voteCount: 32, description: 'Sleek typographic logo with futuristic fonts.' },
      { id: 'o5', imageUrl: 'https://picsum.photos/seed/logo3/800/600', voteCount: 21, description: 'Abstract mark using a vibrant gradient palette.' }
    ]
  }
];

export const Icons = {
  Home: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>,
  Plus: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>,
  Users: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
  User: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
  Sparkles: () => <svg className="w-5 h-5 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" /></svg>,
  Check: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
};
