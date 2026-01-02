import React, { useState, useRef } from 'react';
import { ConstructionLog } from '../types';
import { formatCurrency } from '../constants';
import { 
  uploadToCloud, downloadFromCloud, 
  uploadToHomeServer, downloadFromHomeServer, checkServerStatus 
} from '../services/storageService';
import { Trash2, Search, Download, Upload, Pencil, Cloud, Loader2, Server, Wifi, WifiOff, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface RecordListProps {
  logs: ConstructionLog[];
  onDelete: (id: string) => void;
  onImport: (logs: ConstructionLog[]) => void;
  onEdit: (log: ConstructionLog) => void;
  currentUser: string;
}

const RecordList: React.FC<RecordListProps> = ({ logs, onDelete, onImport, onEdit, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSync, setShowSync] = useState(false);
  const [syncMode, setSyncMode] = useState<'cloud' | 'server'>('server'); // Default to home server
  
  // Cloud State
  const [syncKey, setSyncKey] = useState('');
  const [binId, setBinId] = useState('');
  
  // Server State
  const [serverStatus, setServerStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');
  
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
    link.download = `buildmaster_backup_${currentUser}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExcelExport = () => {
    if (filteredLogs.length === 0) {
      alert('내보낼 데이터가 없습니다.');
      return;
    }

    // Prepare data for Excel
    const excelData = filteredLogs.map(log => {
      const totalCost = log.costs.material + log.costs.labor + log.costs.equipment + log.costs.other;
      return {
        '날짜': log.date,
        '공정 카테고리': log.category,
        '작업 내용': log.description,
        '재료비': log.costs.material,
        '노무비': log.costs.labor,
        '장비비': log.costs.equipment,
        '기타경비': log.costs.other,
        '총 합계': totalCost,
        '투입 인원': log.workersCount,
        '날씨': log.weather
      };
    });

    // Create workbook and worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "공사일지");

    // Adjust column widths (approximate)
    const wscols = [
      { wch: 12 }, // Date
      { wch: 15 }, // Category
      { wch: 40 }, // Description
      { wch: 10 }, // Material
      { wch: 10 }, // Labor
      { wch: 10 }, // Equipment
      { wch: 10 }, // Other
      { wch: 12 }, // Total
      { wch: 8 },  // Workers
      { wch: 8 },  // Weather
    ];
    worksheet['!cols'] = wscols;

    // Download file
    const fileName = `공사일지_${currentUser}_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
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

  // --- Cloud Handlers ---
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

  // --- Server Handlers ---
  const checkServer = async () => {
    setServerStatus('unknown');
    const isOnline = await checkServerStatus();
    setServerStatus(isOnline ? 'online' : 'offline');
  };

  const handleServerUpload = async () => {
    setIsSyncing(true);
    const success = await uploadToHomeServer(currentUser, logs);
    setIsSyncing(false);
    if (success) {
        alert('홈 서버에 성공적으로 저장되었습니다.');
        setServerStatus('online');
    } else {
        alert('저장에 실패했습니다. 서버가 켜져있는지 확인해주세요.');
        setServerStatus('offline');
    }
  };

  const handleServerDownload = async () => {
    setIsSyncing(true);
    const data = await downloadFromHomeServer(currentUser);
    setIsSyncing(false);
    if (data) {
        onImport(data);
        setServerStatus('online');
    } else {
        alert('데이터를 불러오는데 실패했습니다. 서버 상태를 확인해주세요.');
        setServerStatus('offline');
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
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${showSync ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                title="데이터 동기화 (서버/클라우드)"
            >
                <Server className="w-4 h-4 mr-2" />
                동기화
            </button>
            <button 
                onClick={handleExcelExport}
                className="flex items-center px-3 py-2 bg-green-100 hover:bg-green-200 text-green-800 rounded-lg text-sm font-medium transition-colors"
                title="엑셀 파일로 저장"
            >
                <FileSpreadsheet className="w-4 h-4 mr-2" />
                엑셀 저장
            </button>
            <button 
                onClick={handleExport}
                className="flex items-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                title="PC에 백업 파일(JSON)로 저장"
            >
                <Download className="w-4 h-4 mr-2" />
                백업
            </button>
            <button 
                onClick={handleImportClick}
                className="flex items-center px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                title="PC 백업 파일 불러오기"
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
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden animate-fade-in shadow-md">
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setSyncMode('server')}
                    className={`flex-1 py-3 text-sm font-medium flex items-center justify-center ${syncMode === 'server' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                    <Server className="w-4 h-4 mr-2" /> 홈 서버 (내 컴퓨터)
                </button>
                <button 
                    onClick={() => setSyncMode('cloud')}
                    className={`flex-1 py-3 text-sm font-medium flex items-center justify-center ${syncMode === 'cloud' ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                    <Cloud className="w-4 h-4 mr-2" /> 클라우드 (JSONBin)
                </button>
            </div>

            <div className="p-5">
                {syncMode === 'server' ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-600">
                                내 컴퓨터에서 실행 중인 <b>server.py</b>에 데이터를 저장합니다.
                                <br/>
                                <span className="text-xs text-slate-400">주소: http://localhost:5000</span>
                            </p>
                            <div className="flex items-center space-x-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded ${
                                    serverStatus === 'online' ? 'bg-green-100 text-green-700' : 
                                    serverStatus === 'offline' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                                }`}>
                                    {serverStatus === 'online' ? '연결됨' : serverStatus === 'offline' ? '연결 안됨' : '상태 미확인'}
                                </span>
                                <button onClick={checkServer} className="p-1.5 bg-slate-100 rounded hover:bg-slate-200" title="연결 확인">
                                    <Wifi className="w-4 h-4 text-slate-600" />
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                             <button 
                                onClick={handleServerUpload}
                                disabled={isSyncing}
                                className="flex-1 px-4 py-2.5 bg-slate-800 text-white rounded-lg text-sm hover:bg-slate-900 disabled:bg-slate-400 flex justify-center items-center font-medium"
                            >
                                {isSyncing ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Upload className="w-4 h-4 mr-2"/>}
                                서버에 저장 (Upload)
                            </button>
                            <button 
                                onClick={handleServerDownload}
                                disabled={isSyncing}
                                className="flex-1 px-4 py-2.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 disabled:bg-slate-100 flex justify-center items-center font-medium"
                            >
                                {isSyncing ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Download className="w-4 h-4 mr-2"/>}
                                서버에서 불러오기 (Download)
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            JSONBin.io 서비스를 이용하여 외부 인터넷 공간에 저장합니다. (API Key 필요)
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input 
                                type="text" 
                                placeholder="Master API Key"
                                value={syncKey}
                                onChange={(e) => setSyncKey(e.target.value)}
                                className="flex-1 rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input 
                                type="text" 
                                placeholder="Bin ID"
                                value={binId}
                                onChange={(e) => setBinId(e.target.value)}
                                className="flex-1 rounded-lg border border-slate-300 p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <button 
                                onClick={handleCloudUpload}
                                disabled={isSyncing}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:bg-blue-300"
                            >
                                {isSyncing ? <Loader2 className="w-4 h-4 animate-spin"/> : '업로드'}
                            </button>
                            <button 
                                onClick={handleCloudDownload}
                                disabled={isSyncing}
                                className="flex-1 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50 disabled:bg-slate-100"
                            >
                                {isSyncing ? <Loader2 className="w-4 h-4 animate-spin"/> : '다운로드'}
                            </button>
                        </div>
                    </div>
                )}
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