import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

const DashboardLayout = ({ role, userName }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <div className="flex h-screen overflow-hidden bg-gray-50">
            {/* Sidebar */}
            <Sidebar
                role={role}
                isMobileMenuOpen={isMobileMenuOpen}
                closeMobileMenu={closeMobileMenu}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Navbar */}
                <Navbar
                    role={role}
                    userName={userName}
                    toggleMobileMenu={toggleMobileMenu}
                />

                {/* Page Content & Footer Wrapper */}
                <main className="flex-1 overflow-y-auto flex flex-col bg-gray-50/50">
                    <div className="flex-1 p-4 sm:p-6">
                        <Outlet />
                    </div>
                    {/* Footer */}
                    <Footer />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
