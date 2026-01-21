import { useRef, useEffect, useCallback, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useChatStore } from '../store/chatStore';
import { MessageContent } from './MessageContent';

export function ChatList() {
	const messages = useChatStore((s) => s.messages);
	const isGenerating = useChatStore((s) => s.isGenerating);
	const parentRef = useRef<HTMLDivElement>(null);
	const [autoScroll, setAutoScroll] = useState(true);

	const virtualizer = useVirtualizer({
		count: messages.length,
		getScrollElement: () => parentRef.current,
		estimateSize: () => 150,
		overscan: 5,
	});

	useEffect(() => {
		if (autoScroll && messages.length > 0) {
			virtualizer.scrollToIndex(messages.length - 1, { align: 'end' });
		}
	}, [messages, autoScroll, virtualizer]);

	const handleScroll = useCallback(() => {
		const el = parentRef.current;
		if (!el) return;
		const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
		setAutoScroll(isAtBottom);
	}, []);

	return (
		<div ref={parentRef} onScroll={handleScroll} className="flex-1 overflow-auto p-4">
			<div
				style={{
					height: virtualizer.getTotalSize(),
					position: 'relative',
				}}
			>
				{virtualizer.getVirtualItems().map((virtualRow) => {
					const msg = messages[virtualRow.index];
					return (
						<div
							key={msg.id}
							data-index={virtualRow.index}
							ref={virtualizer.measureElement}
							style={{
								position: 'absolute',
								top: 0,
								left: 0,
								width: '100%',
								transform: `translateY(${virtualRow.start}px)`,
							}}
						>
							<div
								className={`p-3 rounded-lg mb-2 ${
									msg.role === 'user'
										? 'bg-blue-600 text-white ml-auto max-w-[80%]'
										: 'bg-gray-700 text-gray-100 max-w-[90%]'
								}`}
							>
								<div className="text-xs text-gray-400 mb-1">
									{msg.role === 'user' ? 'Вы' : 'AI'}
								</div>
								<MessageContent content={msg.content} />
							</div>
						</div>
					);
				})}
			</div>
			{isGenerating && !autoScroll && (
				<button
					onClick={() => setAutoScroll(true)}
					className="fixed bottom-24 right-8 bg-blue-500 text-white px-3 py-2 rounded-full shadow-lg"
				>
					К новым сообщениям
				</button>
			)}
		</div>
	);
}
