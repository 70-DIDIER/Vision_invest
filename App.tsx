import React, { useState, useEffect } from 'react';
import { AppView, User, Transaction, Investment } from './types';
import { INVESTMENT_PLANS, APP_CONFIG } from './constants';
import { Dashboard } from './components/Dashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { PlanCard } from './components/PlanCard';
import { ChevronRight, Star, ShieldCheck, Banknote } from 'lucide-react';

const MOCK_USER: User = {
  id: 'u1',
  name: 'Koffi Mensah',
  phone: '90000000',
  role: 'user',
  balance: 3500, // Starts with sign up bonus logic usually, but giving him start money for demo
  referralCode: 'KOFFI123',
  investments: [],
  joinDate: new Date().toISOString()
};

const ADMIN_USER: User = {
  id: 'a1',
  name: 'Admin TogoRiche',
  phone: '00000000',
  role: 'admin',
  balance: 0,
  referralCode: 'ADMIN',
  investments: [],
  joinDate: new Date().toISOString()
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.LANDING);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // App State (Mock Database)
  const [users, setUsers] = useState<User[]>([MOCK_USER, ADMIN_USER]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Simulation: Add daily earnings every 10 seconds for demo purposes
  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;

    const interval = setInterval(() => {
      const activeInvestments = currentUser.investments;
      if (activeInvestments.length === 0) return;

      let dailyTotal = 0;
      const newInvestments = activeInvestments.map(inv => {
        const plan = INVESTMENT_PLANS.find(p => p.id === inv.planId);
        if (plan) {
           dailyTotal += plan.dailyReturn;
           return { ...inv, totalEarned: inv.totalEarned + plan.dailyReturn };
        }
        return inv;
      });

      if (dailyTotal > 0) {
        // Update user state
        const newTransaction: Transaction = {
          id: Date.now().toString(),
          userId: currentUser.id,
          type: 'earning',
          amount: dailyTotal,
          date: new Date().toISOString(),
          status: 'completed'
        };

        setTransactions(prev => [...prev, newTransaction]);
        
        const updatedUser = {
           ...currentUser,
           balance: currentUser.balance + dailyTotal,
           investments: newInvestments
        };
        
        setCurrentUser(updatedUser);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
      }

    }, 10000); // 10 seconds = 1 day simulation

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleLogin = (isAdmin: boolean = false) => {
    const user = isAdmin ? ADMIN_USER : MOCK_USER;
    // Refresh user from state to get latest balance
    const freshUser = users.find(u => u.id === user.id) || user;
    setCurrentUser(freshUser);
    setCurrentView(isAdmin ? AppView.ADMIN : AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(AppView.LANDING);
  };

  const handleInvest = (planId: number) => {
    if (!currentUser) return;
    const plan = INVESTMENT_PLANS.find(p => p.id === planId);
    if (!plan) return;

    if (currentUser.balance < plan.price) {
      alert("Solde insuffisant ! Veuillez recharger votre compte.");
      return;
    }

    // Process investment
    const newInvestment: Investment = {
      id: Math.random().toString(36).substr(2, 9),
      planId: plan.id,
      startDate: new Date().toISOString(),
      lastClaimDate: new Date().toISOString(),
      totalEarned: 0
    };

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      userId: currentUser.id,
      type: 'investment',
      amount: plan.price,
      date: new Date().toISOString(),
      status: 'completed'
    };

    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance - plan.price,
      investments: [...currentUser.investments, newInvestment]
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setTransactions(prev => [...prev, newTransaction]);
    alert(`Félicitations ! Vous avez activé le ${plan.name}.`);
  };

  const handleDeposit = (amount: number) => {
    if (!currentUser) return;
    
    // Simulate deposit logic
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      userId: currentUser.id,
      type: 'deposit',
      amount: amount,
      date: new Date().toISOString(),
      status: 'completed' // Auto complete for demo
    };

    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance + amount
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setTransactions(prev => [...prev, newTransaction]);
  };

  const handleWithdraw = (amount: number) => {
    if (!currentUser) return;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      userId: currentUser.id,
      type: 'withdrawal',
      amount: amount,
      date: new Date().toISOString(),
      status: 'pending' // Pending for admin approval
    };

    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance - amount
    };
    
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    setTransactions(prev => [...prev, newTransaction]);
  };

  if (currentView === AppView.ADMIN && currentUser?.role === 'admin') {
    return (
      <AdminDashboard 
        users={users} 
        transactions={transactions} 
        plans={INVESTMENT_PLANS} 
        onLogout={handleLogout} 
      />
    );
  }

  if (currentView === AppView.DASHBOARD && currentUser) {
    return (
      <Dashboard 
        user={currentUser} 
        onLogout={handleLogout} 
        onInvest={handleInvest}
        onDeposit={handleDeposit}
        onWithdraw={handleWithdraw}
        transactions={transactions.filter(t => t.userId === currentUser.id)}
      />
    );
  }

  // LANDING PAGE
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 bg-togo-green rounded-lg flex items-center justify-center text-togo-yellow font-bold text-xl">T</div>
               <span className="text-2xl font-black tracking-tight text-togo-green">TOGORICHE</span>
            </div>
            <div className="flex gap-4">
               <button onClick={() => handleLogin(false)} className="text-sm font-medium hover:text-togo-green px-3 py-2">Connexion</button>
               <button onClick={() => handleLogin(false)} className="bg-togo-green text-white px-5 py-2 rounded-full font-bold hover:bg-green-800 transition-colors shadow-lg shadow-green-200">
                  S'inscrire
               </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-green-50 to-white -z-10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-100 text-yellow-800 font-medium text-sm mb-6 animate-fade-in-up">
             <Star className="w-4 h-4 fill-yellow-600 text-yellow-600" />
             <span>Plateforme #1 au Togo 🇹🇬</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight text-gray-900 mb-6">
            Fais travailler ton argent <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-togo-green to-teal-500">depuis ton téléphone</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
             Rejoignez des milliers de Togolais qui génèrent des revenus quotidiens. Démarrez avec seulement <span className="font-bold text-gray-900">3 500 F CFA</span>. Sécurisé, rapide et simple.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
             <button onClick={() => handleLogin(false)} className="px-8 py-4 bg-togo-green text-white rounded-2xl font-bold text-lg hover:bg-green-800 transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-2">
                Commencer Maintenant <ChevronRight />
             </button>
             <button onClick={() => handleLogin(true)} className="px-8 py-4 bg-white text-gray-700 border border-gray-200 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors">
                Admin Demo
             </button>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 bg-white">
         <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100">
               <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-togo-green mb-6"><Banknote /></div>
               <h3 className="text-xl font-bold mb-2">Revenus Quotidiens</h3>
               <p className="text-gray-500">Retirez vos gains chaque jour. Système automatisé 24h/24.</p>
            </div>
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100">
               <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6"><ShieldCheck /></div>
               <h3 className="text-xl font-bold mb-2">100% Sécurisé</h3>
               <p className="text-gray-500">Vos données et transactions sont protégées par un cryptage avancé.</p>
            </div>
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100">
               <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center text-yellow-600 mb-6"><Star /></div>
               <h3 className="text-xl font-bold mb-2">Bonus Généreux</h3>
               <p className="text-gray-500">Bonus d'inscription de 500F et système de parrainage jusqu'à 20%.</p>
            </div>
         </div>
      </section>

      {/* Plans Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Nos Plans d'Investissement</h2>
            <p className="text-gray-400 text-lg">Choisissez le plan qui correspond à votre budget.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {INVESTMENT_PLANS.slice(0, 4).map((plan) => (
              <PlanCard 
                key={plan.id} 
                plan={plan} 
                onSelect={() => handleLogin(false)}
                featured={plan.id === 2}
              />
            ))}
          </div>
          <div className="mt-12 text-center">
             <p className="text-gray-400 mb-4">Et bien plus de plans disponibles...</p>
             <button onClick={() => handleLogin(false)} className="text-togo-yellow font-bold hover:underline flex items-center justify-center gap-1 mx-auto">
                Voir tous les plans <ChevronRight size={16} />
             </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
           <h2 className="text-2xl font-black text-togo-green mb-4">TOGORICHE</h2>
           <p className="text-gray-500 mb-8">Votre partenaire pour la liberté financière au Togo.</p>
           <div className="text-sm text-gray-400">
              &copy; {new Date().getFullYear()} TOGORICHE. Tous droits réservés. Lomé, Togo.
           </div>
        </div>
      </footer>
    </div>
  );
};

export default App;