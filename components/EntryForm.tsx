import React, { useState, useEffect } from 'react';
import { CATEGORIES, generateId, formatCurrency } from '../constants';
import { ConstructionLog, ExpenseCategory } from '../types';
import { Plus, Save, X } from 'lucide-react';

interface EntryFormProps {
  onSave: (log: ConstructionLog) => void;
  onCancel: () => void;
  initialData?: ConstructionLog;
}

const EntryForm: React.FC<EntryFormProps> = ({ onSave, onCancel, initialData }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<ExpenseCategory>(CATEGORIES[0] as ExpenseCategory);
  const [description, setDescription] = useState('');
  const [material, setMaterial] = useState<string>('');
  const [labor, setLabor] = useState<string>('');
  const [equipment, setEquipment] = useState<string>('');
  const [other, setOther] = useState<string>('');
  const [weather, setWeather] = useState('맑음');
  const [workers, setWorkers] = useState<string>('0');

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setCategory(initialData.category);
      setDescription(initialData.description);
      setWeather(initialData.weather || '맑음');
      setWorkers(initialData.workersCount?.toString() || '0');
      setMaterial(initialData.costs.material.toString());
      setLabor(initialData.costs.labor.toString());
      setEquipment(initialData.costs.equipment.toString());
      setOther(initialData.costs.other.toString());
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newLog: ConstructionLog = {
      // If editing, use existing ID. If new, generate ID.
      id: initialData ? initialData.id : generateId(),
      date,
      category,
      description,
      weather,
      workersCount: parseInt(workers) || 0,
      costs: {
        material: parseInt(material) || 0,
        labor: parseInt(labor) || 0,
        equipment: parseInt(equipment) || 0,
        other: parseInt(other) || 0,
      }
    };

    onSave(newLog);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-md border border-slate-200">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          {initialData ? '작업 일지 수정' : '새 작업 일지 기록'}
        </h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">날짜</label>
            <input 
              type="date" 
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">공정 카테고리</label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">작업 내용 상세</label>
          <textarea 
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="예: 1층 바닥 콘크리트 타설, 240-20-15 규격 사용"
            className="w-full rounded-lg border-slate-300 border p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Environment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">날씨</label>
                 <select 
                    value={weather} 
                    onChange={(e) => setWeather(e.target.value)}
                    className="w-full rounded-lg border-slate-300 border p-2.5 outline-none"
                >
                    <option>맑음</option>
                    <option>흐림</option>
                    <option>비</option>
                    <option>눈</option>
                 </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">투입 인원 (명)</label>
                <input 
                    type="number"
                    min="0"
                    value={workers}
                    onChange={(e) => setWorkers(e.target.value)}
                    className="w-full rounded-lg border-slate-300 border p-2.5 outline-none"
                />
            </div>
        </div>

        {/* Costs */}
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <h3 className="text-sm font-semibold text-slate-600 mb-3 flex items-center">
            <Plus className="w-4 h-4 mr-1" />
            비용 입력 (단위: 원)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 mb-1">재료비</label>
              <input 
                type="number" 
                min="0"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="0"
                className="w-full rounded border-slate-300 border p-2 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">노무비(인건비)</label>
              <input 
                type="number" 
                min="0"
                value={labor}
                onChange={(e) => setLabor(e.target.value)}
                placeholder="0"
                className="w-full rounded border-slate-300 border p-2 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">장비대</label>
              <input 
                type="number" 
                min="0"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="0"
                className="w-full rounded border-slate-300 border p-2 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">기타 경비</label>
              <input 
                type="number" 
                min="0"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                placeholder="0"
                className="w-full rounded border-slate-300 border p-2 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="mt-4 text-right text-sm font-bold text-slate-700">
             합계: {formatCurrency(
               (parseInt(material)||0) + (parseInt(labor)||0) + (parseInt(equipment)||0) + (parseInt(other)||0)
             )}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button 
            type="button" 
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg text-slate-600 hover:bg-slate-100 font-medium transition-colors"
          >
            취소
          </button>
          <button 
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium flex items-center shadow-sm transition-all"
          >
            <Save className="w-4 h-4 mr-2" />
            {initialData ? '수정 내용 저장' : '저장하기'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EntryForm;