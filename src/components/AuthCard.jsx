import React, { useState } from 'react';
import { Loader, Users } from 'lucide-react';

const TabButton = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${active ? 'bg-indigo-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50 border'
            }`}
    >
        {children}
    </button>
);

const Input = (props) => (
    <input
        {...props}
        className={`w-full p-3 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 ${props.className || ''}`}
    />
);

const AuthCard = ({
    onAnon,
    onGoogle,
    onSignUp,
    onSignIn,
    busy,
}) => {
    const [tab, setTab] = useState('signin');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const isSignUp = tab === 'signup';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isSignUp) {
            await onSignUp(name.trim(), email.trim(), password);
        } else {
            await onSignIn(email.trim(), password);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-900 p-6">
            <div className="w-full max-w-md bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 shadow">
                        <Users size={28} />
                    </div>
                    <h1 className="mt-4 text-3xl font-extrabold text-gray-900 tracking-tight">Welcome to LeDo</h1>
                    <p className="mt-1 text-gray-500">Sign in to continue</p>
                </div>

                <div className="flex gap-2 mb-5">
                    <TabButton active={tab === 'signin'} onClick={() => setTab('signin')}>Sign In</TabButton>
                    <TabButton active={tab === 'signup'} onClick={() => setTab('signup')}>Sign Up</TabButton>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    {isSignUp && (
                        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required />
                    )}
                    <Input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    <button
                        type="submit"
                        disabled={busy}
                        className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {busy && <Loader size={18} className="animate-spin" />} {isSignUp ? 'Create Account' : 'Sign In'}
                    </button>
                </form>

                <div className="relative flex items-center py-3">
                    <div className="flex-grow border-t border-gray-200" />
                    <span className="mx-3 text-xs uppercase tracking-wider text-gray-400">or</span>
                    <div className="flex-grow border-t border-gray-200" />
                </div>

                <div className="space-y-3">
                    <button onClick={onGoogle} disabled={busy} className="w-full py-3 px-4 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed">Continue with Google</button>
                    <button onClick={onAnon} disabled={busy} className="w-full py-3 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold shadow disabled:opacity-50 disabled:cursor-not-allowed">Continue Anonymously</button>
                </div>

                <p className="mt-6 text-center text-xs text-gray-400">By continuing you agree to our guidelines.</p>
            </div>
        </div>
    );
};

export default AuthCard;


