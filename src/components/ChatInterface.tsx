'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

type Message = {
    role: 'user' | 'assistant';
    content: string;
    sources?: { text: string; score: number; index: number }[];
};

export default function ChatInterface() {
    const [messages, setMessages] = useLocalStorage<Message[]>('chat-messages', []);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const clearChat = () => {
        if (window.confirm('Are you sure you want to clear the chat history?')) {
            setMessages([]);
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: input }),
            });

            const data = await response.json();

            const assistantMessage: Message = {
                role: 'assistant',
                content: data.response,
                sources: data.sources,
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            const errorMessage: Message = {
                role: 'assistant',
                content: 'Sorry, something went wrong. Please try again.',
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-2 sm:p-4">
            <div className="max-w-4xl mx-auto mt-1 sm:mt-7 md:mt-10 lg:mt-14 h-[calc(100vh-1rem)] sm:h-auto">
                <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col h-full sm:h-auto">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 sm:p-6 shrink-0">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-xl sm:text-3xl font-bold text-white mb-1 sm:mb-2 leading-tight">
                                    Merge Policies
                                </h1>
                                <p className="text-blue-100 text-xs sm:text-base opacity-90">
                                    Ask about policies
                                </p>
                            </div>
                            {messages.length > 0 && (
                                <button
                                    onClick={clearChat}
                                    className="bg-red-500/20 hover:bg-red-500/40 text-white text-[10px] sm:text-xs px-2 py-1 sm:px-3 sm:py-1.5 rounded-md border border-red-500/30 transition-all font-medium whitespace-nowrap"
                                >
                                    Clear Chat
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Chat Messages */}
                    <div className="flex-1 min-h-0 h-[50vh] sm:h-[500px] overflow-y-auto p-4 sm:p-6 space-y-4 bg-gray-50/30">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 px-4">
                                <div className="text-5xl sm:text-6xl mb-4 animate-bounce-slow">💼</div>
                                <p className="text-lg sm:text-xl font-bold text-gray-800">Welcome!</p>
                                <p className="mt-2 text-sm sm:text-base text-gray-600">Ask about company policies</p>
                                <div className="mt-8 space-y-2 text-sm text-left w-full max-w-sm">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Try asking:</p>
                                    <div className="group bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-blue-300 hover:shadow-md cursor-pointer transition-all active:scale-95" onClick={() => setInput("What is the leave policy?")}>
                                        <p className="text-gray-700 font-medium">"What is the leave policy?"</p>
                                    </div>
                                    <div className="group bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-blue-300 hover:shadow-md cursor-pointer transition-all active:scale-95" onClick={() => setInput("How do I request time off?")}>
                                        <p className="text-gray-700 font-medium">"How do I request time off?"</p>
                                    </div>
                                    <div className="group bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-blue-300 hover:shadow-md cursor-pointer transition-all active:scale-95" onClick={() => setInput("What are the work hours?")}>
                                        <p className="text-gray-700 font-medium">"What are the work hours?"</p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'
                                        }`}
                                >
                                    <div
                                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3 sm:p-4 shadow-sm ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-br-none'
                                            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                            }`}
                                    >
                                        <p className="whitespace-pre-wrap">{msg.content}</p>
                                        {msg.sources && msg.sources.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-gray-300">
                                                <p className="text-xs font-semibold mb-2">
                                                    📚 Sources (Relevance Score):
                                                </p>
                                                {msg.sources.map((source) => (
                                                    <p
                                                        key={source.index}
                                                        className="text-xs text-gray-600 mb-1"
                                                    >
                                                        [{source.index}] {source.text} (
                                                        {(source.score * 100).toFixed(1)}%)
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-gray-100 rounded-lg p-4">
                                    <div className="flex space-x-2">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Input Area */}
                    <div className="p-3 sm:p-6 border-t bg-white shrink-0">
                        <div className="flex items-center space-x-2 sm:space-x-4">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about policies..."
                                disabled={isLoading}
                                className="flex-1 px-3 py-2.5 sm:px-4 sm:py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 text-sm sm:text-base transition-all shadow-inner"
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="shrink-0 p-2.5 sm:px-6 sm:py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-bold transition-all active:scale-95 shadow-lg shadow-blue-200"
                            >
                                <span className="hidden sm:inline">Send</span>
                                <svg className="w-5 h-5 sm:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m0 0l-6-6m6 6l-6 6" />
                                </svg>
                            </button>

                        </div>
                        <p className="mt-2 text-[10px] sm:text-xs text-gray-400 text-center font-medium">
                            💡 Moiz Azad
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
