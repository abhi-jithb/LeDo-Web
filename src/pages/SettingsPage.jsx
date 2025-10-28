import React, { useState } from 'react';
import { Settings, Plus, Users, Trash2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp, updateDoc, doc, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { appId } from '../config.js';

const SettingsPage = ({ db, userId, communities }) => {
    const [newCommunityName, setNewCommunityName] = useState('');
    const [communityToEdit, setCommunityToEdit] = useState(null);
    const [newMemberName, setNewMemberName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const addCommunity = async (e) => {
        e.preventDefault();
        if (!db || !newCommunityName.trim()) return;
        setIsLoading(true);
        try {
            await addDoc(collection(db, `/artifacts/${appId}/public/data/communities`), {
                name: newCommunityName.trim(),
                ownerId: userId,
                members: [{ name: 'Self', role: 'Lead' }, { name: newCommunityName.trim() + ' Member 1', role: 'Member' }],
                createdAt: serverTimestamp(),
            });
            setNewCommunityName('');
        } finally { setIsLoading(false); }
    };

    const updateCommunityMembers = async () => {
        if (!db || !communityToEdit) return;
        setIsLoading(true);
        try {
            await updateDoc(doc(db, `/artifacts/${appId}/public/data/communities`, communityToEdit.id), {
                members: communityToEdit.members,
                updatedAt: serverTimestamp(),
            });
            setCommunityToEdit(null);
        } finally { setIsLoading(false); }
    };

    const deleteCommunity = async (communityId) => {
        if (!db || !communityId || !window.confirm('Delete community and all its tasks?')) return;
        const tasksQuery = query(collection(db, `/artifacts/${appId}/public/data/tasks`), where('communityId', '==', communityId));
        const taskDocs = await getDocs(tasksQuery);
        await Promise.all(taskDocs.docs.map(d => deleteDoc(d.ref)));
        await deleteDoc(doc(db, `/artifacts/${appId}/public/data/communities`, communityId));
    };

    const handleAddMember = (e) => {
        e.preventDefault();
        if (!newMemberName.trim()) return;
        setCommunityToEdit(prev => ({ ...prev, members: [...prev.members, { name: newMemberName.trim(), role: 'Member', id: crypto.randomUUID() }] }));
        setNewMemberName('');
    };

    const handleRemoveMember = (id) => {
        setCommunityToEdit(prev => ({ ...prev, members: prev.members.filter(m => m.id !== id) }));
    };

    return (
        <div className="p-8 h-full overflow-y-auto">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-8 flex items-center gap-2">
                <Settings size={28} /> Application Settings & Management
            </h2>

            <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-indigo-100">
                <h3 className="text-xl font-bold text-indigo-700 mb-4">Create New Community</h3>
                <form onSubmit={addCommunity} className="flex gap-4 items-center">
                    <input type="text" value={newCommunityName} onChange={(e) => setNewCommunityName(e.target.value)} placeholder="E.g., Design Society, Marketing Team" required className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500" />
                    <button type="submit" disabled={isLoading || !newCommunityName.trim()} className="flex items-center gap-2 py-3 px-6 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors disabled:opacity-50">
                        <Plus size={20} /> Add Community
                    </button>
                </form>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-200">
                <h3 className="text-xl font-bold text-indigo-700 mb-4">Manage Communities</h3>
                <div className="space-y-4">
                    {communities.length === 0 ? (
                        <p className="text-gray-500">No communities available. Create one above!</p>
                    ) : (
                        communities.map(community => (
                            <div key={community.id} className="flex justify-between items-center p-3 border-b last:border-b-0">
                                <span className="font-semibold text-gray-800">{community.name}</span>
                                <div className="flex space-x-3">
                                    <button onClick={() => setCommunityToEdit(community)} className="flex items-center text-sm text-indigo-600 hover:text-indigo-800 transition-colors">
                                        <Users size={16} className="mr-1" /> Manage Members
                                    </button>
                                    <button onClick={() => deleteCommunity(community.id)} className="flex items-center text-sm text-red-600 hover:text-red-800 transition-colors">
                                        <Trash2 size={16} className="mr-1" /> Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {communityToEdit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6">
                        <div className="flex justify-between items-center mb-6 border-b pb-3">
                            <h3 className="text-2xl font-bold text-gray-800">Manage Members for {communityToEdit.name}</h3>
                            <button onClick={() => setCommunityToEdit(null)} className="text-gray-500 hover:text-gray-800">✕</button>
                        </div>

                        <form onSubmit={handleAddMember} className="flex gap-3 mb-4">
                            <input type="text" value={newMemberName} onChange={(e) => setNewMemberName(e.target.value)} placeholder="New Member Name" className="flex-grow p-2 border border-gray-300 rounded-lg" />
                            <button type="submit" className="py-2 px-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600">Add</button>
                        </form>

                        <div className="max-h-60 overflow-y-auto border p-3 rounded-lg bg-gray-50">
                            <p className="font-semibold mb-2">Current Members:</p>
                            {communityToEdit.members.map(member => (
                                <div key={member.id || member.name} className="flex justify-between items-center py-2 border-b last:border-b-0">
                                    <span className="text-gray-700">{member.name}</span>
                                    <button onClick={() => handleRemoveMember(member.id || member.name)} disabled={member.name === 'Self'} className="text-red-500 hover:text-red-700 disabled:opacity-30">Remove</button>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end pt-4">
                            <button onClick={updateCommunityMembers} disabled={isLoading} className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50">
                                {isLoading ? 'Saving...' : 'Save Member List'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SettingsPage;


