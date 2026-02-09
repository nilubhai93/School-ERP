import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { API_URL } from '../productionLink/productionLink';

const LoginPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const role = searchParams.get('role') || 'student';

    const [formData, setFormData] = useState({
        loginId: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // UPDATED Mock Credentials matching database
    const mockCredentials = {
        student: { loginId: '9382472550', password: '10052001' },
        teacher: { loginId: 'nil@gmail.com', password: '9966332211' },
        accounts: { loginId: 'accounts@school.edu', password: 'accounts123' },
        admin: { loginId: 'admin@school.edu', password: 'admin123' },
        admission: { loginId: 'admission@school.edu', password: 'admission123' },
        library: { loginId: 'library@school.edu', password: 'library123' },
    };


    const roleConfig = {
        student: {
            title: 'Student Portal',
            icon: '🎓',
            color: 'from-blue-500 to-blue-700',
            redirect: '/student/dashboard',
        },
        teacher: {
            title: 'Teacher Portal',
            icon: '👨‍🏫',
            color: 'from-purple-500 to-purple-700',
            redirect: '/teacher/dashboard',
        },
        accounts: {
            title: 'Accounts Portal',
            icon: '💰',
            color: 'from-green-500 to-green-700',
            redirect: '/accounts/dashboard',
        },
        admin: {
            title: 'Admin Portal',
            icon: '⚙️',
            color: 'from-orange-500 to-orange-700',
            redirect: '/admin/dashboard',
        },
        admission: {
            title: 'Admission Portal',
            icon: '📋',
            color: 'from-pink-500 to-pink-700',
            redirect: '/admission/dashboard',
        },
        library: {
            title: 'Library Portal',
            icon: '📚',
            color: 'from-teal-500 to-teal-700',
            redirect: '/library/dashboard',
        },
    };

    const currentRole = roleConfig[role] || roleConfig.student;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        setError('');
    };

    const handleAutoFill = () => {
        const credentials = mockCredentials[role];
        setFormData({
            loginId: credentials.loginId,
            password: credentials.password,
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Map UI roles to Database roles
            let apiRole = role;
            if (role === 'accounts') apiRole = 'accountant';
            if (role === 'library') apiRole = 'librarian';

            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    loginId: formData.loginId,
                    password: formData.password,
                    role: apiRole
                })
            });

            const data = await response.json();

            if (data.success && data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('userRole', data.user.role);
                localStorage.setItem('userEmail', data.user.email);
                localStorage.setItem('userName', data.user.name);

                const roleRedirects = {
                    student: '/student/dashboard',
                    teacher: '/teacher/dashboard',
                    accountant: '/accounts/dashboard',
                    admin: '/admin/dashboard',
                    admission: '/admission/dashboard',
                    library: '/library/dashboard',
                    librarian: '/library/dashboard'
                };
                navigate(roleRedirects[data.user.role] || '/');
            } else {
                setError(data.message || 'Invalid credentials');
                setLoading(false);
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Failed to connect to server');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
            <div className="flex-1 flex items-center justify-center px-4 py-6 sm:py-8">
                <div className="w-full max-w-md">
                    <button onClick={() => navigate('/')} className="mb-4 sm:mb-6 flex items-center text-gray-600 hover:text-gray-900 transition-colors text-sm sm:text-base">
                        <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back to Home
                    </button>

                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className={`bg-gradient-to-r ${currentRole.color} px-6 sm:px-8 py-5 sm:py-6 text-white`}>
                            <div className="flex items-center justify-center mb-2 sm:mb-3">
                                <div className="text-4xl sm:text-5xl">{currentRole.icon}</div>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-bold text-center">{currentRole.title}</h2>
                            <p className="text-center text-xs sm:text-sm opacity-90 mt-1 sm:mt-2">Sign in to access your dashboard</p>
                        </div>

                        <div className="px-6 sm:px-8 py-6 sm:py-8">
                            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">

                                {/* Login ID Input (Changes label based on role) */}
                                <div>
                                    <label htmlFor="loginId" className="block text-sm font-medium text-gray-700 mb-2">
                                        {role === 'student' ? 'Mobile Number' : 'Email Address'}
                                    </label>
                                    <input
                                        id="loginId"
                                        name="loginId"
                                        type="text"
                                        required
                                        value={formData.loginId}
                                        onChange={handleInputChange}
                                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                        placeholder={role === 'student' ? "Enter your mobile number" : "Enter your email"}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                                        {role === 'student' ? 'Date of Birth (DDMMYYYY)' : 'Password'}
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            required
                                            value={formData.password}
                                            onChange={handleInputChange}
                                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all pr-12"
                                            placeholder={role === 'student' ? "Ex: 15082010" : "Enter your password"}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                                        >
                                            {showPassword ? (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            ) : (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <button
                                        type="button"
                                        onClick={handleAutoFill}
                                        className="w-full bg-gray-100 text-gray-700 font-medium py-2 px-4 rounded-lg hover:bg-gray-200 transition-all border-2 border-gray-300 flex items-center justify-center gap-2 text-sm sm:text-base"
                                    >
                                        Auto-Fill Demo Credentials
                                    </button>
                                </div>

                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg text-xs sm:text-sm">
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className={`w-full bg-gradient-to-r ${currentRole.color} text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg hover:opacity-90 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    {loading ? 'Signing in...' : 'Sign In'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
