import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Store } from 'lucide-react';

export const SignupChoicePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">Join Kithly</h2>
          <p className="mt-2 text-gray-600">Choose how you want to use the platform</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Buyer Card */}
          <div
            onClick={() => navigate('/signup/buyer')}
            className="bg-white p-8 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all border border-transparent hover:border-blue-500 group"
          >
            <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
              <ShoppingBag className="h-6 w-6 text-blue-600 group-hover:text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Join as Buyer</h3>
            <p className="text-gray-600">
              Discover local shops, order fresh products, and collect with a secure QR code.
            </p>
          </div>

          {/* Merchant Card */}
          <div
            onClick={() => navigate('/signup/merchant')}
            className="bg-white p-8 rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all border border-transparent hover:border-emerald-500 group"
          >
            <div className="h-12 w-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-emerald-600 transition-colors">
              <Store className="h-6 w-6 text-emerald-600 group-hover:text-white" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Become a Merchant</h3>
            <p className="text-gray-600">
              Set up your shop, manage inventory, and scan customer QR codes to fulfill orders.
            </p>
          </div>
        </div>

        <div className="mt-8 text-center text-sm">
          <p className="text-gray-600">
            Already have an account?{' '}
            <span
              onClick={() => navigate('/login')}
              className="font-medium text-blue-600 hover:text-blue-500 cursor-pointer"
            >
              Log in
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};
