
import React, { useState, useEffect } from 'react';
import type { Coordinates } from '../types';
import { getLocalSuggestions, AISuggestion } from '../services/geminiService';
import { Wand2Icon } from './icons';

interface AiSuggestionsProps {
  location: Coordinates;
}

export const AiSuggestions: React.FC<AiSuggestionsProps> = ({ location }) => {
  const [suggestions, setSuggestions] = useState<AISuggestion[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuggestions = async () => {
      setLoading(true);
      const result = await getLocalSuggestions(location);
      setSuggestions(result);
      setLoading(false);
    };

    fetchSuggestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return (
    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-800 dark:to-indigo-900 p-6 rounded-lg shadow-lg mb-6 text-white">
      <div className="flex items-center gap-3 mb-4">
        <Wand2Icon className="w-8 h-8" />
        <h2 className="text-2xl font-bold">AI-Powered Local Suggestions</h2>
      </div>

      {loading && (
        <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse flex space-x-4">
                    <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-white/20 rounded w-3/4"></div>
                        <div className="h-3 bg-white/20 rounded w-full"></div>
                    </div>
                </div>
            ))}
        </div>
      )}

      {!loading && suggestions && (
        <ul className="space-y-3">
          {suggestions.map((suggestion, index) => (
            <li key={index} className="bg-white/10 p-4 rounded-md">
              <h4 className="font-semibold">{suggestion.title}</h4>
              <p className="text-sm opacity-90">{suggestion.description}</p>
            </li>
          ))}
        </ul>
      )}

       {!loading && !suggestions && (
         <p>Could not load suggestions at this time. Please try again later.</p>
       )}
    </div>
  );
};
