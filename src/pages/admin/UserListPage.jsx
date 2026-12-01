import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { Trash2, Check, X, Edit2, ArrowLeft, Phone, Users } from 'lucide-react';

const UserListPage = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            const list = Array.isArray(data) ? data : [];
            list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
            setUsers(list);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const deleteHandler = async (id) => {
        if (window.confirm('Are you sure?')) {
            try {
                await api.delete(`/users/${id}`);
                fetchUsers();
            } catch (error) {
                console.error(error);
            }
        }
    };

    const toggleAdminHandler = async (user) => {
        if (window.confirm(`Are you sure you want to ${user.isAdmin ? 'remove' : 'make'} this user admin?`)) {
            try {
                await api.put(`/users/${user._id}`, { isAdmin: !user.isAdmin });
                fetchUsers();
            } catch (error) {
                console.error(error);
                alert('Error updating user');
            }
        }
    };

    if (loading) return <div className="text-center py-20">Loading...</div>;

    return (
        <div className="container mx-auto px-4 py-8 max-w-7xl">
            <Link to="/admin" className="flex items-center gap-2 text-gray-600 hover:text-primary mb-6 transition-colors text-xs font-bold uppercase tracking-wider">
                <ArrowLeft size={16} /> Back to Dashboard
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-2">
                        <Users size={26} /> Registered Users ({users.length})
                    </h1>
                    <p className="text-xs text-gray-500 mt-1">
                        Shows customers who signed in via OTP or Email/Google. Guest visitors who click Add to Cart or enter checkout details appear in{' '}
                        <Link to="/admin/marketing" className="text-primary font-bold underline">Audience & Leads</Link>.
                    </p>
                </div>
                <Link to="/admin/marketing" className="self-start sm:self-auto px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/90 transition">
                    View Guest & Ad Leads →
                </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
                <table className="min-w-full text-left">
                    <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                        <tr>
                            <th className="py-3.5 px-4 font-bold">Name</th>
                            <th className="py-3.5 px-4 font-bold">Mobile</th>
                            <th className="py-3.5 px-4 font-bold">Email</th>
                            <th className="py-3.5 px-4 font-bold">Joined</th>
                            <th className="py-3.5 px-4 font-bold">Admin</th>
                            <th className="py-3.5 px-4 font-bold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {users.map((user) => (
                            <tr key={user._id} className="hover:bg-gray-50 transition">
                                <td className="py-3.5 px-4 text-sm font-bold text-gray-900">{user.name || 'Customer'}</td>
                                <td className="py-3.5 px-4 text-sm">
                                    {user.phone ? (
                                        <a href={`tel:+91${user.phone}`} className="inline-flex items-center gap-1 font-mono font-semibold text-primary hover:underline">
                                            <Phone size={12} /> +91 {user.phone}
                                        </a>
                                    ) : (
                                        <span className="text-gray-400 text-xs">—</span>
                                    )}
                                </td>
                                <td className="py-3.5 px-4 text-sm text-gray-600">
                                    {user.email && !user.email.endsWith('@hridved.in') ? (
                                        <a href={`mailto:${user.email}`} className="hover:underline">{user.email}</a>
                                    ) : (
                                        <span className="text-gray-400 text-xs">OTP Account</span>
                                    )}
                                </td>
                                <td className="py-3.5 px-4 text-xs text-gray-500">
                                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                                </td>
                                <td className="py-3.5 px-4 text-sm">
                                    {user.isAdmin ? (
                                        <Check size={18} className="text-green-600" />
                                    ) : (
                                        <X size={18} className="text-gray-300" />
                                    )}
                                </td>
                                <td className="py-3.5 px-4 text-sm">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => toggleAdminHandler(user)}
                                            className="text-blue-600 hover:text-blue-800 cursor-pointer"
                                            title={user.isAdmin ? 'Remove Admin' : 'Make Admin'}
                                        >
                                            <Edit2 size={17} />
                                        </button>
                                        {!user.isAdmin && (
                                            <button
                                                onClick={() => deleteHandler(user._id)}
                                                className="text-red-500 hover:text-red-700 cursor-pointer"
                                                title="Delete User"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserListPage;
