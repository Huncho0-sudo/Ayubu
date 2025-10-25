import React, { useState } from 'react';
import { generateCommunityPosts, getAIReplyToPost } from '../services/geminiService';
import { GeneratedCommunityCircle, ThemePalette } from '../types';

interface CommunityCirclesProps {
  cyclePhase: string;
  themePalette: ThemePalette;
  onVisit: (extraData: { visitedCommunity: boolean }) => void;
}

const TOPICS = ["Managing Cramps", "Boosting Energy", "Luteal Phase Tips", "Navigating Mood Swings"];

export const CommunityCircles: React.FC<CommunityCirclesProps> = ({ cyclePhase, themePalette, onVisit }) => {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [circle, setCircle] = useState<GeneratedCommunityCircle | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [userPost, setUserPost] = useState('');
  const [userPosts, setUserPosts] = useState<{ content: string, reply?: string }[]>([]);
  const [isReplying, setIsReplying] = useState(false);

  const handleTopicSelect = async (topic: string) => {
    onVisit({ visitedCommunity: true });
    setSelectedTopic(topic);
    setIsLoading(true);
    setError(null);
    setCircle(null);
    setUserPosts([]);
    try {
      const result = await generateCommunityPosts(topic, cyclePhase);
      setCircle(result);
    } catch (err) {
      if ((err as Error).message === 'OFFLINE') {
        setError("Community Circles requires an internet connection.");
      } else {
        setError("Sorry, could not load the community circle. Please try again.");
      }
      console.error(err);
    }
    setIsLoading(false);
  };
  
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userPost.trim() || !selectedTopic) return;
    
    const newUserPost = { content: userPost };
    setUserPosts(prev => [...prev, newUserPost]);
    setUserPost('');
    setIsReplying(true);
    setError(null);

    try {
        const reply = await getAIReplyToPost(newUserPost.content, selectedTopic, cyclePhase);
        setUserPosts(prev => prev.map((post, index) => 
            index === prev.length - 1 ? { ...post, reply } : post
        ));
    } catch (err) {
        if ((err as Error).message === 'OFFLINE') {
            setError("You're offline. Please connect to post your message.");
            // remove the post that was optimistically added
            setUserPosts(prev => prev.slice(0, -1));
        } else {
            setError("Sorry, could not send your reply right now.");
        }
    }
    
    setIsReplying(false);
  };


  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="animate-pulse space-y-4 mt-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`${themePalette.subtleBg} p-3 rounded-lg space-y-2`}>
              <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/4`}></div>
              <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-full`}></div>
              <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-3/4`}></div>
            </div>
          ))}
        </div>
      );
    }

    if (error && !circle) {
      return <p className="text-center text-rose-400 mt-4">{error}</p>;
    }

    if (circle) {
      return (
        <div className="mt-4 space-y-4">
          <div className="max-h-80 overflow-y-auto pr-2 space-y-4">
            {circle.posts.map((post, index) => (
              <div key={index} className={`${themePalette.subtleBg} p-3 rounded-lg`}>
                <p className={`text-sm font-semibold ${themePalette.textHeading}`}>{post.author}</p>
                <p className={`${themePalette.text} mt-1 whitespace-pre-wrap`}>{post.content}</p>
              </div>
            ))}
            {userPosts.map((post, index) => (
              <React.Fragment key={`user-${index}`}>
                <div className={`p-3 border rounded-lg ml-auto max-w-[85%] ${themePalette.isDark ? `bg-${themePalette.accent}-900/20 border-${themePalette.accent}-800/50` : `bg-${themePalette.accent}-100/70 border-${themePalette.accent}-200`}`}>
                  <p className={`text-sm font-semibold ${themePalette.textHeading}`}>You (Anonymous)</p>
                  <p className={`${themePalette.text} mt-1 whitespace-pre-wrap`}>{post.content}</p>
                </div>
                {post.reply && (
                  <div className={`${themePalette.subtleBg} p-3 rounded-lg max-w-[85%]`}>
                      <p className={`${themePalette.text} mt-1 whitespace-pre-wrap italic`}>{post.reply}</p>
                  </div>
                )}
              </React.Fragment>
            ))}
            {isReplying && (
               <div className={`${themePalette.subtleBg} p-3 rounded-lg max-w-[85%] animate-pulse`}>
                  <div className={`h-4 ${themePalette.isDark ? 'bg-stone-700' : 'bg-stone-300'} rounded w-1/4`}></div>
              </div>
            )}
          </div>
          {error && <p className="text-center text-rose-400 text-sm">{error}</p>}
          <form onSubmit={handlePostSubmit} className={`${themePalette.panelBg} pt-2`}>
            <div className="flex gap-2">
              <input
                type="text"
                value={userPost}
                onChange={(e) => setUserPost(e.target.value)}
                placeholder="Share your thoughts..."
                className={`flex-1 p-2 ${themePalette.inputBg} border ${themePalette.inputBorder} rounded-md ${themePalette.text} focus:ring-2 ${themePalette.focusRing}`}
              />
              <button type="submit" disabled={isReplying} className={`px-4 py-2 font-semibold rounded-md transition-colors ${themePalette.buttonText} disabled:opacity-50 ${themePalette.accentBg} ${themePalette.accentBgHover}`}>
                Post
              </button>
            </div>
          </form>
        </div>
      );
    }
    
    return null;
  };

  return (
    <div>
      <p className={`text-sm ${themePalette.textSecondary} mb-4`}>Select a topic to join a simulated, AI-moderated discussion for anonymous support and tips.</p>
      <div className="grid grid-cols-2 gap-2">
        {TOPICS.map(topic => (
          <button
            key={topic}
            onClick={() => handleTopicSelect(topic)}
            className={`p-3 text-sm rounded-lg transition-colors ${selectedTopic === topic ? `${themePalette.accentBg} ${themePalette.buttonText} font-semibold` : `${themePalette.subtleBg} ${themePalette.text} hover:bg-opacity-80`}`}
          >
            {topic}
          </button>
        ))}
      </div>
      {renderContent()}
    </div>
  );
};