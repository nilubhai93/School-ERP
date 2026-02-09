import React, { useState, useEffect } from 'react';
import { API_URL } from '../../productionLink/productionLink';
import { useNavigate } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';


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

const TeacherManagement = () => {
    const navigate = useNavigate();
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal States
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [editFormData, setEditFormData] = useState({});

    useEffect(() => {
        fetchTeachers();
    }, []);

    const fetchTeachers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/teachers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (data.success) {
                setTeachers(data.teachers);
            }
        } catch (error) {
            console.error('Error fetching teachers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure? This will delete the teacher and their login account.')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/teachers/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                alert('Teacher deleted successfully');
                fetchTeachers(); // Refresh list
            } else {
                alert('Failed to delete teacher');
            }
        } catch (error) {
            console.error('Error deleting teacher:', error);
        }
    };

    const handleEdit = (teacher) => {
        setSelectedTeacher(teacher);
        setEditFormData({
            name: teacher.name,
            email: teacher.email,
            phone: teacher.phone,
            subject: teacher.subject,
            qualification: teacher.qualification,
            experience: teacher.experience,
            joiningDate: teacher.joining_date ? new Date(teacher.joining_date).getFullYear() + '-' + String(new Date(teacher.joining_date).getMonth() + 1).padStart(2, '0') + '-' + String(new Date(teacher.joining_date).getDate()).padStart(2, '0') : '',
            address: teacher.address || '',
            status: teacher.status,
            dateOfBirth: teacher.date_of_birth ? new Date(teacher.date_of_birth).getFullYear() + '-' + String(new Date(teacher.date_of_birth).getMonth() + 1).padStart(2, '0') + '-' + String(new Date(teacher.date_of_birth).getDate()).padStart(2, '0') : '',
            gender: teacher.gender || '',
            emergencyContact: teacher.emergency_contact || ''
        });
        setIsEditModalOpen(true);
    };

    const handleUpdate = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/api/admin/teachers/${selectedTeacher.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editFormData)
            });

            const data = await response.json();
            if (data.success) {
                alert('Teacher updated successfully');
                setIsEditModalOpen(false);
                fetchTeachers();
            } else {
                alert(data.message || 'Update failed');
            }
        } catch (error) {
            console.error('Error updating teacher:', error);
            alert('Server error');
        }
    };

    const handleView = (teacher) => {
        setSelectedTeacher(teacher);
        setIsViewModalOpen(true);
    };

    const columns = [
        { header: 'ID', accessor: 'employee_id' },
        { header: 'Name', accessor: 'name' },
        { header: 'Subject', accessor: 'subject' },
        { header: 'Phone', accessor: 'phone' },
        {
            header: 'Status',
            accessor: 'status',
            render: (row) => (
                <Badge variant={row.status === 'active' ? 'success' : 'danger'}>
                    {row.status ? row.status.toUpperCase() : 'N/A'}
                </Badge>
            )
        },
    ];

    const actions = (row) => (
        <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => handleView(row)}>View</Button>
            <Button size="sm" variant="primary" onClick={() => handleEdit(row)}>Edit</Button>
            <Button size="sm" variant="danger" onClick={() => handleDelete(row.id)}>Delete</Button>
        </div>
    );

    // Stats Calculations
    const totalTeachers = teachers.length;
    const activeTeachers = teachers.filter(t => t.status === 'active').length;
    const totalSubjects = new Set(teachers.map(t => t.subject)).size;

    const filteredTeachers = teachers.filter(t =>
        t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.email && t.email.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.subject && t.subject.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">Teacher Management 👨‍🏫</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        Manage teaching staff, subjects, and schedules.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={() => navigate('/admin/register-teachers')}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            + Add New Teacher
                        </button>
                        <button
                            onClick={fetchTeachers}
                            className="w-full md:w-auto px-4 py-2 bg-indigo-700 bg-opacity-40 text-white border border-white/20 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-50 transition-all active:scale-95"
                        >
                            🔄 Refresh List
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
                    title="Total Teachers"
                    value={totalTeachers}
                    icon="👨‍🏫"
                    color="bg-blue-100 text-blue-600"
                    borderColor="border-blue-500"
                />
                <StatCard
                    title="Active Teachers"
                    value={activeTeachers}
                    icon="✅"
                    color="bg-emerald-100 text-emerald-600"
                    borderColor="border-emerald-500"
                />
                <StatCard
                    title="Total Subjects"
                    value={totalSubjects}
                    icon="📚"
                    color="bg-purple-100 text-purple-600"
                    borderColor="border-purple-500"
                />
                <StatCard
                    title="On Leave"
                    value="0"
                    icon="📅"
                    color="bg-orange-100 text-orange-600"
                    borderColor="border-orange-500"
                />
            </div>

            {/* Teacher Directory */}
            <Card title="Teacher Directory" subtitle={`Showing ${filteredTeachers.length} teachers`} variant="elevated">
                <div className="mb-6 max-w-md">
                    <Input
                        placeholder="🔍 Search by name, email, or subject..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <Table
                    columns={columns}
                    data={filteredTeachers}
                    actions={actions}
                    isLoading={loading}
                />
            </Card>

            {/* View Modal */}
            <Modal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                title="Teacher Profile"
                size="lg"
            >
                {selectedTeacher && (
                    <div className="grid grid-cols-2 gap-6">
                        <div><label className="text-sm text-gray-500">Full Name</label><p className="font-medium">{selectedTeacher.name}</p></div>
                        <div><label className="text-sm text-gray-500">Teacher ID</label><p className="font-medium">{selectedTeacher.employee_id}</p></div>
                        <div><label className="text-sm text-gray-500">Subject</label><p className="font-medium">{selectedTeacher.subject}</p></div>
                        <div><label className="text-sm text-gray-500">Qualification</label><p className="font-medium">{selectedTeacher.qualification}</p></div>
                        <div><label className="text-sm text-gray-500">Email</label><p className="font-medium">{selectedTeacher.email}</p></div>
                        <div><label className="text-sm text-gray-500">Phone</label><p className="font-medium">{selectedTeacher.phone}</p></div>
                        <div><label className="text-sm text-gray-500">Emergency Contact</label><p className="font-medium">{selectedTeacher.emergency_contact || 'N/A'}</p></div>
                        <div><label className="text-sm text-gray-500">Date of Birth</label><p className="font-medium">{selectedTeacher.date_of_birth ? new Date(selectedTeacher.date_of_birth).toLocaleDateString() : 'N/A'}</p></div>
                        <div><label className="text-sm text-gray-500">Gender</label><p className="font-medium">{selectedTeacher.gender || 'N/A'}</p></div>
                        <div><label className="text-sm text-gray-500">Joining Date</label><p className="font-medium">{new Date(selectedTeacher.joining_date).toLocaleDateString()}</p></div>
                        <div><label className="text-sm text-gray-500">Experience</label><p className="font-medium">{selectedTeacher.experience}</p></div>
                        <div><label className="text-sm text-gray-500">Status</label><p className="font-medium">{selectedTeacher.status}</p></div>
                        <div className="col-span-2"><label className="text-sm text-gray-500">Address</label><p className="font-medium">{selectedTeacher.address || 'N/A'}</p></div>
                    </div>
                )}
            </Modal>

            {/* Edit Modal */}
            <Modal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                title="Edit Teacher"
                size="lg"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</Button>
                        <Button variant="primary" onClick={handleUpdate}>Save Changes</Button>
                    </>
                }
            >
                <div className="grid grid-cols-2 gap-4">
                    <Input label="Name" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} />
                    <Input label="Email" value={editFormData.email} onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })} />
                    <Input label="Phone" value={editFormData.phone} onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })} />
                    <Input label="Emergency Contact" value={editFormData.emergencyContact || ''} onChange={(e) => setEditFormData({ ...editFormData, emergencyContact: e.target.value })} />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                        <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.dateOfBirth || ''}
                            onChange={(e) => setEditFormData({ ...editFormData, dateOfBirth: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                        <select className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.gender || ''}
                            onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <Input label="Subject" value={editFormData.subject} onChange={(e) => setEditFormData({ ...editFormData, subject: e.target.value })} />
                    <Input label="Qualification" value={editFormData.qualification} onChange={(e) => setEditFormData({ ...editFormData, qualification: e.target.value })} />
                    <Input label="Experience" value={editFormData.experience} onChange={(e) => setEditFormData({ ...editFormData, experience: e.target.value })} />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Joining Date</label>
                        <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.joiningDate}
                            onChange={(e) => setEditFormData({ ...editFormData, joiningDate: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            value={editFormData.status}
                            onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                        <textarea
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            rows="2"
                            value={editFormData.address || ''}
                            onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                        ></textarea>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default TeacherManagement;