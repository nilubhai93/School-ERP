import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import schoolLogo from '../../assets/school_logo.jpeg';

const Sidebar = ({ role, isMobileMenuOpen, closeMobileMenu }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [userName, setUserName] = useState('');

    // Fetch user name from localStorage
    useEffect(() => {
        const storedUserName = localStorage.getItem('userName');
        if (storedUserName) {
            setUserName(storedUserName);
        }
    }, []);

    const menuItems = {
        student: [
            { name: 'Dashboard', path: '/student/dashboard', icon: '📊' },
            { name: 'My Profile', path: '/student/profile', icon: '👤' },
            { name: 'Fees', path: '/student/fees', icon: '💰' },
            { name: 'Attendance', path: '/student/attendance', icon: '📅' },
            { name: 'Class Time Table', path: '/student/timetable', icon: '📅' },
            { name: 'Online Study', path: '/student/online-study', icon: '🎬' },
            { name: 'My Library Books', path: '/student/library', icon: '📖' },
            { name: 'Requisition', path: '/student/requisition', icon: '📋' },
            { name: 'Submit Grievance', path: '/student/grievance', icon: '📝' },
        ],
        teacher: [
            { name: 'Dashboard', path: '/teacher/dashboard', icon: '📊' },
            { name: 'My Profile', path: '/teacher/profile', icon: '👤' },
            { name: 'Take Attendance', path: '/teacher/attendance', icon: '✅' },
            { name: 'Requisitions', path: '/teacher/requisition', icon: '📋' },
            { name: 'Class Time Table', path: '/teacher/timetable', icon: '📅' },
            { name: 'Grievance', path: '/teacher/grievance', icon: '📝' },
        ],
        accounts: [
            { name: 'Dashboard', path: '/accounts/dashboard', icon: '📊' },
            { name: 'Fee Management', path: '/accounts/fees', icon: '💰' },

        ],
        admin: [
            { name: 'Dashboard', path: '/admin/dashboard', icon: '📊' },
            { name: 'User Management', path: '/admin/users', icon: '👥' },
            { name: 'Students', path: '/admin/students', icon: '🎓' },
            { name: 'Teachers', path: '/admin/teachers', icon: '👨‍🏫' },
            { name: 'Register Teachers', path: '/admin/register-teachers', icon: '🔗' },
            { name: 'Fee Management', path: '/admin/fees', icon: '💰' },
            { name: 'Requisition Approval', path: '/admin/requisitions', icon: '✔️' },
            { name: 'Grievance Management', path: '/admin/grievances', icon: '📢' },
            { name: 'Teacher Class Table', path: '/admin/teacher-timetable', icon: '📅' },
            { name: 'Student Class Table', path: '/admin/student-timetable', icon: '🎓' },
            { name: 'Manage Academic', path: '/admin/academic', icon: '📚' },
        ],
        admission: [
            { name: 'Dashboard', path: '/admission/dashboard', icon: '📊' },
            { name: 'Applications', path: '/admission/applications', icon: '📄' },
            { name: 'New Application', path: '/admission/new-application', icon: '➕' },
            { name: 'Reports', path: '/admission/reports', icon: '📑' },
        ],
        library: [
            { name: 'Dashboard', path: '/library/dashboard', icon: '📊' },
            { name: 'Add Book', path: '/library/add-book', icon: '➕' },
            { name: 'Book Catalog', path: '/library/catalog', icon: '📚' },
            { name: 'Issue Book', path: '/library/issue', icon: '📤' },
            { name: 'Issued Books', path: '/library/issued', icon: '📋' },
            { name: 'Return Book', path: '/library/return', icon: '📥' },
            { name: 'Return Book History', path: '/library/history', icon: '📜' },
            { name: 'Online Study', path: '/library/online-study', icon: '🎬' },
        ],
    };

    const items = menuItems[role] || [];

    const isActive = (path) => location.pathname === path;

    const handleLinkClick = () => {
        // Close mobile menu when a link is clicked
        if (closeMobileMenu) {
            closeMobileMenu();
        }
    };

    return (
        <>
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed md:static inset-y-0 left-0 z-50
                w-64 bg-slate-900 text-white 
                min-h-screen flex flex-col shadow-2xl
                transform transition-transform duration-300 ease-in-out
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
            `}>
                {/* Logo Header with Enhanced Design */}
                <div className="relative p-6 border-b border-slate-700/50 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
                    {/* Decorative Elements */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>

                    <div className="relative flex items-start justify-between">
                        <div className="flex-1 flex flex-col items-center text-center">
                            {/* School Logo/Icon */}
                            <div className="mb-4">
                                <div className="w-20 h-20 rounded-xl bg-white p-2 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-500/10 mx-auto">
                                    <img src={schoolLogo} alt="School Logo" className="w-full h-full object-contain" />
                                </div>
                            </div>

                            {/* School Name */}
                            <h1 className="text-xl font-bold leading-tight mb-1">
                                <span className="bg-gradient-to-r from-blue-300 via-indigo-300 to-blue-400 bg-clip-text text-transparent">
                                    Ballygunge Park
                                </span>
                                <br />
                                <span className="bg-gradient-to-r from-indigo-300 via-blue-300 to-indigo-400 bg-clip-text text-transparent">
                                    Day School
                                </span>
                            </h1>

                            {/* Portal Badge */}
                            <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20">
                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                                <p className="text-xs text-blue-300 uppercase tracking-wider font-semibold">
                                    {role} Portal
                                </p>
                            </div>

                            {/* User Name Display */}
                            {userName && (
                                <div className="mt-3 pt-3 border-t border-slate-700/50 px-2">
                                    <div className="flex items-center justify-center gap-2 flex-wrap">
                                        <span className="text-lg">👤</span>
                                        <p className="text-sm font-semibold bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 bg-clip-text text-transparent text-center break-words max-w-full">
                                            {userName}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Close button for mobile */}
                        <button
                            onClick={closeMobileMenu}
                            className="md:hidden text-slate-400 hover:text-white hover:bg-slate-800 p-2 rounded-lg transition-all duration-200"
                            aria-label="Close menu"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 overflow-y-auto custom-scrollbar">
                    <ul className="space-y-2">
                        {items.map((item) => (
                            <li key={item.path}>
                                <Link
                                    to={item.path}
                                    onClick={handleLinkClick}
                                    className={`
                                        group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                                        ${isActive(item.path)
                                            ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-900/50'
                                            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                        }
                                    `}
                                >
                                    <span className={`text-xl transition-transform duration-200 ${isActive(item.path) ? 'scale-110' : 'group-hover:scale-110'}`}>
                                        {item.icon}
                                    </span>
                                    <span className="font-medium text-sm">{item.name}</span>
                                    {isActive(item.path) && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/50" />
                                    )}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                    <button
                        onClick={() => {
                            // Clear all user data from localStorage
                            localStorage.removeItem('token');
                            localStorage.removeItem('userRole');
                            localStorage.removeItem('userEmail');
                            localStorage.removeItem('userName');
                            navigate('/');
                            if (closeMobileMenu) closeMobileMenu();
                        }}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-200 border border-red-500/20 hover:border-red-500"
                    >
                        <span className="text-xl">🚪</span>
                        <span className="font-medium text-sm">Logout</span>
                    </button>

                </div>
            </div>
        </>
    );
};

export default Sidebar;
