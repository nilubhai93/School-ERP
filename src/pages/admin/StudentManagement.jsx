import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon, color, borderColor }) => {
    const borderColors = {
        'border-blue-500': '#3b82f6',
        'border-cyan-500': '#06b6d4',
        'border-indigo-500': '#6366f1',
        'border-emerald-500': '#10b981',
        'border-purple-500': '#a855f7',
        'border-orange-500': '#f97316',
        'border-red-500': '#ef4444',
    };

    return (
        <Card
            variant="elevated"
            className={`hover:translate-y-[-4px] hover:shadow-2xl transition-all duration-300 cursor-default group h-full border-l-4 ${borderColor}`}
            style={{ borderLeftColor: borderColors[borderColor] }}
        >
            <div className="flex items-center justify-between h-full gap-2">
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] md:text-xs font-medium text-slate-500 leading-tight mb-1">{title}</p>
                    <p className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-800 whitespace-nowrap">{value}</p>
                </div>
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-lg md:text-xl ${color} flex-shrink-0`}>
                    {icon}
                </div>
            </div>
        </Card>
    );
};

const StudentManagement = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterClass, setFilterClass] = useState('');
    const [filterSection, setFilterSection] = useState('');
    const [filterGender, setFilterGender] = useState('');
    const [filterBloodGroup, setFilterBloodGroup] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [classes, setClasses] = useState([]);
    const [sections, setSections] = useState([]);
    const [editFormData, setEditFormData] = useState({});
    const [addFormData, setAddFormData] = useState({
        name: '',
        email: '',
        phone: '',
        class: '',
        section: '',
        fatherName: '',
        motherName: '',
        guardianPhone: '',
        address: '',
        dateOfBirth: '',
        rollNo: '',
        bloodGroup: '',
        gender: '',
        medicalConditions: ''
    });

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            let url = `${API_URL}/api/admin/students`;
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();
            if (data.success) {
                setStudents(data.students);
            }
        } catch (error) {
            console.error('Error fetching students:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
        fetchClasses();
        fetchSections();
    }, []);

    const filteredStudents = students.filter(student => {
        const matchesName = student.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesClass = filterClass === '' || String(student.class) === String(filterClass);
        const matchesSection = filterSection === '' || String(student.section) === String(filterSection);
        const matchesGender = filterGender === '' || student.gender === filterGender;
        const matchesBloodGroup = filterBloodGroup === '' || student.blood_group === filterBloodGroup;
        return matchesName && matchesClass && matchesSection && matchesGender && matchesBloodGroup;
    });

    const fetchClasses = async () => {
        try {
            const token = localStorage.getItem('token');
            // Assuming the route is exposed via admin.js which usually prefixes /api/admin
            // But code analysis showed router.get('/classes') inside admin.js. 
            // Standard mounting in server.js implies /api/admin/classes. 
            // If line 920 comment says /api/academic/classes, it might be confusing. 
            const response = await fetch(`${API_URL}/api/admin/classes`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) setClasses(data.classes);
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    const fetchSections = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/sections`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) setSections(data.sections);
        } catch (error) {
            console.error('Error fetching sections:', error);
        }
    };

    const handleClearFilters = () => {
        setFilterClass('');
        setFilterSection('');
        setFilterGender('');
        setFilterBloodGroup('');
        setSearchQuery('');
    };

    const handleView = (student) => {
        setSelectedStudent(student);
        setIsViewModalOpen(true);
    };

    const handleEdit = (student) => {
        setEditFormData({
            ...student,
            name: student.name || '',
            rollNo: student.roll_no || '',
            email: student.email || '',
            phone: student.phone || '',
            fatherName: student.father_name || '',
            motherName: student.mother_name || '',
            guardianPhone: student.guardian_phone || '',
            address: student.address || '',
            bloodGroup: student.blood_group || '',
            gender: student.gender || '',
            medicalConditions: student.medical_conditions || '',
            dateOfBirth: student.date_of_birth ? (() => {
                const d = new Date(student.date_of_birth);
                const year = d.getFullYear();
                const month = String(d.getMonth() + 1).padStart(2, '0');
                const day = String(d.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            })() : ''
        });
        setIsEditModalOpen(true);
    };

    const handleUpdate = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/students/${editFormData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editFormData)
            });
            const data = await response.json();
            if (data.success) {
                alert('Student updated successfully');
                setIsEditModalOpen(false);
                fetchStudents();
            } else {
                alert(data.message || 'Failed to update student');
            }
        } catch (error) {
            console.error('Error updating student:', error);
            alert('Error updating student');
        }
    };

    const handleAddStudent = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/students`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(addFormData)
            });
            const data = await response.json();
            if (data.success) {
                alert('Student added successfully');
                setIsAddModalOpen(false);
                setAddFormData({
                    name: '',
                    email: '',
                    phone: '',
                    class: '',
                    section: '',
                    fatherName: '',
                    motherName: '',
                    guardianPhone: '',
                    address: '',
                    rollNo: '',
                    dateOfBirth: '',

                    bloodGroup: '',
                    gender: '',
                    medicalConditions: ''
                });
                fetchStudents();
            } else {
                alert(data.message || 'Failed to add student');
            }
        } catch (error) {
            console.error('Error adding student:', error);
            alert('Error adding student');
        }
    };

    const handleDelete = async (student) => {
        if (!window.confirm(`Are you sure you want to delete ${student.name}? This action cannot be undone.`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/students/${student.id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (data.success) {
                alert('Student deleted successfully');
                fetchStudents();
            } else {
                alert(data.message || 'Failed to delete student');
            }
        } catch (error) {
            console.error('Error deleting student:', error);
            alert('Error deleting student');
        }
    };

    const columns = [
        { header: 'Roll No', accessor: 'roll_no' },
        { header: 'Name', accessor: 'name' },
        {
            header: 'Class/Sec',
            accessor: 'class',
            render: (row) => `${row.class}-${row.section}`
        },
        { header: 'Father Name', accessor: 'father_name' },
    ];

    const actions = (row) => (
        <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => handleView(row)}>View</Button>
            <Button size="sm" variant="primary" onClick={() => handleEdit(row)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => handleDelete(row)}>Delete</Button>
        </div>
    );

    // Stats Calculations
    const totalStudents = students.length;
    const totalClasses = new Set(students.map(s => s.class)).size;
    const totalSections = new Set(students.map(s => `${s.class}-${s.section}`)).size;
    const activeStudents = students.filter(s => s.status !== 'Inactive').length; // Assuming status exists, otherwise total

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Student Management 👨‍🎓</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        Manage student records, admissions, and academic details efficiently.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            + Add New Student
                        </button>
                        <button
                            onClick={fetchStudents}
                            className="w-full md:w-auto px-4 py-2 bg-indigo-700 bg-opacity-40 text-white border border-white/20 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-50 transition-all active:scale-95"
                        >
                            🔄 Refresh Data
                        </button>
                    </div>
                </div>
                {/* Decorative background circles */}
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white opacity-10 blur-3xl"></div>
                <div className="absolute bottom-0 right-20 -mb-20 w-60 h-60 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3 md:gap-4">
                <StatCard
                    title="Total Students"
                    value={totalStudents}
                    icon="🎓"
                    color="bg-blue-100 text-blue-600"
                    borderColor="border-blue-500"
                />
                <StatCard
                    title="Active Classes"
                    value={totalClasses}
                    icon="🏫"
                    color="bg-emerald-100 text-emerald-600"
                    borderColor="border-emerald-500"
                />
                <StatCard
                    title="Total Sections"
                    value={totalSections}
                    icon="📑"
                    color="bg-purple-100 text-purple-600"
                    borderColor="border-purple-500"
                />
                <StatCard
                    title="Girls / Boys"
                    value={`${students.filter(s => s.gender === 'Female').length} / ${students.filter(s => s.gender === 'Male').length}`}
                    icon="👫"
                    color="bg-pink-100 text-pink-600"
                    borderColor="border-pink-500"
                />
                <StatCard
                    title="New Admissions"
                    value={students.length > 0 ? students.slice(-5).length : 0} // Placeholder logic
                    icon="🆕"
                    color="bg-orange-100 text-orange-600"
                    borderColor="border-orange-500"
                />
            </div>

            {/* Student Table Section */}
            <Card title="Student Directory" subtitle={`Showing ${filteredStudents.length} students`} variant="elevated">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div className="flex-1 w-full md:w-auto">
                        <Input
                            placeholder="🔍 Search by student name..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="max-w-md"
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        <select
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-700 hover:border-indigo-300 transition-colors cursor-pointer"
                            value={filterClass}
                            onChange={(e) => setFilterClass(e.target.value)}
                        >
                            <option value="">All Classes</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.class_number}>{cls.name}</option>
                            ))}
                        </select>
                        <select
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-700 hover:border-indigo-300 transition-colors cursor-pointer"
                            value={filterSection}
                            onChange={(e) => setFilterSection(e.target.value)}
                        >
                            <option value="">All Sections</option>
                            {sections.map((sec) => (
                                <option key={sec.id} value={sec.code}>{sec.name}</option>
                            ))}
                        </select>
                        <select
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-700 hover:border-indigo-300 transition-colors cursor-pointer"
                            value={filterGender}
                            onChange={(e) => setFilterGender(e.target.value)}
                        >
                            <option value="">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        <select
                            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-700 hover:border-indigo-300 transition-colors cursor-pointer"
                            value={filterBloodGroup}
                            onChange={(e) => setFilterBloodGroup(e.target.value)}
                        >
                            <option value="">All Blood Groups</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                        </select>
                        {(filterClass || filterSection || searchQuery || filterGender || filterBloodGroup) && (
                            <Button size="md" variant="secondary" onClick={handleClearFilters}>
                                ❌ Clear
                            </Button>
                        )}
                    </div>
                </div>

                <Table
                    columns={columns}
                    data={filteredStudents}
                    actions={actions}
                    isLoading={loading}
                />
            </Card>

            {/* View Modal */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Student Details"
                size="lg"
                footer={<Button onClick={() => setIsViewModalOpen(false)}>Close</Button>}
            >
                {selectedStudent && (
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-medium text-gray-500">Full Name</p>
                            <p className="text-lg">{selectedStudent.name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Roll Number</p>
                            <p className="text-lg">{selectedStudent.roll_no}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Class & Section</p>
                            <p className="text-lg">{selectedStudent.class} - {selectedStudent.section}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Date of Birth</p>
                            <p className="text-lg">{new Date(selectedStudent.date_of_birth).toLocaleDateString()}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Gender</p>
                            <p className="text-lg">{selectedStudent.gender || 'Not specified'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Email</p>
                            <p className="text-lg">{selectedStudent.email}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Blood Group</p>
                            <p className="text-lg">{selectedStudent.blood_group || 'Not specified'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Phone</p>
                            <p className="text-lg">{selectedStudent.phone}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Father's Name</p>
                            <p className="text-lg">{selectedStudent.father_name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Mother's Name</p>
                            <p className="text-lg">{selectedStudent.mother_name}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Guardian Phone</p>
                            <p className="text-lg">{selectedStudent.guardian_phone || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">Batch</p>
                            <p className="text-lg">{selectedStudent.batch_name || 'Not Assigned'}</p>
                        </div>
                        <div className="col-span-2">
                            <p className="text-sm font-medium text-gray-500">Address</p>
                            <p className="text-lg">{selectedStudent.address}</p>
                        </div>
                        {selectedStudent.medical_conditions && (
                            <div className="col-span-2">
                                <p className="text-sm font-medium text-gray-500">Medical Conditions</p>
                                <p className="text-lg">{selectedStudent.medical_conditions}</p>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Student Details"
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleUpdate}>Save Changes</Button>
                    </>
                }
            >
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Full Name"
                        value={editFormData.name}
                        onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    />
                    <Input
                        label="Roll Number"
                        value={editFormData.rollNo}
                        onChange={(e) => setEditFormData({ ...editFormData, rollNo: e.target.value })}
                    />
                    <Input
                        label="Email"
                        value={editFormData.email}
                        onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    />
                    <Input
                        label="Phone"
                        value={editFormData.phone}
                        onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={editFormData.dateOfBirth}
                            onChange={(e) => setEditFormData({ ...editFormData, dateOfBirth: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.gender}
                            onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.class}
                            onChange={(e) => setEditFormData({ ...editFormData, class: e.target.value })}
                        >
                            <option value="">Select Class</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.class_number}>{cls.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.section}
                            onChange={(e) => setEditFormData({ ...editFormData, section: e.target.value })}
                        >
                            <option value="">Select Section</option>
                            {sections.map((sec) => (
                                <option key={sec.id} value={sec.code}>{sec.name}</option>
                            ))}
                        </select>
                    </div>
                    <Input
                        label="Father's Name"
                        value={editFormData.fatherName}
                        onChange={(e) => setEditFormData({ ...editFormData, fatherName: e.target.value })}
                    />
                    <Input
                        label="Mother's Name"
                        value={editFormData.motherName}
                        onChange={(e) => setEditFormData({ ...editFormData, motherName: e.target.value })}
                    />
                    <Input
                        label="Guardian Phone"
                        value={editFormData.guardianPhone}
                        onChange={(e) => setEditFormData({ ...editFormData, guardianPhone: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.bloodGroup}
                            onChange={(e) => setEditFormData({ ...editFormData, bloodGroup: e.target.value })}
                        >
                            <option value="">Select Blood Group</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <Input
                            label="Address"
                            value={editFormData.address}
                            onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions (if any)</label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Enter any medical conditions or allergies (or write 'None')"
                            value={editFormData.medicalConditions}
                            onChange={(e) => setEditFormData({ ...editFormData, medicalConditions: e.target.value })}
                            rows={3}
                        />
                    </div>
                </div>
            </Modal>

            {/* Add Student Modal */}
            <Modal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                title="Add New Student"
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleAddStudent}>Add Student</Button>
                    </>
                }
            >
                <div className="grid grid-cols-2 gap-4">
                    <Input
                        label="Full Name"
                        value={addFormData.name}
                        onChange={(e) => setAddFormData({ ...addFormData, name: e.target.value })}
                        required
                    />
                    <Input
                        label="Roll Number"
                        value={addFormData.rollNo}
                        onChange={(e) => setAddFormData({ ...addFormData, rollNo: e.target.value })}
                        required
                    />
                    <Input
                        label="Email"
                        value={addFormData.email}
                        onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })}
                    />
                    <Input
                        label="Phone"
                        value={addFormData.phone}
                        onChange={(e) => setAddFormData({ ...addFormData, phone: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            value={addFormData.dateOfBirth}
                            onChange={(e) => setAddFormData({ ...addFormData, dateOfBirth: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={addFormData.gender}
                            onChange={(e) => setAddFormData({ ...addFormData, gender: e.target.value })}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={addFormData.class}
                            onChange={(e) => setAddFormData({ ...addFormData, class: e.target.value })}
                            required
                        >
                            <option value="">Select Class</option>
                            {classes.map((cls) => (
                                <option key={cls.id} value={cls.class_number}>{cls.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={addFormData.section}
                            onChange={(e) => setAddFormData({ ...addFormData, section: e.target.value })}
                            required
                        >
                            <option value="">Select Section</option>
                            {sections.map((sec) => (
                                <option key={sec.id} value={sec.code}>{sec.name}</option>
                            ))}
                        </select>
                    </div>
                    <Input
                        label="Father's Name"
                        value={addFormData.fatherName}
                        onChange={(e) => setAddFormData({ ...addFormData, fatherName: e.target.value })}
                    />
                    <Input
                        label="Mother's Name"
                        value={addFormData.motherName}
                        onChange={(e) => setAddFormData({ ...addFormData, motherName: e.target.value })}
                    />
                    <Input
                        label="Guardian Phone"
                        value={addFormData.guardianPhone}
                        onChange={(e) => setAddFormData({ ...addFormData, guardianPhone: e.target.value })}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                        <select
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={addFormData.bloodGroup}
                            onChange={(e) => setAddFormData({ ...addFormData, bloodGroup: e.target.value })}
                        >
                            <option value="">Select Blood Group</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                        </select>
                    </div>
                    <div className="col-span-2">
                        <Input
                            label="Address"
                            value={addFormData.address}
                            onChange={(e) => setAddFormData({ ...addFormData, address: e.target.value })}
                        />
                    </div>
                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Medical Conditions (if any)</label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Enter any medical conditions or allergies (or write 'None')"
                            value={addFormData.medicalConditions}
                            onChange={(e) => setAddFormData({ ...addFormData, medicalConditions: e.target.value })}
                            rows={3}
                        />
                    </div>
                </div>
            </Modal>
        </div >
    );
};

export default StudentManagement;
