import React from 'react';
import { User, Transaction, Plan } from '../types';
import { BarChart, Users, DollarSign, Activity } from 'lucide-react';
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AdminDashboardProps {
  users: User[];
  transactions: Transaction[];
  plans: Plan[];
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, transactions, plans, onLogout }) => {
  const totalUsers = users.length;
  const totalDeposits = transactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalWithdrawals = transactions
    .filter(t => t.type === 'withdrawal' && t.status === 'completed')
    .reduce((acc, t) => acc + t.amount, 0);
  
  const pendingWithdrawals = transactions.filter(t => t.type === 'withdrawal' && t.status === 'pending');

  const chartData = [
    { name: 'Dépôts', amount: totalDeposits },
    { name: 'Retraits', amount: totalWithdrawals },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="bg-red-600 p-1.5 rounded-lg">
            <Activity className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">TOGORICHE <span className="text-red-600">ADMIN</span></h1>
        </div>
        <button onClick={onLogout} className="text-sm font-medium text-red-600 hover:text-red-800">
          Déconnexion
        </button>
      </header>

      <main className="flex-1 p-6 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Utilisateurs Total</h3>
              <Users className="text-blue-500 w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalUsers}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Dépôts Validés</h3>
              <DollarSign className="text-green-500 w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalDeposits.toLocaleString()} F</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 font-medium">Retraits Payés</h3>
              <DollarSign className="text-red-500 w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalWithdrawals.toLocaleString()} F</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Flux Financier</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <ReBarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="amount" fill="#006a4e" />
                </ReBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Demandes de Retrait (En attente)</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                  <tr>
                    <th className="px-4 py-3">Utilisateur</th>
                    <th className="px-4 py-3">Montant</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingWithdrawals.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-3 text-center text-gray-500">Aucune demande en attente</td>
                    </tr>
                  ) : (
                    pendingWithdrawals.map(t => (
                      <tr key={t.id} className="border-b">
                        <td className="px-4 py-3 font-medium">{users.find(u => u.id === t.userId)?.name || t.userId}</td>
                        <td className="px-4 py-3 font-bold text-togo-green">{t.amount.toLocaleString()} F</td>
                        <td className="px-4 py-3">{new Date(t.date).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <button className="px-3 py-1 bg-togo-green text-white rounded hover:bg-green-700">Payer</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};