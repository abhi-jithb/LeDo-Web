import React from 'react';
import { BarChart2, Clock, CheckCircle } from 'lucide-react';

const formatTimestamp = (t) => {
    if (!t?.toDate) return 'N/A';
    return t.toDate().toLocaleDateString();
};

const HistoryPage = ({ tasks, communities }) => {
    const completedTasks = tasks.filter(t => t.isCompleted).sort((a, b) => (b.completedAt?.toMillis?.() || 0) - (a.completedAt?.toMillis?.() || 0));
    const grouped = completedTasks.reduce((acc, task) => {
        const key = formatTimestamp(task.completedAt);
        acc[key] = acc[key] || []; acc[key].push(task); return acc;
    }, {});

    return (
        <div className="p-8 h-full overflow-y-auto">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                <BarChart2 size={28} /> Task Completion History
            </h2>

            {Object.keys(grouped).length === 0 ? (
                <div className="bg-gray-50 p-6 rounded-xl text-center text-gray-600 border-2 border-dashed border-gray-200 mt-8">
                    <Clock size={32} className="mx-auto text-gray-400 mb-2" />
                    <p className="font-semibold text-lg">No Completed Tasks Yet</p>
                    <p>Get started by marking some tasks as "Done"!</p>
                </div>
            ) : (
                Object.entries(grouped).map(([date, list]) => (
                    <div key={date} className="mb-8">
                        <h3 className="text-xl font-bold text-indigo-700 mb-4 border-b pb-2">{date}</h3>
                        <div className="space-y-3">
                            {list.map(task => (
                                <div key={task.id} className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center border-l-4 border-green-500">
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-gray-800 truncate">{task.name}</p>
                                        <p className="text-sm text-gray-500">Completed by {task.assignee} in {communities.find(c => c.id === task.communityId)?.name || 'Unknown Community'}</p>
                                    </div>
                                    <div className="text-sm text-green-600 font-bold flex items-center ml-4">
                                        <CheckCircle size={16} className="mr-1" /> DONE
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default HistoryPage;


