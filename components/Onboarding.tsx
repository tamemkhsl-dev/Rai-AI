
import React, { useState } from 'react';
import { Logo } from './Logo';

interface OnboardingProps {
  onLogin: (name: string, gender: string, email: string) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && gender && email.trim()) {
      onLogin(name, gender, email);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#12221c] to-[#1a382c] p-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-green-900 bg-opacity-40 rounded-2xl shadow-2xl border border-green-700/50 backdrop-blur-sm">
        <div className="text-center">
            <Logo className="justify-center mb-6" />
            <h2 className="mt-6 text-2xl font-extrabold text-green-200">
                مرحبًا بك في مساعدك الشخصي
            </h2>
            <p className="mt-2 text-sm text-green-400">
                سجل دخولك لحفظ مشاريعك ومحادثاتك
            </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="name" className="sr-only">اسمك</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-green-700 bg-green-900/50 placeholder-green-400/70 text-green-200 rounded-t-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="اسمك (Display Name)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="email" className="sr-only">البريد الإلكتروني</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-green-700 bg-green-900/50 placeholder-green-400/70 text-green-200 focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                placeholder="البريد الإلكتروني (لحفظ البيانات)"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="gender" className="sr-only">جنسيتك</label>
              <select
                id="gender"
                name="gender"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-green-700 bg-green-900/50 text-green-200/80 rounded-b-md focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="" disabled>جنسيتك</option>
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
                <option value="other">أخرى</option>
              </select>
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-green-900 focus:ring-green-500 transition-colors duration-300 disabled:opacity-50"
              disabled={!name.trim() || !gender || !email.trim()}
            >
              تسجيل الدخول / استعادة البيانات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};