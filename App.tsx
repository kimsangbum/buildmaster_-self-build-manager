import React, { useState, useEffect } from 'react';
import { ViewState, ConstructionLog } from './types';
import { getLogs, saveLogs } from './services/storageService';
import { isLoggedIn, logout, getCurrentUser } from './services/authService';
import Dashboard from './components/Dashboard';
import EntryForm from './components/EntryForm';
import RecordList from './components/RecordList';
import LoginScreen from './components/LoginScreen';
import { LayoutDashboard, ClipboardList, PlusCircle, Menu, X, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [view, setView] = useState<ViewState>('dashboard');
  const [logs, setLogs] = useState<ConstructionLog[]>([]);
  const [editingLog, setEditingLog] = useState<ConstructionLog | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check auth and Load data on mount
  useEffect(() => {
    if (isLoggedIn()) {
      const user = getCurrentUser();
      setCurrentUser(user);
      if (user) {
        setLogs(getLogs(user));
      }
    }
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (currentUser) {
      saveLogs(currentUser, logs);
    }
  }, [logs, currentUser]);

  const handleLoginSuccess = () => {
    const user = getCurrentUser();
    setCurrentUser(user);
    if (user) {
      setLogs(getLogs(user));
    }
  };

  const handleSaveLog = (log: ConstructionLog) => {
    if (editingLog) {
      // Update existing log
      setLogs(prev => prev.map(item => item.id === log.id ? log : item));
      setEditingLog(null);
    } else {
      // Add new log
      setLogs(prev => [...prev, log]);
    }
    setView('logs');
  };

  const handleEditLog = (log: ConstructionLog) => {
    setEditingLog(log);
    setView('entry');
  };

  const handleDeleteLog = (id: string) => {
    setLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleImportLogs = (importedLogs: ConstructionLog[]) => {
    if (window.confirm('기존 데이터를 덮어쓰고 복원하시겠습니까?')) {
        setLogs(importedLogs);
        alert('데이터가 성공적으로 복원되었습니다.');
    }
  };

  // Reset editing state when switching views manually
  const handleViewChange = (newView: ViewState) => {
    if (newView === 'entry') {
      setEditingLog(null);
    }
    setView(newView);
    setIsMobileMenuOpen(false);
  };

  const NavButton = ({ targetView, icon: Icon, label }: { targetView: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => handleViewChange(targetView)}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors mb-1
        ${view === targetView 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  // If not authenticated, show Login Screen
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      
      {/* Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-white p-4 shrink-0">
        <div className="flex items-center space-x-2 px-4 py-6 mb-4">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center font-bold text-white">B</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight leading-none">BuildMaster</h1>
              <span className="text-xs text-slate-400">User: {currentUser}</span>
            </div>
        </div>
        
        <nav className="flex-1">
          <NavButton targetView="dashboard" icon={LayoutDashboard} label="대시보드" />
          <NavButton targetView="entry" icon={PlusCircle} label="작업 기록하기" />
          <NavButton targetView="logs" icon={ClipboardList} label="작업 일지 내역" />
        </nav>

        <div className="p-4 border-t border-slate-800">
            <button 
                onClick={logout}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 transition-colors text-xs text-slate-300"
            >
                <LogOut className="w-4 h-4" />
                <span>로그아웃</span>
            </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 w-full bg-slate-900 text-white z-50 flex justify-between items-center p-4">
        <div className="flex items-center space-x-2">
            <div className="w-7 h-7 bg-blue-500 rounded flex items-center justify-center font-bold text-sm">B</div>
            <h1 className="font-bold">BuildMaster</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-900 z-40 pt-20 px-4">
           <NavButton targetView="dashboard" icon={LayoutDashboard} label="대시보드" />
           <NavButton targetView="entry" icon={PlusCircle} label="작업 기록하기" />
           <NavButton targetView="logs" icon={ClipboardList} label="작업 일지 내역" />
           <div className="mt-8 pt-4 border-t border-slate-800">
             <div className="text-slate-500 text-xs mb-2 px-4">Logged in as {currentUser}</div>
             <button 
                onClick={logout}
                className="w-full flex items-center space-x-3 px-4 py-3 text-slate-400 hover:text-white"
            >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">로그아웃</span>
            </button>
           </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-4 md:p-8 pt-20 md:pt-8 w-full">
        <div className="max-w-7xl mx-auto h-full">
          {view === 'dashboard' && <Dashboard logs={logs} />}
          {view === 'entry' && (
            <div className="animate-fade-in-up">
              <EntryForm 
                onSave={handleSaveLog} 
                onCancel={() => handleViewChange('dashboard')} 
                initialData={editingLog || undefined}
              />
            </div>
          )}
          {view === 'logs' && (
            <RecordList 
              logs={logs} 
              onDelete={handleDeleteLog} 
              onImport={handleImportLogs} 
              onEdit={handleEditLog}
              currentUser={currentUser}
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
