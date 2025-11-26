import React, { useState } from 'react';
import { ConstructionLog } from '../types';
import { analyzeConstructionData } from '../services/geminiService';
import { Bot, Send, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAdvisorProps {
  logs: ConstructionLog[];
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ logs }) => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setResponse(''); // Clear previous response
    try {
      const result = await analyzeConstructionData(logs, query);
      setResponse(result);
    } catch (e) {
      setResponse("오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col space-y-4">
        <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl p-6 text-white shadow-lg shrink-0">
            <div className="flex items-center mb-2">
                <Bot className="w-6 h-6 mr-2" />
                <h2 className="text-xl font-bold">AI 건축 조언</h2>
            </div>
            <p className="text-indigo-100 opacity-90 text-sm">
                현재까지의 공정 기록과 비용 데이터를 바탕으로 분석해드립니다. 
                "기초 공사 비용이 적절한가요?" 또는 "다음 단계에서 주의할 점은?" 이라고 물어보세요.
            </p>
        </div>

        <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 overflow-y-auto min-h-0">
            {response ? (
                <div className="prose prose-slate max-w-none">
                     <ReactMarkdown>{response}</ReactMarkdown>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                    <Bot className="w-12 h-12 opacity-20" />
                    <p>궁금한 점을 아래에 입력하시면 AI가 답변해드립니다.</p>
                </div>
            )}
        </div>

        <div className="shrink-0 bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex gap-2">
            <input 
                type="text" 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="질문을 입력하세요..."
                className="flex-1 rounded-lg border-slate-300 border p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                disabled={loading}
            />
            <button 
                onClick={handleAsk}
                disabled={loading || !query.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-lg px-6 flex items-center transition-colors"
            >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
        </div>
    </div>
  );
};

export default AIAdvisor;
