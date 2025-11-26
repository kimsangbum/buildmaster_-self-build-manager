import React, { useState, useRef } from 'react';
import { ConstructionLog } from '../types';
import { formatCurrency } from '../constants';
import { uploadToCloud, downloadFromCloud } from '../services/storageService';
import { Trash2, Search, Download, Upload, Pencil, Cloud, Loader2 } from 'lucide-react';

interface RecordListProps {
  logs: ConstructionLog[];
  onDelete: (id: string) => void;
  onImport: (logs: ConstructionLog[]) => void;
  onEdit: (log: ConstructionLog) => void;
}

const RecordList: React.FC<RecordListProps> = ({ logs, onDelete, onImport, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSync, setShowSync] = useState(false);
  const [syncKey, setSyncKey] = useState('');
  const [binId, setBinId] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Filter and sort logs (Chronological order)
  const filteredLogs = logs.filter(log => 
    log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.category.includes(searchTerm) ||
    log.date.includes(searchTerm)
  ).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const handleExport = () => {
    const dataStr = JSON.stringify(logs, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `buildmaster_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const result = event.target?.result as string;
        const importedData = JSON.parse(result);
        if (Array.isArray(importedData)) {
          onImport(importedData);
        } else {
          alert('올바른 데이터 형식이 아닙니다 (배열 형식이 아닙니다).');
        }
      } catch (error) {
        console.error(error);
        alert('파일을 읽는 중 오류가 발생했습니다. 올바른 JSON 파일인지 확인해주세요.');
      }
    };
    reader.readAsText(file);
  };

  const handleCloudUpload = async () => {
    if (!syncKey || !binId) {
        alert('API Key와 Bin ID를 입력해주세요.');
        return;
    }
    setIsSyncing(true);
    const success = await uploadToCloud(syncKey, binId, logs);
    setIsSyncing(false);
    if (success) alert('클라우드에 성공적으로 저장되었습니다.');
    else alert('저장에 실패했습니다. 키를 확인해주세요.');
  };

  const handleCloudDownload = async () => {
    if (!syncKey || !binId) {
        alert('API Key와 Bin ID를 입력해주세요.');
        return;
    }
    setIsSyncing(true);
    const data = await downloadFromCloud(syncKey, binId);
    setIsSyncing(false);
    if (data) {
        onImport(data);
    } else {
        alert('데이터를 불러오는데 실패했습니다.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">작업 일지 내역</h2>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full xl:w-auto">
          <div className="flex gap-2">
            <button 
                onClick={() => setShowSync(!showSync)}
                className="flex items-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                title="클라우드 동기화"
            >
                <Cloud className="w-4 h-4 mr-2" />
                동기화
            </button>
            <button 
                onClick={handleExport}
                className="flex items-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                title="데이터 백업 저장"
            >
                <Download className="w-4 h-4 mr-2" />
                백업
            </button>
            <button 
                onClick={handleImportClick}
                className="flex items-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                title="데이터 복원"
            >
                <Upload className="w-4 h-4 mr-2" />
                복원
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json" 
                onChange={handleFileChange}
            />
          </div>

          <div className="relative flex-1 sm:w-64">
            <input 
              type="text" 
              placeholder="내용, 날짜, 공정 검색..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>
        </div>
      </div>

      {showSync && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 animate-fade-in">
            <h3 className="text-sm font-bold text-slate-700 mb-2 flex items-center">
                <Cloud className="w-4 h-4 mr-1 text-blue-500" /> 클라우드 데이터 공유 (JSONBin)
            </h3>
            <p className="text-xs text-slate-500 mb-3">
                서로 다른 기기에서 데이터를 공유하려면 JSONBin.io의 API Key와 Bin ID가 필요합니다. 
                (설정 시 무료로 데이터 공유 가능)
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
                <input 
                    type="text" 
                    placeholder="Master API Key"
                    value={syncKey}
                    onChange={(e) => setSyncKey(e.target.value)}
                    className="flex-1 rounded border border-slate-300 p-2 text-sm outline-none"
                />
                <input 
                    type="text" 
                    placeholder="Bin ID"
                    value={binId}
                    onChange={(e) => setBinId(e.target.value)}
                    className="flex-1 rounded border border-slate-300 p-2 text-sm outline-none"
                />
                <button 
                    onClick={handleCloudUpload}
                    disabled={isSyncing}
                    className="px-4 py-2 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:bg-blue-300"
                >
                    {isSyncing ? <Loader2 className="w-4 h-4 animate-spin"/> : '업로드'}
                </button>
                <button 
                    onClick={handleCloudDownload}
                    disabled={isSyncing}
                    className="px-4 py-2 bg-slate-600 text-white rounded text-sm hover:bg-slate-700 disabled:bg-slate-300"
                >
                    {isSyncing ? <Loader2 className="w-4 h-4 animate-spin"/> : '다운로드'}
                </button>
            </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">날짜</th>
                <th className="px-6 py-4">공정</th>
                <th className="px-6 py-4 w-1/3">내용</th>
                <th className="px-6 py-4 text-right">총 비용</th>
                <th className="px-6 py-4 text-center">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.length > 0 ? (
                filteredLogs.map(log => {
                  const total = log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other;
                  return (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-slate-600 whitespace-nowrap">{log.date}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {log.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-800">
                        <div className="font-medium">{log.description}</div>
                        <div className="text-xs text-slate-500 mt-1">
                          인원: {log.workersCount}명 | 날씨: {log.weather}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-slate-700">
                        {formatCurrency(total)}
                        <div className="text-xs font-normal text-slate-400">
                          (재: {formatCurrency(log.costs.material)})
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                            <button 
                            onClick={() => onEdit(log)}
                            className="text-slate-400 hover:text-blue-500 transition-colors p-1"
                            title="수정"
                            >
                            <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                            onClick={() => {
                                if(window.confirm('정말 이 기록을 삭제하시겠습니까?')) {
                                    onDelete(log.id);
                                }
                            }}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1"
                            title="삭제"
                            >
                            <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    기록된 데이터가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RecordList;