import React, { useMemo, useState, useEffect } from 'react';
import { MessageSquare, Loader, Send } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { appId } from '../config.js';

const formatTimestamp = (timestamp) => {
    if (!timestamp || !timestamp.toDate) return '';
    const d = timestamp.toDate();
    return d.toLocaleString();
};

const ChatPage = ({ db, userId, communities, tasks, chatHistory, callGemini }) => {
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    const communityDataString = useMemo(() => {
        return communities.map(c => `${c.name} (ID: ${c.id}): Members: [${(c.members || []).map(m => m.name).join(', ')}]`).join('; ');
    }, [communities]);

    const taskDataString = useMemo(() => {
        const recentTasks = tasks.filter(t => t.status !== 'Done' || t.completedAt?.toDate() > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
        return recentTasks.map(t => `[${t.status}] Task: ${t.name}, Community: ${communities.find(c => c.id === t.communityId)?.name || 'N/A'}, Assigned: ${t.assignee}`).join('\n');
    }, [tasks, communities]);

    const systemPrompt = `You are LeDo AI Strategist...\n- Communities: ${communityDataString}\n- Recent Tasks: ${taskDataString}`;

    const saveMessage = async (role, text, sources = []) => {
        if (!db || !userId) return;
        await addDoc(collection(db, `/artifacts/${appId}/users/${userId}/chat_history`), {
            role,
            text,
            timestamp: serverTimestamp(),
            sources: sources.map(s => ({ uri: s.uri, title: s.title }))
        });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        const userQuery = input.trim();
        if (!userQuery) return;
        setInput('');
        setIsTyping(true);
        await saveMessage('user', userQuery);
        try {
            const recentHistory = chatHistory.slice(-10);
            const { text, sources } = await callGemini(systemPrompt, userQuery, userQuery.toLowerCase().includes('latest news'), recentHistory);
            await saveMessage('model', text, sources);
        } finally {
            setIsTyping(false);
        }
    };

    useEffect(() => {
        const c = document.getElementById('chat-container');
        if (c) c.scrollTop = c.scrollHeight;
    }, [chatHistory, isTyping]);

    return (
        <div className="flex flex-col h-full p-8 bg-gray-50">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center gap-2 border-b pb-4">
                <MessageSquare size={28} /> AI Strategist Chat
            </h2>

            <div id="chat-container" className="flex-grow overflow-y-auto mb-6 p-4 bg-white rounded-xl shadow-inner border border-gray-200">
                <div className="text-center text-gray-500 mb-6 border-b pb-4">
                    <p className="font-semibold text-indigo-600">LeDo AI Strategist</p>
                    <p className="text-sm">I'm here to help you strategize events, name projects, and analyze your community activity!</p>
                </div>

                {chatHistory.map(msg => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                        <div className={`max-w-3/4 p-3 rounded-xl shadow-md ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                            <p className="whitespace-pre-wrap">{msg.text}</p>
                            {msg.timestamp && (
                                <span className="block text-xs mt-1 opacity-75">{formatTimestamp(msg.timestamp)}</span>
                            )}
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="flex justify-start mb-4">
                        <div className="p-3 rounded-xl shadow-md bg-gray-100 text-gray-800 rounded-tl-none flex items-center space-x-2">
                            <Loader size={16} className="animate-spin text-indigo-500" />
                            <span>Strategist is typing...</span>
                        </div>
                    </div>
                )}
            </div>

            <form onSubmit={handleSend} className="flex gap-4">
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask for event ideas, analysis, or project names..." disabled={isTyping} className="flex-grow p-3 border border-gray-300 rounded-full focus:ring-indigo-500 focus:border-indigo-500 shadow-lg" />
                <button type="submit" disabled={isTyping || !input.trim()} className="p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    <Send size={24} />
                </button>
            </form>
        </div>
    );
};

export default ChatPage;


