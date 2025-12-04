import React from 'react';
import { Plan } from '../types';
import { TrendingUp, CheckCircle, Smartphone } from 'lucide-react';

interface PlanCardProps {
  plan: Plan;
  onSelect: (plan: Plan) => void;
  featured?: boolean;
}

export const PlanCard: React.FC<PlanCardProps> = ({ plan, onSelect, featured }) => {
  const roi = Math.round((plan.dailyReturn / plan.price) * 100);

  return (
    <div className={`relative overflow-hidden rounded-2xl border transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${
      featured 
        ? 'border-togo-yellow bg-gradient-to-b from-white to-yellow-50 shadow-lg scale-105 z-10' 
        : 'border-gray-200 bg-white shadow-sm'
    }`}>
      {featured && (
        <div className="absolute top-0 right-0 bg-togo-yellow text-togo-green text-xs font-bold px-3 py-1 rounded-bl-lg">
          POPULAIRE
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
            <div className="text-sm text-gray-500">Retour Quotidien</div>
          </div>
          <div className="p-2 bg-green-100 rounded-full">
            <TrendingUp className="w-6 h-6 text-togo-green" />
          </div>
        </div>

        <div className="mb-6">
          <span className="text-3xl font-extrabold text-gray-900">{plan.price.toLocaleString()} F</span>
          <span className="text-gray-500 text-sm ml-1">investis</span>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center text-sm text-gray-700">
            <CheckCircle className="w-4 h-4 text-togo-green mr-2" />
            <span className="font-semibold">{plan.dailyReturn.toLocaleString()} F</span>
            <span className="ml-1">chaque jour</span>
          </div>
          <div className="flex items-center text-sm text-gray-700">
            <CheckCircle className="w-4 h-4 text-togo-green mr-2" />
            <span>ROI: <span className="text-togo-green font-bold">{roi}%</span> / jour</span>
          </div>
          <div className="flex items-center text-sm text-gray-700">
            <Smartphone className="w-4 h-4 text-togo-green mr-2" />
            <span>Retrait Mobile Money</span>
          </div>
        </div>

        <button
          onClick={() => onSelect(plan)}
          className={`w-full py-3 rounded-xl font-bold transition-colors ${
            featured
              ? 'bg-togo-green text-white hover:bg-green-800'
              : 'bg-gray-900 text-white hover:bg-gray-800'
          }`}
        >
          Investir Maintenant
        </button>
      </div>
    </div>
  );
};