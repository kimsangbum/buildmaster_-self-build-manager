import React, { useState } from 'react';
import { Lock, Key, ShieldCheck, ChevronRight } from 'lucide-react';
import { setPassword, verifyPassword, hasPassword } from '../services/authService';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [isSetupMode] = useState(!hasPassword());
  const [password, setInputPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isSetupMode) {
      if (password.length < 4) {
        setError('비밀번호는 4자리 이상이어야 합니다.');
        return;
      }
      if (password !== confirmPassword) {
        setError('비밀번호가 일치하지 않습니다.');
        return;
      }
      setPassword(password);
      onLoginSuccess();
    } else {
      if (verifyPassword(password)) {
        onLoginSuccess();
      } else {
        setError('비밀번호가 올바르지 않습니다.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="p-8 bg-blue-600 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            {isSetupMode ? <ShieldCheck className="w-8 h-8 text-white" /> : <Lock className="w-8 h-8 text-white" />}
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">BuildMaster</h1>
          <p className="text-blue-100 text-sm">
            {isSetupMode ? '나만의 공사 일지 안전하게 보관하기' : '안전한 접근을 위해 잠겨있습니다'}
          </p>
        </div>

        <div className="p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6 text-center">
            {isSetupMode ? '비밀번호 초기 설정' : '비밀번호 입력'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setInputPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                  placeholder={isSetupMode ? "새 비밀번호 (4자리 이상)" : "비밀번호를 입력하세요"}
                  autoFocus
                />
              </div>
            </div>

            {isSetupMode && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-2">Confirm Password</label>
                <div className="relative">
                  <Key className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input 
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                    placeholder="비밀번호 다시 입력"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center font-medium animate-pulse">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-lg shadow-lg flex items-center justify-center transition-all transform hover:scale-[1.02]"
            >
              {isSetupMode ? '설정 완료 및 시작' : '로그인'}
              <ChevronRight className="w-5 h-5 ml-2" />
            </button>
          </form>
        </div>
        <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
          <p className="text-xs text-slate-400">
            데이터는 서버가 아닌 현재 기기에 암호화되어 저장됩니다.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;