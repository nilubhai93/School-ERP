import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const navigate = useNavigate();

    const roles = [
        {
            id: 'student',
            title: 'Student Portal',
            description: 'Access your profile, attendance, and submit grievances',
            icon: '🎓',
            color: 'from-blue-500 to-blue-700',
            hoverColor: 'hover:from-blue-600 hover:to-blue-800',
        },
        {
            id: 'teacher',
            title: 'Teacher Portal',
            description: 'Manage attendance, create requisitions, and view schedules',
            icon: '👨‍🏫',
            color: 'from-purple-500 to-purple-700',
            hoverColor: 'hover:from-purple-600 hover:to-purple-800',
        },
        {
            id: 'accounts',
            title: 'Accounts Portal',
            description: 'Manage fees, payments, and financial records',
            icon: '💰',
            color: 'from-green-500 to-green-700',
            hoverColor: 'hover:from-green-600 hover:to-green-800',
        },
        {
            id: 'admin',
            title: 'Admin Portal',
            description: 'Manage users, approve requisitions, and handle grievances',
            icon: '⚙️',
            color: 'from-orange-500 to-orange-700',
            hoverColor: 'hover:from-orange-600 hover:to-orange-800',
        },
        {
            id: 'admission',
            title: 'Admission Portal',
            description: 'Process applications, admit students, and manage admissions',
            icon: '📋',
            color: 'from-pink-500 to-pink-700',
            hoverColor: 'hover:from-pink-600 hover:to-pink-800',
        },
        {
            id: 'library',
            title: 'Library Portal',
            description: 'Manage books, track borrowings, and handle library resources',
            icon: '📚',
            color: 'from-teal-500 to-teal-700',
            hoverColor: 'hover:from-teal-600 hover:to-teal-800',
        },
    ];

    const handleRoleSelect = (roleId) => {
        navigate(`/login?role=${roleId}`);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
                    <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="text-3xl sm:text-4xl">🏫</div>
                        <div>
                            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">School ERP System</h1>
                            <p className="text-xs sm:text-sm text-gray-600 mt-0.5 sm:mt-1">Comprehensive Education Management Platform</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <div className="flex-1">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
                    <div className="text-center mb-8 sm:mb-12">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3 sm:mb-4">
                            Welcome to School ERP
                        </h2>
                        <p className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto px-4">
                            A unified platform for students, teachers, staff, and administrators to manage academic operations efficiently
                        </p>
                    </div>

                    {/* Role Selection Cards */}
                    <div className="mb-8 sm:mb-12">
                        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 text-center mb-6 sm:mb-8">Select Your Portal</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                            {roles.map((role) => (
                                <button
                                    key={role.id}
                                    onClick={() => handleRoleSelect(role.id)}
                                    className={`group relative bg-gradient-to-br ${role.color} ${role.hoverColor} rounded-xl p-6 sm:p-8 text-white shadow-lg transform transition-all duration-300 hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-blue-500`}
                                >
                                    <div className="text-5xl sm:text-6xl mb-3 sm:mb-4 transform group-hover:scale-110 transition-transform duration-300">
                                        {role.icon}
                                    </div>
                                    <h3 className="text-xl sm:text-2xl font-bold mb-2">{role.title}</h3>
                                    <p className="text-sm opacity-90">{role.description}</p>
                                    <div className="absolute top-3 right-3 sm:top-4 sm:right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Features Section */}
                    <div className="bg-white rounded-xl shadow-md p-6 sm:p-8">
                        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center">Key Features</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">📊</div>
                                <h4 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Attendance Management</h4>
                                <p className="text-xs sm:text-sm text-gray-600">Track and manage student attendance efficiently</p>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">💳</div>
                                <h4 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Fee Management</h4>
                                <p className="text-xs sm:text-sm text-gray-600">Streamlined fee collection and tracking</p>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">📝</div>
                                <h4 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">Grievance System</h4>
                                <p className="text-xs sm:text-sm text-gray-600">Submit and track student grievances</p>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">👥</div>
                                <h4 className="font-semibold text-gray-900 mb-1 sm:mb-2 text-sm sm:text-base">User Management</h4>
                                <p className="text-xs sm:text-sm text-gray-600">Comprehensive user and role management</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                        <p className="text-center sm:text-left text-gray-600 text-xs sm:text-sm">
                            © {new Date().getFullYear()} School ERP System. All rights reserved.
                        </p>
                        <p className="text-center sm:text-right text-gray-700 text-xs sm:text-sm font-medium">
                            Developed by <span className="text-blue-600 font-semibold">learninghub</span>
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;