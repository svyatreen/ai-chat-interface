import { useEffect, useRef } from 'react';
import { ChatList } from './components/ChatList';
import { useChatStore } from './store/chatStore';
import { useStreamGenerator } from './hooks/useStreamGenerator';

export const App = () => {
  const isGenerating = useChatStore((s) => s.isGenerating);
  const initMockHistory = useChatStore((s) => s.initMockHistory);
  const { start, stop } = useStreamGenerator();
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      initMockHistory();
    }
  }, [initMockHistory]);

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      <header className="p-4 border-b border-gray-700 flex justify-between items-center">
        <h1 className="text-xl font-bold">AI Chat Interface</h1>
        <div className="text-sm text-gray-400">
          {useChatStore((s) => s.messages.length)} сообщений
        </div>
      </header>

      <ChatList />

      <footer className="p-4 border-t border-gray-700 flex gap-3">
        <input
          type="text"
          placeholder="Введите сообщение..."
          className="flex-1 bg-gray-800 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
        />
        {isGenerating ? (
          <button
            onClick={stop}
            className="bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg font-medium"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={start}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-medium"
          >
            Generate
          </button>
        )}
      </footer>
    </div>
  );
};
