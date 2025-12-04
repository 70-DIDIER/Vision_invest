import React, { useState, useEffect, useRef } from 'react';
import { User, Plan, Transaction, Investment } from '../types';
import { APP_CONFIG, INVESTMENT_PLANS } from '../constants';
import { getFinancialAdvice } from '../services/geminiService';
import { 
  Wallet, TrendingUp, History, Send, Bot, LogOut, 
  Menu, X, PlusCircle, ArrowDownCircle, ArrowUpCircle, Gift
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  onInvest: (planId: number) => void;
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => void;
  transactions: Transaction[];
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  user, onLogout, onInvest, onDeposit, onWithdraw, transactions 
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'invest' | 'wallet' | 'chat'>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // AI Chat State
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([
    { role: 'ai', text: `Bonjour ${user.name} ! Je suis l'assistant TOGORICHE. Comment puis-je vous aider à investir aujourd'hui ?` }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Forms State
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  // Derived Data
  const dailyIncome = user.investments.reduce((acc, inv) => {
    const plan = INVESTMENT_PLANS.find(p => p.id === inv.planId);
    return acc + (plan?.dailyReturn || 0);
  }, 0);

  const totalInvested = user.investments.reduce((acc, inv) => {
    const plan = INVESTMENT_PLANS.find(p => p.id === inv.planId);
    return acc + (plan?.price || 0);
  }, 0);

  // Chart Data Mockup (Growth simulation)
  const chartData = transactions
    .filter(t => t.type === 'earning' || t.type === 'bonus')
    .slice(-7)
    .map((t, index) => ({
      name: `J-${7-index}`,
      gain: t.amount
    }));

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, activeTab]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMsg = inputMessage;
    setInputMessage('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    const context = `L'utilisateur a un solde de ${user.balance} FCFA, un revenu journalier de ${dailyIncome} FCFA et ${user.investments.length} investissements actifs.`;
    const aiResponse = await getFinancialAdvice(userMsg, context);

    setIsTyping(false);
    setChatMessages(prev => [...prev, { role: 'ai', text: aiResponse }]);
  };

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(depositAmount);
    if (amount >= APP_CONFIG.minDeposit) {
      onDeposit(amount);
      setDepositAmount('');
      alert("Demande de dépôt initiée via T-Money/Flooz. (Simulation)");
    } else {
      alert(`Minimum de dépôt : ${APP_CONFIG.minDeposit} F`);
    }
  };

  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(withdrawAmount);
    if (amount >= APP_CONFIG.minWithdraw) {
      if (amount > user.balance) {
         alert("Solde insuffisant.");
         return;
      }
      onWithdraw(amount);
      setWithdrawAmount('');
      alert("Demande de retrait envoyée.");
    } else {
      alert(`Minimum de retrait : ${APP_CONFIG.minWithdraw} F`);
    }
  };

  const SidebarItem = ({ id, icon: Icon, label }: { id: typeof activeTab, icon: any, label: string }) => (
    <button 
      onClick={() => { setActiveTab(id); setIsSidebarOpen(false); }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
        activeTab === id 
        ? 'bg-togo-green text-white shadow-md' 
        : 'text-gray-600 hover:bg-green-50'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:relative z-30 w-64 h-screen bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="p-6">
          <h2 className="text-2xl font-black text-togo-green tracking-tight">TOGORICHE</h2>
          <p className="text-xs text-gray-500 mt-1">Investissement 100% Togolais</p>
        </div>
        
        <nav className="px-4 space-y-2 mt-4">
          <SidebarItem id="overview" icon={TrendingUp} label="Tableau de bord" />
          <SidebarItem id="invest" icon={PlusCircle} label="Nouveaux Plans" />
          <SidebarItem id="wallet" icon={Wallet} label="Portefeuille" />
          <SidebarItem id="chat" icon={Bot} label="Conseiller IA" />
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-4 border-t border-gray-100">
           <div className="bg-gradient-to-r from-togo-yellow to-yellow-400 p-4 rounded-xl mb-4 text-togo-green">
              <div className="flex items-center gap-2 mb-1">
                 <Gift size={16} />
                 <span className="font-bold text-xs">CADEAU DU JOUR</span>
              </div>
              <p className="text-xs opacity-90">Code dispo à 17h00 !</p>
           </div>
           <button onClick={onLogout} className="flex items-center space-x-2 text-red-600 font-medium hover:text-red-800 w-full px-2">
             <LogOut size={18} />
             <span>Déconnexion</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen">
        {/* Header Mobile */}
        <header className="md:hidden bg-white p-4 flex justify-between items-center border-b sticky top-0 z-10">
          <h1 className="font-bold text-togo-green">TOGORICHE</h1>
          <button onClick={() => setIsSidebarOpen(true)}>
            <Menu className="text-gray-700" />
          </button>
        </header>

        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          
          {/* USER WELCOME HEADER */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
             <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Salut, {user.name} 👋</h1>
                <p className="text-gray-500">Faisons fructifier votre argent aujourd'hui.</p>
             </div>
             <div className="bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-600">Serveur: En ligne</span>
             </div>
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-togo-green to-emerald-800 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-white/10 rounded-lg"><Wallet className="w-6 h-6" /></div>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded">Solde Actuel</span>
                  </div>
                  <div className="text-3xl font-bold mb-1">{user.balance.toLocaleString()} F</div>
                  <div className="text-green-200 text-sm">Disponible pour retrait</div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                   <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-blue-50 rounded-lg"><TrendingUp className="w-6 h-6 text-blue-600" /></div>
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Revenu/Jour</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">{dailyIncome.toLocaleString()} F</div>
                  <div className="text-gray-500 text-sm">Gains automatiques</div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                   <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-yellow-50 rounded-lg"><History className="w-6 h-6 text-yellow-600" /></div>
                    <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Total Investi</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">{totalInvested.toLocaleString()} F</div>
                  <div className="text-gray-500 text-sm">{user.investments.length} plans actifs</div>
                </div>
              </div>

              {/* Chart */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 mb-6">Évolution de vos gains</h3>
                <div className="h-64">
                   <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData.length > 0 ? chartData : [{name: 'J-1', gain: 0}]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9CA3AF'}} />
                        <RechartsTooltip 
                           contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        />
                        <Line type="monotone" dataKey="gain" stroke="#006a4e" strokeWidth={3} dot={{r: 4, fill: '#006a4e'}} activeDot={{r: 6}} />
                      </LineChart>
                   </ResponsiveContainer>
                </div>
              </div>

              {/* Active Plans List */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Vos Plans Actifs</h3>
                <div className="grid gap-4">
                  {user.investments.map(inv => {
                    const plan = INVESTMENT_PLANS.find(p => p.id === inv.planId);
                    return (
                      <div key={inv.id} className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center shadow-sm">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-togo-green font-bold">
                             {plan?.name.charAt(0)}
                           </div>
                           <div>
                             <h4 className="font-bold text-gray-900">{plan?.name}</h4>
                             <p className="text-sm text-gray-500">Activé le: {new Date(inv.startDate).toLocaleDateString()}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <div className="font-bold text-togo-green">+{plan?.dailyReturn.toLocaleString()} F/j</div>
                           <div className="text-xs text-gray-400">Total gagné: {inv.totalEarned.toLocaleString()} F</div>
                        </div>
                      </div>
                    )
                  })}
                  {user.investments.length === 0 && (
                     <div className="text-center p-8 bg-white rounded-xl border border-dashed border-gray-300">
                        <p className="text-gray-500 mb-2">Aucun investissement actif.</p>
                        <button onClick={() => setActiveTab('invest')} className="text-togo-green font-medium hover:underline">Commencer à investir</button>
                     </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* INVEST TAB */}
          {activeTab === 'invest' && (
            <div className="space-y-6">
               <h2 className="text-xl font-bold text-gray-900">Choisir un plan d'investissement</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {INVESTMENT_PLANS.map(plan => (
                    <div key={plan.id} className="relative group bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:border-togo-green">
                       {plan.id === 4 && <div className="absolute top-4 right-4 bg-togo-yellow text-xs font-bold px-2 py-1 rounded text-togo-green">POPULAIRE</div>}
                       <h3 className="text-lg font-bold text-gray-900 mb-1">{plan.name}</h3>
                       <div className="text-3xl font-black text-togo-green mb-4">{plan.price.toLocaleString()} F</div>
                       
                       <ul className="space-y-3 mb-6">
                          <li className="flex items-center text-sm text-gray-600">
                             <TrendingUp size={16} className="mr-2 text-green-500" />
                             Gain journalier: <span className="font-bold text-gray-900 ml-1">{plan.dailyReturn.toLocaleString()} F</span>
                          </li>
                          <li className="flex items-center text-sm text-gray-600">
                             <History size={16} className="mr-2 text-blue-500" />
                             Durée: <span className="font-bold text-gray-900 ml-1">Illimité</span>
                          </li>
                       </ul>

                       <button 
                          onClick={() => onInvest(plan.id)}
                          className="w-full py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-togo-green transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={user.balance < plan.price}
                       >
                          {user.balance < plan.price ? `Solde insuffisant` : 'Activer ce plan'}
                       </button>
                    </div>
                  ))}
               </div>
            </div>
          )}

          {/* WALLET TAB */}
          {activeTab === 'wallet' && (
             <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {/* Deposit */}
                   <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                         <div className="p-3 bg-green-100 rounded-full text-togo-green"><ArrowDownCircle /></div>
                         <h3 className="text-lg font-bold">Recharger le compte</h3>
                      </div>
                      <form onSubmit={handleDepositSubmit} className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Montant (Min {APP_CONFIG.minDeposit} F)</label>
                            <input 
                              type="number" 
                              value={depositAmount}
                              onChange={(e) => setDepositAmount(e.target.value)}
                              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-togo-green focus:outline-none"
                              placeholder="3000"
                              min={APP_CONFIG.minDeposit}
                            />
                         </div>
                         <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-600">
                            <p className="mb-2 font-medium">Moyens de paiement acceptés :</p>
                            <div className="flex gap-4">
                               <span className="font-bold text-yellow-600">T-Money</span>
                               <span className="font-bold text-blue-600">Flooz</span>
                            </div>
                         </div>
                         <button type="submit" className="w-full py-3 bg-togo-green text-white font-bold rounded-xl hover:bg-green-800 transition-colors">
                            Procéder au paiement
                         </button>
                      </form>
                   </div>

                   {/* Withdraw */}
                   <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-3 mb-6">
                         <div className="p-3 bg-red-100 rounded-full text-red-600"><ArrowUpCircle /></div>
                         <h3 className="text-lg font-bold">Effectuer un retrait</h3>
                      </div>
                      <form onSubmit={handleWithdrawSubmit} className="space-y-4">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Montant (Min {APP_CONFIG.minWithdraw} F)</label>
                            <input 
                              type="number" 
                              value={withdrawAmount}
                              onChange={(e) => setWithdrawAmount(e.target.value)}
                              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-togo-green focus:outline-none"
                              placeholder="1000"
                              min={APP_CONFIG.minWithdraw}
                            />
                         </div>
                         <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-600 space-y-1">
                            <div className="flex justify-between">
                               <span>Solde disponible:</span>
                               <span className="font-bold">{user.balance} F</span>
                            </div>
                            <div className="flex justify-between text-red-500">
                               <span>Frais ({APP_CONFIG.withdrawFeePercent}%):</span>
                               <span>-{(parseInt(withdrawAmount || '0') * APP_CONFIG.withdrawFeePercent / 100).toFixed(0)} F</span>
                            </div>
                         </div>
                         <button type="submit" className="w-full py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors">
                            Demander le retrait
                         </button>
                      </form>
                   </div>
                </div>

                {/* Transaction History */}
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
                   <div className="p-6 border-b border-gray-100 bg-gray-50">
                      <h3 className="font-bold text-gray-900">Historique des transactions</h3>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                         <thead className="bg-white text-gray-500 border-b border-gray-100">
                            <tr>
                               <th className="px-6 py-4 font-medium">Date</th>
                               <th className="px-6 py-4 font-medium">Type</th>
                               <th className="px-6 py-4 font-medium">Montant</th>
                               <th className="px-6 py-4 font-medium">Statut</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-gray-100">
                            {transactions.length === 0 ? (
                               <tr><td colSpan={4} className="p-8 text-center text-gray-500">Aucune transaction récente</td></tr>
                            ) : (
                               transactions.slice().reverse().map(t => (
                                  <tr key={t.id} className="hover:bg-gray-50">
                                     <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                                     <td className="px-6 py-4 capitalize">{t.type === 'earning' ? 'Gain Journalier' : t.type}</td>
                                     <td className={`px-6 py-4 font-bold ${
                                        t.type === 'withdrawal' || t.type === 'investment' ? 'text-red-600' : 'text-green-600'
                                     }`}>
                                        {t.type === 'withdrawal' || t.type === 'investment' ? '-' : '+'}{t.amount} F
                                     </td>
                                     <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                                           t.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                           {t.status === 'completed' ? 'Succès' : 'En attente'}
                                        </span>
                                     </td>
                                  </tr>
                               ))
                            )}
                         </tbody>
                      </table>
                   </div>
                </div>
             </div>
          )}

          {/* CHAT TAB */}
          {activeTab === 'chat' && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm h-[600px] flex flex-col">
               <div className="p-4 border-b border-gray-200 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-togo-green to-teal-600 flex items-center justify-center text-white">
                     <Bot size={20} />
                  </div>
                  <div>
                     <h3 className="font-bold text-gray-900">Conseiller TogoRiche</h3>
                     <div className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span className="text-xs text-gray-500">IA Connectée</span>
                     </div>
                  </div>
               </div>
               
               <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {chatMessages.map((msg, idx) => (
                     <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                           msg.role === 'user' 
                           ? 'bg-togo-green text-white rounded-tr-none' 
                           : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
                        }`}>
                           {msg.text}
                        </div>
                     </div>
                  ))}
                  {isTyping && (
                     <div className="flex justify-start">
                        <div className="bg-white border border-gray-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-1">
                           <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                           <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                           <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                        </div>
                     </div>
                  )}
                  <div ref={chatEndRef} />
               </div>

               <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex gap-2">
                     <input 
                        type="text" 
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Posez une question sur les plans..."
                        className="flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-togo-green focus:outline-none"
                     />
                     <button 
                        onClick={handleSendMessage}
                        disabled={isTyping || !inputMessage.trim()}
                        className="bg-togo-green text-white p-3 rounded-xl hover:bg-green-800 disabled:opacity-50 transition-colors"
                     >
                        <Send size={20} />
                     </button>
                  </div>
               </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};