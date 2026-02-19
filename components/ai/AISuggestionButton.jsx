import React, { useState } from 'react';
import { FaLightbulb, FaSpinner } from 'react-icons/fa';
import { parseSuggestions } from '../../utils/openrouter';

const AISuggestionButton = ({ section, content, onSuggestionSelect }) => {
  const [suggestions, setSuggestions] = useState('');
  const [parsedOptions, setParsedOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleGetSuggestions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          section,
          content
        }),
      });
      const data = await response.json();
      setSuggestions(data.suggestions);
      
      // Parse the suggestions into clickable options
      const options = parseSuggestions(data.suggestions);
      setParsedOptions(options);
    } catch (error) {
      console.error('Suggestions error:', error);
    }
    setLoading(false);
  };

  const handleOptionClick = (optionText) => {
    if (onSuggestionSelect) {
      onSuggestionSelect(optionText);
    }
    setSuggestions('');
    setParsedOptions([]);
  };

  return (
    <div className="flex-col-gap-2 mb-4">
      <div className="flex justify-end">
        <button
          onClick={handleGetSuggestions}
          className="bg-zinc-800 text-white p-2 rounded hover:bg-zinc-700 transition-colors"
          disabled={loading}
        >
          {loading ? <FaSpinner className="animate-spin" /> : <FaLightbulb />}
        </button>
      </div>
      
      {suggestions && (
        <div className="bg-zinc-100 p-4 rounded mt-2 -ml-20 shadow-md">
          <h3 className="text-zinc-800 font-semibold mb-2 text-left">AI Suggestions:</h3>
          
          {parsedOptions.length > 1 ? (
            <div className="space-y-2">
              {parsedOptions.map((option, index) => (
                <div
                  key={option.id}
                  onClick={() => handleOptionClick(option.text)}
                  className="bg-white p-3 rounded border border-zinc-300 cursor-pointer hover:bg-zinc-50 hover:border-zinc-400 transition-colors"
                >
                  <div className="text-sm font-medium text-zinc-600 mb-1">Option {index + 1}</div>
                  <div className="text-zinc-700 text-sm">{option.text}</div>
                  <div className="text-xs text-zinc-500 mt-2">Click to use this suggestion</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-zinc-700 whitespace-pre-line">{suggestions}</div>
          )}
          
          <button
            onClick={() => {
              setSuggestions('');
              setParsedOptions([]);
            }}
            className="mt-3 bg-zinc-800 text-white px-3 py-1 rounded hover:bg-zinc-700"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
};

export default AISuggestionButton; 