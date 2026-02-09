import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../productionLink/productionLink';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Table from '../../components/ui/Table';

const StatCard = ({ title, value, icon, color, borderColor }) => {
    // Map tailwind border classes to hex colors for inline style fallback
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

const UserManagement = () => {
    const [userList, setUserList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filterRole, setFilterRole] = useState('All');
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        role: 'Accountant',
        email: '',
        phone: '',
    });

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/api/admin/users`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.data.success) {
                const formattedUsers = response.data.users.map(user => ({
                    ...user,
                    role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
                    status: user.status.charAt(0).toUpperCase() + user.status.slice(1),
                    joinedDate: user.created_at ? (() => {
                        const d = new Date(user.created_at);
                        const day = String(d.getDate()).padStart(2, '0');
                        const month = String(d.getMonth() + 1).padStart(2, '0');
                        const year = d.getFullYear();
                        return `${day}/${month}/${year}`;
                    })() : 'N/A'
                }));
                setUserList(formattedUsers);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            alert("Failed to fetch users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = filterRole === 'All'
        ? userList
        : userList.filter(u => u.role === filterRole);

    const handleAddUser = () => {
        setEditingUser(null);
        setFormData({
            name: '',
            role: 'Accountant',
            email: '',
            phone: '',
        });
        setIsModalOpen(true);
    };

    const handleEditUser = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            role: user.role,
            email: user.email,
            phone: user.phone,
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async () => {
        try {
            const token = localStorage.getItem('token');
            const method = editingUser ? 'PUT' : 'POST';
            const url = editingUser ? `${API_URL}/api/admin/users/${editingUser.id}` : `${API_URL}/api/admin/users`;

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            if (data.success) {
                alert(editingUser ? 'User updated successfully' : 'User created successfully');
                setIsModalOpen(false);
                fetchUsers();
                setFormData({
                    name: '',
                    role: 'Accountant',
                    email: '',
                    phone: '',
                });
                setEditingUser(null);
            } else {
                alert(data.message || 'Failed to process request');
            }
        } catch (error) {
            console.error('Error in handleSubmit:', error);
            alert('Error processing request');
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        try {
            const token = localStorage.getItem('token');
            const newStatus = currentStatus === 'Active' ? 'inactive' : 'active';

            await axios.put(`${API_URL}/api/admin/users/${userId}`,
                { status: newStatus },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            setUserList(userList.map(u =>
                u.id === userId
                    ? { ...u, status: newStatus === 'active' ? 'Active' : 'Inactive' }
                    : u
            ));

        } catch (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status");
        }
    };

    const columns = [
        { header: 'Name', accessor: 'name' },
        {
            header: 'Role', accessor: 'role', render: (row) => (
                <Badge variant={
                    row.role === 'Admin' ? 'danger' :
                        row.role === 'Teacher' ? 'success' :
                            row.role === 'Accountant' ? 'warning' :
                                'info'
                }>
                    {row.role}
                </Badge>
            )
        },
        { header: 'Email', accessor: 'email' },
        { header: 'Phone', accessor: 'phone' },
        { header: 'Joined Date', accessor: 'joinedDate' },
        {
            header: 'Status', accessor: 'status', render: (row) => (
                <Badge variant={row.status === 'Active' ? 'active' : 'inactive'}>
                    {row.status}
                </Badge>
            )
        },
    ];

    const actions = (row) => (
        <>
            {/* Hide Edit button for Student and Teacher roles */}
            {row.role !== 'Student' && row.role !== 'Teacher' && (
                <Button variant="primary" size="sm" onClick={() => handleEditUser(row)}>
                    Edit
                </Button>
            )}
        </>
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading users...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 md:space-y-8 pb-8">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-4 md:p-8 text-white shadow-xl md:shadow-2xl">
                <div className="relative z-10">
                    <h1 className="text-xl md:text-3xl font-bold tracking-tight">User Management 👥</h1>
                    <p className="mt-2 text-indigo-100 text-sm md:text-lg max-w-2xl">
                        Manage all system users including students, teachers, staff, and administrators.
                    </p>
                    <div className="mt-4 grid grid-cols-2 gap-3 md:flex md:gap-4">
                        <button
                            onClick={handleAddUser}
                            className="w-full md:w-auto px-4 py-2 bg-white text-indigo-600 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-90 transition-all shadow-md active:scale-95"
                        >
                            + Add New User
                        </button>
                        <button
                            onClick={() => fetchUsers()}
                            className="w-full md:w-auto px-4 py-2 bg-indigo-700 bg-opacity-40 text-white border border-white/20 rounded-lg text-sm md:text-base font-semibold hover:bg-opacity-50 transition-all active:scale-95"
                        >
                            🔄 Refresh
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
                    title="Total Users"
                    value={userList.length}
                    icon="📊"
                    color="bg-blue-100 text-blue-600"
                    borderColor="border-blue-500"
                />
                <StatCard
                    title="Students"
                    value={userList.filter(u => u.role === 'Student').length}
                    icon="🎓"
                    color="bg-cyan-100 text-cyan-600"
                    borderColor="border-cyan-500"
                />
                <StatCard
                    title="Teachers"
                    value={userList.filter(u => u.role === 'Teacher').length}
                    icon="👨‍🏫"
                    color="bg-indigo-100 text-indigo-600"
                    borderColor="border-indigo-500"
                />
                <StatCard
                    title="Accountants"
                    value={userList.filter(u => u.role === 'Accountant').length}
                    icon="💼"
                    color="bg-emerald-100 text-emerald-600"
                    borderColor="border-emerald-500"
                />
                <StatCard
                    title="Librarians"
                    value={userList.filter(u => u.role === 'Librarian').length}
                    icon="📚"
                    color="bg-purple-100 text-purple-600"
                    borderColor="border-purple-500"
                />
                <StatCard
                    title="Admission"
                    value={userList.filter(u => u.role === 'Admission').length}
                    icon="📋"
                    color="bg-orange-100 text-orange-600"
                    borderColor="border-orange-500"
                />
                <StatCard
                    title="Admins"
                    value={userList.filter(u => u.role === 'Admin').length}
                    icon="🔐"
                    color="bg-red-100 text-red-600"
                    borderColor="border-red-500"
                />
            </div>

            {/* User Table */}
            <Card title="All Users" subtitle={`${filteredUsers.length} users displayed`} variant="elevated">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div className="w-full md:w-auto">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Filter by Role</label>
                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="w-full md:w-auto px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-slate-700"
                        >
                            <option value="All">All Roles</option>
                            <option value="Student">Students</option>
                            <option value="Teacher">Teachers</option>
                            <option value="Accountant">Accountants</option>
                            <option value="Librarian">Librarians</option>
                            <option value="Admission">Admission</option>
                            <option value="Admin">Admins</option>
                        </select>
                    </div>
                    <Button variant="primary" onClick={handleAddUser}>
                        + Add New User
                    </Button>
                </div>

                <Table columns={columns} data={filteredUsers} actions={actions} />
            </Card>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingUser ? 'Edit User' : 'Add New User'}
                size="md"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleSubmit}>
                            {editingUser ? 'Update User' : 'Add User'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4">
                        <Input
                            label="Full Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Role <span className="text-red-500">*</span>
                            </label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Accountant">Accountant</option>
                                <option value="Librarian">Librarian</option>
                                <option value="Admission">Admission</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>

                        <Input
                            label="Email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />

                        <Input
                            label="Phone"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                        />
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default UserManagement;