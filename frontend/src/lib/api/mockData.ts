import { Note, ActivityLog, RAGResponse } from '@/types';

export let mockNotes: Note[] = [
  {
    id: 'kyoto-trip-itinerary',
    title: 'Kyoto 10-Day Travel Itinerary',
    type: 'Document',
    category: 'Travel',
    source: 'Notion Sync',
    updatedAt: '2 hours ago',
    createdAt: 'Jul 12, 2026',
    indexed: true,
    chunksCount: 12,
    content: `# Kyoto 10-Day Travel Itinerary
    
Detailed travel plan, sightseeing check-ins, and local recommendations.

### Key Sightseeing Checkpoints
1. **Fushimi Inari Shrine**: Hike up the mountain path lined with thousands of vermilion torii gates. Recommended starting time is 7:00 AM to avoid crowds.
2. **Kiyomizu-dera Temple**: Historic temple offering scenic views over Kyoto. Take the walking paths through Sannenzaka and Ninenzaka afterward.
3. **Arashiyama Bamboo Grove**: Stroll through the towering bamboo forest paths, then visit Tenryu-ji Temple's zen gardens.

### Transport & Logistics
- Collect the physical JR Pass voucher at Tokyo Station JR Office before boarding the Shinkansen.
- Suica or Pasmo cards work seamlessly on all Kyoto city buses and subways.
- Hotel check-in is scheduled for 3:00 PM at Kyoto Grand Hotel.`
  },
  {
    id: 'weekly-meal-prep',
    title: 'Weekly Meal Prep & Grocery List',
    type: 'Note',
    category: 'Personal',
    source: 'Local Notes',
    updatedAt: 'Yesterday',
    createdAt: 'Jul 10, 2026',
    indexed: true,
    chunksCount: 6,
    content: `# Weekly Meal Prep & Grocery List
    
Plan for batch-cooking and shopping for healthy weekly meals.

### Grocery Shopping Checklist
- **Fresh Produce**: Spinach, sweet potatoes, broccoli, avocados, lemons, bananas.
- **Proteins**: Salmon fillets, organic chicken breasts, eggs, firm tofu, Greek yogurt.
- **Pantry & Grains**: Quinoa, brown rice, steel-cut oats, olive oil, almonds, chia seeds.

### Prep Schedule (Sunday Afternoon)
1. **Quinoa & Rice**: Cook large batches of grains to portion out as base bowls.
2. **Roasted Vegetables**: Slice sweet potatoes and broccoli, season with olive oil and herbs, and roast at 400°F.
3. **Protein Portions**: Bake seasoned chicken and salmon for easy assembly.`
  },
  {
    id: 'community-garden-ideas',
    title: 'Community Garden Project Ideas',
    type: 'Note',
    category: 'Ideas',
    source: 'Obsidian Sync',
    updatedAt: '3 days ago',
    createdAt: 'Jul 08, 2026',
    indexed: true,
    chunksCount: 8,
    content: `# Community Garden Project Ideas
    
Brainstorming details for setting up a neighborhood community garden hub.

### Main Objectives
- Provide a collaborative green space for neighbors to grow organic vegetables and herbs.
- Host weekend composting workshops and elementary school educational field trips.
- Share surplus harvest yields with local community food shelters.

### Crop Selection & Spacing Plan
- **Summer Harvest**: Tomatoes (require supports), bell peppers, zucchini, basil.
- **Root Crops**: Carrots, radishes, spring onions (grow well in shallow raised beds).
- **Herb Corner**: Rosemary, mint (must keep in isolated containers to prevent spreading), thyme.`
  },
  {
    id: 'monthly-budget-plan',
    title: 'Household Budgeting Rules',
    type: 'Note',
    category: 'Finance',
    source: 'Local Notes',
    updatedAt: '4 days ago',
    createdAt: 'Jul 05, 2026',
    indexed: true,
    chunksCount: 6,
    content: `# Household Budgeting Rules
    
Simple financial principles to optimize monthly saving rates and manage subscriptions.

### The 50/30/20 Budgeting Allocation
- **50% Needs**: Essential expenses including apartment rent, utilities, groceries, and insurance.
- **30% Wants**: Leisure, dining out, hobbies, and travel savings.
- **20% Savings**: Dedicated transfers to emergency funds, index funds, and retirement accounts.

### Active Subscription Review List
- Stream services (Netflix, Spotify Family Plan) - keep active.
- Gym membership - verify monthly usage; switch to pay-per-visit if usage drops below 4 times/month.
- Storage drive packages - clean up old backups to avoid tier upgrades.`
  },
  {
    id: 'atomic-habits-takeaways',
    title: 'Book Notes: Atomic Habits by James Clear',
    type: 'Document',
    category: 'Study',
    source: 'Google Drive Sync',
    updatedAt: '1 week ago',
    createdAt: 'Aug 01, 2026',
    indexed: true,
    chunksCount: 15,
    content: `# Book Notes: Atomic Habits
    
Core summaries, quotes, and habit building systems from James Clear's book.

### The Four Laws of Behavior Change
1. **Cue (Make it obvious)**: Design your environment so visual cues trigger positive habits (e.g., place a book on your pillow to read at night).
2. **Craving (Make it attractive)**: Bundle temptation by linking a habit you need to do with a habit you want to do.
3. **Response (Make it easy)**: Reduce friction. Use the 2-Minute Rule to start new habits (e.g., "Read one page" instead of "Read for 30 minutes").
4. **Reward (Make it satisfying)**: Use immediate rewards to reinforce actions. Track habits with a visual calendar.

### Key takeaway: Focus on Systems over Goals
- Goals are about the results you want to achieve. Systems are about the processes that lead to those results. You do not rise to the level of your goals; you fall to the level of your systems.`
  },
  {
    id: 'apartment-renovation-minutes',
    title: 'Apartment Renovation Scoping Minutes',
    type: 'Note',
    category: 'Work',
    source: 'Local Notes',
    updatedAt: '1 week ago',
    createdAt: 'Jul 28, 2026',
    indexed: false,
    chunksCount: 0,
    content: `# Apartment Renovation Scoping Minutes
    
Notes from our initial walkthrough with the interior designer.

### Core Milestones & Tasks
1. **Flooring**: Remove old carpet. Replace with matte oak engineered hardwood boards.
2. **Kitchen Layout**: Install open shelving on the north wall, keep the central cooking island clean, and match the matte black cabinet finishes.
3. **Lighting**: Set up dimmable warm LED spotlights in the living space. Add pendant lamps above the dining table.

### Budget Approvals & Material Lead Times
- Oak wood flooring delivery is scheduled to arrive in 3 weeks.
- Contractor team will begin demolition on Monday morning. Quiet hours are strictly 9 AM to 5 PM.`
  }
];

export let mockActivityLogs: ActivityLog[] = [
  {
    id: 'act-1',
    timestamp: '11:42 AM',
    action: 'ask',
    description: 'Asked Second Brain:',
    detail: '"Where did I save the Kyoto travel itinerary?"'
  },
  {
    id: 'act-2',
    timestamp: '10:21 AM',
    action: 'add',
    description: 'Indexed Note:',
    detail: '"Kyoto 10-Day Travel Itinerary" (12 chunks, Notion Sync)'
  },
  {
    id: 'act-3',
    timestamp: 'Yesterday',
    action: 'sync',
    description: 'Synchronized Source Integration:',
    detail: 'Notion Sync (Updated Japan Travel Notes)'
  },
  {
    id: 'act-4',
    timestamp: 'Yesterday',
    action: 'ask',
    description: 'Asked Second Brain:',
    detail: '"What are the core takeaways from Atomic Habits?"'
  },
  {
    id: 'act-5',
    timestamp: '3 days ago',
    action: 'add',
    description: 'Indexed Note:',
    detail: '"Household Budgeting Rules" (6 chunks, Local Notes)'
  },
  {
    id: 'act-6',
    timestamp: '4 days ago',
    action: 'sync',
    description: 'Synchronized Source Integration:',
    detail: 'Google Drive Sync'
  }
];

export const mockQuestions = [
  "Where did I save the Kyoto travel itinerary?",
  "Show my weekly meal prep grocery list",
  "Explain the budget planning rules",
  "What are the core takeaways from Atomic Habits?"
];

export const mockRAGResponses: Record<string, RAGResponse> = {
  'where did i save the kyoto travel itinerary?': {
    answer: `According to your document **Kyoto 10-Day Travel Itinerary** synchronized from **Notion**, your itinerary details the following transport, lodging, and sightseeing plans:

### Transport & Logistics:
1. **JR Pass**: Collect the physical JR Pass voucher at the Tokyo Station JR Office before boarding the Shinkansen.
2. **Local Transit**: You can use standard Suica or Pasmo cards on Kyoto city buses and subways.
3. **Accommodation**: Hotel check-in is scheduled for 3:00 PM at the Kyoto Grand Hotel.

### Top Sightseeing Targets:
- **Fushimi Inari Shrine**: Best to start early around 7:00 AM to beat the crowds.
- **Kiyomizu-dera Temple**: Take the walking paths through Sannenzaka and Ninenzaka right after.`,
    sources: [
      {
        id: 'kyoto-trip-itinerary',
        title: 'Kyoto 10-Day Travel Itinerary',
        content: 'Collect the physical JR Pass voucher at Tokyo Station JR Office before boarding... Suica or Pasmo cards work seamlessly on all Kyoto city buses...',
        relevance: 0.98,
        relevanceLabel: 'Direct match',
        updatedAt: '2 hours ago',
        chunkNumber: 1,
        sourceType: 'Notion Sync'
      }
    ]
  },
  'show my weekly meal prep grocery list': {
    answer: `Based on your note **Weekly Meal Prep & Grocery List**, here is your shopping list organized by category:

### 1. Fresh Produce
- Spinach, sweet potatoes, broccoli, avocados, lemons, bananas.

### 2. Proteins
- Salmon fillets, organic chicken breasts, eggs, firm tofu, Greek yogurt.

### 3. Pantry & Grains
- Quinoa, brown rice, steel-cut oats, olive oil, almonds, chia seeds.

### 4. Preparation Advice
- Quinoa, rice, and roasted vegetables should be cooked in batch on Sunday afternoon to simplify weekday assembly.`,
    sources: [
      {
        id: 'weekly-meal-prep',
        title: 'Weekly Meal Prep & Grocery List',
        content: 'Grocery Shopping Checklist: Spinach, sweet potatoes, broccoli, avocados... Quinoa, rice, oats, olive oil...',
        relevance: 0.97,
        relevanceLabel: 'Direct match',
        updatedAt: 'Yesterday',
        chunkNumber: 1,
        sourceType: 'Local Notes'
      }
    ]
  },
  'explain the budget planning rules': {
    answer: `According to your note **Household Budgeting Rules**, you utilize the **50/30/20 allocation rule**:

1. **50% for Needs**: Essential expenses like apartment rent, utilities, groceries, and insurance.
2. **30% for Wants**: Leisure activities, dining out, hobbies, and travel budgets.
3. **20% for Savings**: Dedicated transfers to emergency reserves, index funds, and retirement portfolios.

Additionally, you have flagged a **Gym Membership** review rule: if your usage drops below 4 times/month, you should cancel and switch to pay-per-visit to prevent financial leakage.`,
    sources: [
      {
        id: 'monthly-budget-plan',
        title: 'Household Budgeting Rules',
        content: '50% Needs: rent, utilities, groceries. 30% Wants: leisure, dining out. 20% Savings: emergency funds, index funds...',
        relevance: 0.96,
        relevanceLabel: 'Direct match',
        updatedAt: '4 days ago',
        chunkNumber: 1,
        sourceType: 'Local Notes'
      }
    ]
  },
  'what are the core takeaways from atomic habits?': {
    answer: `Based on your book summary of **Atomic Habits by James Clear**, the core findings highlight these frameworks:

### The Four Laws of Behavior Change:
1. **Cue**: Make it obvious. Set up visual triggers in your room (e.g., leaving a book on your pillow).
2. **Craving**: Make it attractive. Link the habit you need to do with one you want to do.
3. **Response**: Make it easy. Use the 2-Minute Rule (e.g. read only one page) to overcome friction.
4. **Reward**: Make it satisfying. Log your progress visually to create feedback loops.

### Systems vs. Goals:
- Focus on processes (systems) rather than results (goals). Clear notes highlight: *"You do not rise to the level of your goals; you fall to the level of your systems."*`,
    sources: [
      {
        id: 'atomic-habits-takeaways',
        title: 'Book Notes: Atomic Habits by James Clear',
        content: 'Cue (obvious), Craving (attractive), Response (easy), Reward (satisfying). Focus on systems over goals...',
        relevance: 0.99,
        relevanceLabel: 'Direct match',
        updatedAt: '1 week ago',
        chunkNumber: 1,
        sourceType: 'Google Drive Sync'
      }
    ]
  }
};

export const defaultRAGResponse = (query: string): RAGResponse => {
  const queryLower = query.toLowerCase();
  const matchedNotes = mockNotes.filter(
    n => n.title.toLowerCase().includes(queryLower) || n.content.toLowerCase().includes(queryLower)
  );

  if (matchedNotes.length > 0) {
    const mainNote = matchedNotes[0];
    return {
      answer: `I searched your second brain and found reference to **${mainNote.title}** which appears to contain information regarding this topic:

${mainNote.content.substring(0, 300)}...

This document is stored in **${mainNote.source}** and was updated **${mainNote.updatedAt}**.`,
      sources: matchedNotes.map((note, index) => ({
        id: note.id,
        title: note.title,
        content: note.content.substring(0, 150) + '...',
        relevance: 0.85 - index * 0.1,
        relevanceLabel: index === 0 ? 'Highly relevant' : 'Contextual',
        updatedAt: note.updatedAt,
        chunkNumber: 1,
        sourceType: note.source
      }))
    };
  }

  return {
    answer: `I could not find a direct semantic match for "${query}" in your Second Brain. Here is a general RAG output:

We checked all connected sources (Notion, Google Drive, and Local Notes) but no direct matches were detected. You can add a quick note on this topic in your knowledge browser or sync another account in Settings.`,
    sources: []
  };
};

export function addMockNote(note: Omit<Note, 'id' | 'updatedAt' | 'createdAt' | 'indexed' | 'chunksCount'>): Note {
  const newNote: Note = {
    ...note,
    id: note.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    updatedAt: 'Just now',
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    indexed: true,
    chunksCount: Math.floor(Math.random() * 8) + 2
  };
  mockNotes = [newNote, ...mockNotes];

  const newLog: ActivityLog = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    action: 'add',
    description: 'Added Note:',
    detail: `"${newNote.title}" (${newNote.chunksCount} chunks, ${newNote.source})`
  };
  mockActivityLogs = [newLog, ...mockActivityLogs];

  return newNote;
}

export function addMockActivityLog(action: 'ask' | 'add' | 'update' | 'sync', description: string, detail?: string) {
  const newLog: ActivityLog = {
    id: `act-${Date.now()}`,
    timestamp: 'Just now',
    action,
    description,
    detail
  };
  mockActivityLogs = [newLog, ...mockActivityLogs];
}
