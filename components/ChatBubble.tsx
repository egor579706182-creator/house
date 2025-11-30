import React from 'react';
import { Message } from '../types';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`
          max-w-[85%] md:max-w-[70%] rounded-2xl px-5 py-4 shadow-lg
          ${isUser 
            ? 'bg-blue-600 text-white rounded-br-none' 
            : isError
              ? 'bg-red-900/50 border border-red-700 text-red-200 rounded-bl-none'
              : 'bg-gray-800 text-gray-100 border border-gray-700 rounded-bl-none'
          }
        `}
      >
        <div className="text-xs font-bold mb-1 opacity-70 uppercase tracking-wider">
          {isUser ? 'Пациент' : 'Доктор Хаус'}
        </div>
        
        <div className="whitespace-pre-wrap leading-relaxed">
          {message.text}
        </div>

        {/* Sources Section */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-600">
            <p className="text-xs text-gray-400 font-semibold mb-2">МЕДИЦИНСКИЕ ИСТОЧНИКИ:</p>
            <ul className="space-y-1">
              {message.sources.map((source, idx) => (
                <li key={idx} className="flex items-start">
                  <span className="text-blue-400 mr-2">›</span>
                  <a 
                    href={source.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-blue-400 hover:text-blue-300 hover:underline truncate block max-w-xs"
                  >
                    {source.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};