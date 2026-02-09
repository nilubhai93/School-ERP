import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

const ManageAcademic = () => {
    const [activeTab, setActiveTab] = useState('classes');
    const [loading, setLoading] = useState(false);

    // State for data
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [subjects, setSubjects] = useState([]);

    // Input States
    const [newClass, setNewClass] = useState({ name: '', classNumber: '', description: '' });
    const [newSection, setNewSection] = useState({ name: '', code: '', description: '' });
    const [newSubject, setNewSubject] = useState({ name: '', code: '', description: '' });

    // Edit States
    const [editingClass, setEditingClass] = useState(null);
    const [editingSection, setEditingSection] = useState(null);
    const [editingSubject, setEditingSubject] = useState(null);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');

            if (activeTab === 'classes') {
                const response = await fetch(`${API_URL}/api/admin/classes`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (data.success) setClasses(data.classes);
            } else if (activeTab === 'sections') {
                const response = await fetch(`${API_URL}/api/admin/sections`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (data.success) setSections(data.sections);
            } else if (activeTab === 'subjects') {
                const response = await fetch(`${API_URL}/api/admin/subjects`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (data.success) setSubjects(data.subjects);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            alert('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // CLASS HANDLERS
    // ============================================
    const handleAddClass = async () => {
        if (!newClass.name.trim() || !newClass.classNumber) {
            alert('Please provide class name and number');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/classes`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newClass)
            });

            const data = await response.json();

            if (data.success) {
                alert('Class created successfully');
                setNewClass({ name: '', classNumber: '', description: '' });
                fetchData();
            } else {
                alert(data.message || 'Failed to create class');
            }
        } catch (error) {
            console.error('Create class error:', error);
            alert('Failed to create class');
        }
    };

    const handleUpdateClass = async (id, updatedData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/classes/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            const data = await response.json();

            if (data.success) {
                alert('Class updated successfully');
                setEditingClass(null);
                fetchData();
            } else {
                alert(data.message || 'Failed to update class');
            }
        } catch (error) {
            console.error('Update class error:', error);
            alert('Failed to update class');
        }
    };

    const handleDeleteClass = async (id) => {
        if (!window.confirm('Are you sure you want to delete this class?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/classes/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();

            if (data.success) {
                alert('Class deleted successfully');
                fetchData();
            } else {
                alert(data.message || 'Failed to delete class');
            }
        } catch (error) {
            console.error('Delete class error:', error);
            alert('Failed to delete class');
        }
    };

    // ============================================
    // SECTION HANDLERS
    // ============================================
    const handleAddSection = async () => {
        if (!newSection.name.trim() || !newSection.code.trim()) {
            alert('Please provide section name and code');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/sections`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newSection)
            });

            const data = await response.json();

            if (data.success) {
                alert('Section created successfully');
                setNewSection({ name: '', code: '', description: '' });
                fetchData();
            } else {
                alert(data.message || 'Failed to create section');
            }
        } catch (error) {
            console.error('Create section error:', error);
            alert('Failed to create section');
        }
    };

    const handleUpdateSection = async (id, updatedData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/sections/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            const data = await response.json();

            if (data.success) {
                alert('Section updated successfully');
                setEditingSection(null);
                fetchData();
            } else {
                alert(data.message || 'Failed to update section');
            }
        } catch (error) {
            console.error('Update section error:', error);
            alert('Failed to update section');
        }
    };

    const handleDeleteSection = async (id) => {
        if (!window.confirm('Are you sure you want to delete this section?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/sections/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();

            if (data.success) {
                alert('Section deleted successfully');
                fetchData();
            } else {
                alert(data.message || 'Failed to delete section');
            }
        } catch (error) {
            console.error('Delete section error:', error);
            alert('Failed to delete section');
        }
    };

    // ============================================
    // SUBJECT HANDLERS
    // ============================================
    const handleAddSubject = async () => {
        if (!newSubject.name.trim() || !newSubject.code.trim()) {
            alert('Please provide subject name and code');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/subjects`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newSubject)
            });

            const data = await response.json();

            if (data.success) {
                alert('Subject created successfully');
                setNewSubject({ name: '', code: '', description: '' });
                fetchData();
            } else {
                alert(data.message || 'Failed to create subject');
            }
        } catch (error) {
            console.error('Create subject error:', error);
            alert('Failed to create subject');
        }
    };

    const handleUpdateSubject = async (id, updatedData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/subjects/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            const data = await response.json();

            if (data.success) {
                alert('Subject updated successfully');
                setEditingSubject(null);
                fetchData();
            } else {
                alert(data.message || 'Failed to update subject');
            }
        } catch (error) {
            console.error('Update subject error:', error);
            alert('Failed to update subject');
        }
    };

    const handleDeleteSubject = async (id) => {
        if (!window.confirm('Are you sure you want to delete this subject?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/subjects/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await response.json();

            if (data.success) {
                alert('Subject deleted successfully');
                fetchData();
            } else {
                alert(data.message || 'Failed to delete subject');
            }
        } catch (error) {
            console.error('Delete subject error:', error);
            alert('Failed to delete subject');
        }
    };

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Academic Management 📚</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        Manage classes, sections, and subjects structure.
                    </p>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 p-1 bg-white rounded-xl border border-slate-200 shadow-sm w-full md:w-fit">
                <button
                    onClick={() => setActiveTab('classes')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'classes'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                >
                    Classes
                </button>
                <button
                    onClick={() => setActiveTab('sections')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'sections'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                >
                    Sections
                </button>
                <button
                    onClick={() => setActiveTab('subjects')}
                    className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'subjects'
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                >
                    Subjects
                </button>
            </div>

            {/* Content */}
            <Card variant="elevated">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    </div>
                ) : (
                    <>
                        {/* Classes Tab */}
                        {activeTab === 'classes' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input
                                        type="text"
                                        placeholder="Class Name (e.g. Class XIII)"
                                        value={newClass.name}
                                        onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <input
                                        type="number"
                                        placeholder="Class Number (e.g. 13)"
                                        value={newClass.classNumber}
                                        onChange={(e) => setNewClass({ ...newClass, classNumber: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    />
                                    <Button
                                        onClick={handleAddClass}
                                        variant="primary"
                                    >
                                        Add Class
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {classes.map(cls => (
                                        <div key={cls.id} className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-300 group">
                                            {editingClass?.id === cls.id ? (
                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Class Name</label>
                                                        <input
                                                            type="text"
                                                            value={editingClass.name}
                                                            onChange={(e) => setEditingClass({ ...editingClass, name: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Class Number</label>
                                                        <input
                                                            type="number"
                                                            value={editingClass.class_number}
                                                            onChange={(e) => setEditingClass({ ...editingClass, class_number: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2 pt-1">
                                                        <button
                                                            onClick={() => handleUpdateClass(cls.id, {
                                                                name: editingClass.name,
                                                                classNumber: editingClass.class_number,
                                                                description: editingClass.description
                                                            })}
                                                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 transition"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingClass(null)}
                                                            className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 text-lg">{cls.name}</h3>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 mt-1">
                                                            Class {cls.class_number}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => setEditingClass(cls)}
                                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                            title="Edit"
                                                        >
                                                            ✏️
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteClass(cls.id)}
                                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                            title="Delete"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Sections Tab */}
                        {activeTab === 'sections' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input
                                        type="text"
                                        placeholder="Section Name (e.g. Section E)"
                                        value={newSection.name}
                                        onChange={(e) => setNewSection({ ...newSection, name: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Section Code (e.g. E)"
                                        value={newSection.code}
                                        onChange={(e) => setNewSection({ ...newSection, code: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    />
                                    <Button
                                        onClick={handleAddSection}
                                        className="bg-emerald-600 hover:bg-emerald-700"
                                    >
                                        Add Section
                                    </Button>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {sections.map(sec => (
                                        <div key={sec.id} className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-300 group">
                                            {editingSection?.id === sec.id ? (
                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Section Name</label>
                                                        <input
                                                            type="text"
                                                            value={editingSection.name}
                                                            onChange={(e) => setEditingSection({ ...editingSection, name: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Section Code</label>
                                                        <input
                                                            type="text"
                                                            value={editingSection.code}
                                                            onChange={(e) => setEditingSection({ ...editingSection, code: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2 pt-1">
                                                        <button
                                                            onClick={() => handleUpdateSection(sec.id, editingSection)}
                                                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingSection(null)}
                                                            className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h3 className="font-bold text-slate-800 text-base">{sec.name}</h3>
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 mt-1">
                                                            Code: {sec.code}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => setEditingSection(sec)}
                                                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                                                            title="Edit"
                                                        >
                                                            ✏️
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSection(sec.id)}
                                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                            title="Delete"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Subjects Tab */}
                        {activeTab === 'subjects' && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input
                                        type="text"
                                        placeholder="Subject Name (e.g. Biology)"
                                        value={newSubject.name}
                                        onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                                    />
                                    <input
                                        type="text"
                                        placeholder="Subject Code (e.g. BIO)"
                                        value={newSubject.code}
                                        onChange={(e) => setNewSubject({ ...newSubject, code: e.target.value })}
                                        className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                                    />
                                    <Button
                                        onClick={handleAddSubject}
                                        className="bg-violet-600 hover:bg-violet-700"
                                    >
                                        Add Subject
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {subjects.map(sub => (
                                        <div key={sub.id} className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-indigo-200 transition-all duration-300 group">
                                            {editingSubject?.id === sub.id ? (
                                                <div className="space-y-3">
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Subject Name</label>
                                                        <input
                                                            type="text"
                                                            value={editingSubject.name}
                                                            onChange={(e) => setEditingSubject({ ...editingSubject, name: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs font-semibold text-slate-500 uppercase">Subject Code</label>
                                                        <input
                                                            type="text"
                                                            value={editingSubject.code}
                                                            onChange={(e) => setEditingSubject({ ...editingSubject, code: e.target.value })}
                                                            className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-violet-500 outline-none"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2 pt-1">
                                                        <button
                                                            onClick={() => handleUpdateSubject(sub.id, editingSubject)}
                                                            className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-medium hover:bg-violet-700 transition"
                                                        >
                                                            Save
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingSubject(null)}
                                                            className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <h4 className="font-bold text-slate-800 text-lg">{sub.name}</h4>
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-100 mt-1">
                                                            {sub.code}
                                                        </span>
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={() => setEditingSubject(sub)}
                                                            className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-all"
                                                            title="Edit"
                                                        >
                                                            ✏️
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSubject(sub.id)}
                                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                            title="Delete"
                                                        >
                                                            🗑️
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </Card>
        </div>
    );
};

export default ManageAcademic;