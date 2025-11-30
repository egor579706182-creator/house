import React, { useState, useRef, useEffect } from 'react';
import { Message } from './types';
import { ApiKeyInput } from './components/ApiKeyInput';
import { ChatBubble } from './components/ChatBubble';
import { sendMessageToGemini } from './services/geminiService';

export default function App() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Я доктор Хаус. У вас есть иммунная система. Вероятно, она сбоит из-за какой-то глупости, которую вы совершили. Рассказывайте симптомы, чтобы я мог объяснить, почему вы неправы.",
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!inputText.trim() || !apiKey || isLoading) return;

    const userText = inputText.trim();
    setInputText('');

    // Add user message
    const newUserMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsLoading(true);

    try {
      const response = await sendMessageToGemini(apiKey, messages, userText);
      
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Лабораторные анализы ошибочны. (Ошибка API: Проверьте ваш ключ или соединение).",
        isError: true
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!apiKey) {
    return <ApiKeyInput onSetKey={setApiKey} />;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      {/* Header */}
      <header className="flex-none bg-gray-800 border-b border-gray-700 p-4 shadow-md z-10 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-700 rounded-full flex items-center justify-center font-bold text-white text-xl shadow-lg border-2 border-blue-500">
            H
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-100">Отделение диагностической медицины</h1>
            <p className="text-xs text-gray-400">Д-р Грегори Хаус • Иммунология</p>
          </div>
        </div>
        <button 
          onClick={() => setApiKey(null)}
          className="text-xs text-gray-500 hover:text-white transition-colors"
        >
          Выйти
        </button>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 relative">
        <div className="max-w-4xl mx-auto pb-20">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          
          {isLoading && (
            <div className="flex justify-start w-full mb-4 animate-pulse">
              <div className="bg-gray-800 rounded-2xl rounded-bl-none px-6 py-4 border border-gray-700">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
                </div>
                <span className="text-xs text-gray-400 mt-2 block">Думаю... (Скорее всего Саркоидоз)</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none bg-gray-800 border-t border-gray-700 p-4 z-20">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="relative flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Опишите свои симптомы..."
              className="flex-1 bg-gray-900 text-white border border-gray-600 rounded-full px-6 py-4 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all placeholder-gray-500 shadow-inner"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-full shadow-lg transition-transform transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
              </svg>
            </button>
          </form>
          <div className="text-center mt-2">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest">
              AI Generated • Советы симулированы • Не принимайте Викодин без рецепта
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}