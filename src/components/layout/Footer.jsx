import React from 'react';

const Footer = () => {
    return (
        <footer className="bg-white/50 backdrop-blur-sm border-t border-gray-100 mt-auto">
            <div className="max-w-7xl mx-auto px-6 py-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-center sm:text-left text-gray-500 text-sm">
                        &copy; {new Date().getFullYear()} School ERP System. All rights reserved.
                    </p>
                    <p className="text-center sm:text-right text-gray-500 text-sm font-medium flex items-center gap-1">
                        Developed by <span className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors cursor-pointer">LearningHub</span>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
