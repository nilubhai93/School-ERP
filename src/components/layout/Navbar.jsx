import React from 'react';
import { useLocation } from 'react-router-dom';
import Badge from '../ui/Badge';
import schoolLogo from '../../assets/school_logo.jpeg';

const Navbar = ({ role, userName, toggleMobileMenu }) => {
    const location = useLocation();

    const getPageTitle = () => {
        const path = location.pathname;
        // Manual overrides for specific paths
        if (path.includes('/admin/register-teachers')) return 'Register Teachers';

        const segments = path.split('/').filter(Boolean);
        if (segments.length < 2) return 'Dashboard';

        const page = segments[segments.length - 1];
        // Convert "some-page-name" to "Some Page Name"
        return page
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    const getRoleBadgeVariant = () => {
        const variants = {
            student: 'info',
            teacher: 'success',
            accounts: 'warning',
            admin: 'danger',
        };
        return variants[role] || 'default';
    };

    return (
        <div className="sticky top-0 z-30 bg-gradient-to-r from-blue-50/90 via-indigo-50/90 to-purple-50/90 backdrop-blur-lg border-b-2 border-blue-200/50 shadow-md shadow-blue-100/50 px-6 py-4 transition-all duration-300">
            <div className="flex justify-between items-center">
                {/* Left Section: Logo + Page Title */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* School Logo */}
                    <div className="flex-shrink-0 relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-xl blur opacity-20"></div>
                        <div className="relative w-11 h-11 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-lg shadow-blue-200/50 border-2 border-blue-300/40 ring-2 ring-blue-100/50">
                            <img src={schoolLogo} alt="School Logo" className="w-full h-full object-contain rounded-lg" />
                        </div>
                    </div>

                    {/* Page Title & Breadcrumb */}
                    <div className="min-w-0 flex-1">
                        <h2 className="text-base sm:text-lg md:text-xl font-bold bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-700 bg-clip-text text-transparent tracking-tight drop-shadow-sm leading-tight">
                            Ballygunge Park Day School
                        </h2>
                        <div className="flex items-center gap-2 text-sm text-indigo-700/80 mt-0.5 font-medium">
                            {location.pathname.split('/').filter(Boolean).map((segment, index, array) => (
                                <React.Fragment key={index}>
                                    <span className="capitalize hover:text-indigo-600 transition-colors cursor-default px-1.5 py-0.5 rounded hover:bg-blue-100/50">
                                        {segment.replace(/-/g, ' ')}
                                    </span>
                                    {index < array.length - 1 && <span className="text-blue-400">›</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Section: User Info + Menu Button */}
                <div className="flex items-center gap-4">
                    <div className="hidden sm:block text-right bg-white/60 backdrop-blur-sm px-4 py-2 rounded-xl border border-blue-200/60 shadow-sm">
                        <p className="text-sm font-bold text-gray-800">{userName}</p>
                        <div className="flex justify-end mt-0.5">
                            <Badge variant={getRoleBadgeVariant()} size="sm" className="shadow-sm">
                                {role.toUpperCase()}
                            </Badge>
                        </div>
                    </div>

                    {/* Hamburger Menu Button (Mobile Only) - Moved to Right */}
                    <button
                        onClick={toggleMobileMenu}
                        className="md:hidden text-indigo-600 hover:text-indigo-800 transition-all p-2.5 rounded-xl hover:bg-white/60 border border-transparent hover:border-blue-200 shadow-sm hover:shadow-md"
                        aria-label="Open menu"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
