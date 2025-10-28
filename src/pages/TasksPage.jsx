import React from 'react';
import { Plus, AlertTriangle, Calendar, CheckCircle, Edit, Trash2 } from 'lucide-react';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { appId } from '../config.js';
import { defaultCommunities } from '../data/localData.js';

const getStatusColor = (status) => {
    switch (status) {
        case 'Done': return 'bg-green-100 text-green-800 border-green-300';
        case 'Processing': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        case 'Todo': return 'bg-red-100 text-red-800 border-red-300';
        default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
};

const TasksPage = ({ db, community, tasks, openTaskModal, setSelectedCommunityId, allCommunities }) => {
    const [showDeleteModal, setShowDeleteModal] = React.useState(false);
    const [taskToDelete, setTaskToDelete] = React.useState(null);

    const confirmDelete = (task) => { setTaskToDelete(task); setShowDeleteModal(true); };

    const deleteTask = async (taskId) => {
        if (!db || !taskId) return;
        await deleteDoc(doc(db, `/artifacts/${appId}/public/data/tasks`, taskId));
        setShowDeleteModal(false);
        setTaskToDelete(null);
    };

    const handleStatusChange = async (task, newStatus) => {
        if (!db) return;
        await updateDoc(doc(db, `/artifacts/${appId}/public/data/tasks`, task.id), {
            status: newStatus,
            isCompleted: newStatus === 'Done',
            ...(newStatus === 'Done' && { completedAt: serverTimestamp() }),
            ...(newStatus !== 'Done' && { completedAt: null }),
        });
    };

    const incompleteTasks = tasks.filter(t => t.status !== 'Done');

    const communities = (allCommunities && allCommunities.length > 0) ? allCommunities : defaultCommunities;
    return (
        <div className="p-8 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <div className="flex flex-col gap-2">
                    <h2 className="text-3xl font-extrabold text-gray-900">Today's Things ({incompleteTasks.length})</h2>
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-gray-600">Community:</label>
                        <select
                            value={community?.id || 'tinkerhub'}
                            onChange={(e) => setSelectedCommunityId?.(e.target.value)}
                            className="p-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {communities.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <button
                    onClick={() => openTaskModal(null)}
                    className="flex items-center gap-2 py-2 px-4 bg-indigo-600 text-white font-semibold rounded-full shadow-lg hover:bg-indigo-700 transition-colors transform hover:scale-105"
                >
                    <Plus size={20} /> New Task
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {incompleteTasks.length > 0 ? (
                    incompleteTasks.map(task => (
                        <div key={task.id} className="bg-white p-4 rounded-xl shadow-lg border border-gray-100 transition-all hover:shadow-xl relative">
                            {task.deadline && task.status !== 'Done' && task.deadline.toDate && task.deadline.toDate() < new Date() && (
                                <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-bl-lg rounded-tr-xl flex items-center">
                                    <AlertTriangle size={12} className="mr-1" /> OVERDUE
                                </div>
                            )}
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-lg font-bold text-gray-800 pr-10">{task.name}</h3>
                                <div className="flex space-x-2">
                                    <button onClick={() => openTaskModal(task)} className="text-indigo-500 hover:text-indigo-700 p-1">
                                        <Edit size={18} />
                                    </button>
                                    <button onClick={() => confirmDelete(task)} className="text-red-500 hover:text-red-700 p-1">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <p className="text-sm text-gray-600 mb-3">
                                <span className="font-semibold">Assigned to:</span> {task.assignee}
                            </p>

                            <div className="flex justify-between items-center text-sm">
                                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(task.status)}`}>
                                    {task.status}
                                </span>
                                <span className="flex items-center text-gray-500">
                                    <Calendar size={14} className="mr-1" />
                                    {task.deadline?.toDate ? task.deadline.toDate().toLocaleDateString() : 'No Deadline'}
                                </span>
                            </div>

                            {task.status !== 'Done' && (
                                <button
                                    onClick={() => handleStatusChange(task, 'Done')}
                                    className="mt-3 w-full flex items-center justify-center gap-2 py-2 text-sm bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors shadow-md"
                                >
                                    <CheckCircle size={16} /> Mark as Done
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="col-span-full bg-indigo-50 p-6 rounded-xl text-center text-gray-600 border-2 border-dashed border-indigo-200">
                        <CheckCircle size={32} className="mx-auto text-indigo-400 mb-2" />
                        <p className="font-semibold text-lg">All caught up!</p>
                        <p>You have no pending tasks in {community.name}. Go ahead and add one!</p>
                    </div>
                )}
            </div>

            {showDeleteModal && taskToDelete && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 text-center">
                        <Trash2 size={48} className="text-red-500 mx-auto mb-4" />
                        <h3 className="text-xl font-bold mb-2">Confirm Deletion</h3>
                        <p className="mb-6 text-gray-600">Are you sure you want to delete the task: **{taskToDelete.name}**? This cannot be undone.</p>
                        <div className="flex justify-center space-x-4">
                            <button onClick={() => { setShowDeleteModal(false); setTaskToDelete(null); }} className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors">Cancel</button>
                            <button onClick={() => deleteTask(taskToDelete.id)} className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors">Delete Permanently</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TasksPage;


