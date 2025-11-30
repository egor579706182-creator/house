import React, { useState } from 'react';

interface ApiKeyInputProps {
  onSetKey: (key: string) => void;
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ onSetKey }) => {
  const [inputVal, setInputVal] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim().length > 0) {
      onSetKey(inputVal.trim());
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-95 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-8 max-w-md w-full shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-3xl font-bold text-white">
            H
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 text-center">Вход в Диагностику</h2>
        <p className="text-gray-400 text-center mb-6 text-sm">
          Введите ваш Gemini API Key, чтобы проконсультироваться с Доктором Хаусом. 
          <br/>
          <span className="text-xs italic text-gray-500">Я не работаю бесплатно, и Google тоже.</span>
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Вставьте API Key сюда..."
            className="w-full bg-gray-900 border border-gray-700 text-white px-4 py-3 rounded focus:outline-none focus:border-blue-500 transition-colors"
            autoFocus
          />
          <button
            type="submit"
            disabled={!inputVal}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Начать консультацию
          </button>
        </form>
        <div className="mt-6 text-center">
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noreferrer"
            className="text-blue-400 hover:text-blue-300 text-xs underline"
          >
            Получить API Key бесплатно можно здесь
          </a>
        </div>
      </div>
    </div>
  );
};