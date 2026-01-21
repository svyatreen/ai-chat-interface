import { useRef, useCallback, useEffect } from 'react';
import { useChatStore } from '../store/chatStore';

const WORDS = [
  'React', 'TypeScript', 'производительность', 'виртуализация', 'оптимизация',
  'компонент', 'состояние', 'рендеринг', 'DOM', 'память', 'поток', 'данные',
  '**bold**', 'функция', 'массив', 'объект', 'интерфейс', 'тип', 'модуль',
];

const CODE_BLOCK = `
\`\`\`typescript
function processData(items: string[]) {
  return items.map(item => item.toUpperCase());
}
\`\`\`
`;

export function useStreamGenerator() {
  const intervalRef = useRef<number | null>(null);
  const bufferRef = useRef('');
  const rafRef = useRef<number | null>(null);
  const wordCountRef = useRef(0);
  const stopRef = useRef<() => void>(() => {});

  const { addMessage, appendToLastMessage, setGenerating } = useChatStore();

  const flushBuffer = useCallback(() => {
    if (bufferRef.current) {
      appendToLastMessage(bufferRef.current);
      bufferRef.current = '';
    }
    rafRef.current = null;
  }, [appendToLastMessage]);

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      flushBuffer();
    }
    setGenerating(false);
  }, [setGenerating, flushBuffer]);

  useEffect(() => {
    stopRef.current = stop;
  }, [stop]);

  const start = useCallback(() => {
    const targetWords = 10000;
    wordCountRef.current = 0;

    addMessage({
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: '',
    });
    setGenerating(true);

    intervalRef.current = window.setInterval(() => {
      if (wordCountRef.current >= targetWords) {
        stopRef.current();
        return;
      }

      let chunk = '';
      const wordsPerChunk = 5 + Math.floor(Math.random() * 5);
      
      for (let i = 0; i < wordsPerChunk; i++) {
        if (wordCountRef.current % 200 === 0 && wordCountRef.current > 0) {
          chunk += CODE_BLOCK + '\n';
        }
        chunk += WORDS[Math.floor(Math.random() * WORDS.length)] + ' ';
        wordCountRef.current++;
      }

      if (wordCountRef.current % 50 === 0) chunk += '\n\n';

      bufferRef.current += chunk;
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(flushBuffer);
      }
    }, 15);
  }, [addMessage, setGenerating, flushBuffer]);

  return { start, stop };
}
