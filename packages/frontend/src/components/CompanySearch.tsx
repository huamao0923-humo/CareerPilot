// Path: src/components/CompanySearch.tsx
import { useState, useEffect, useRef } from 'react';
import { api } from '../api'; // ✅ 修正：使用具名匯入

// 1. 定義 Company 介面，必須包含 industry
interface Company {
    name: string;
    taxId: string;
    id?: number;
    industry?: string; // ✨ 修正：確保定義了 industry
    source?: 'LOCAL' | 'GOVT'; 
}

interface Props {
    onSelect: (company: Company) => void;
}

export default function CompanySearch({ onSelect }: Props) {
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState<Company[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // 驗證：至少輸入 2 個字
    const isValidSearch = (term: string) => {
        return term && term.trim().length >= 2;
    };

    // 點擊外部關閉選單
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setTimeout(() => setIsOpen(false), 100); 
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // 搜尋邏輯 (防抖動 Debounce)
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (!isValidSearch(searchTerm)) {
                setResults([]);
                setIsOpen(false);
                return;
            }

            setIsLoading(true);
            try {
                // api.get 已經有攔截器會自動帶 Token，這裡可以簡化
                const res = await api.get(`/companies/search?q=${searchTerm}`); 
                
                if (Array.isArray(res.data)) {
                    setResults(res.data);
                    setIsOpen(true);
                } else {
                    setResults([]); 
                    setIsOpen(true);
                }
            } catch (error: any) {
                console.error('Search failed', error);
                setResults([]);
                setIsOpen(true); 
            } finally {
                setIsLoading(false);
            }
        }, 500); 

        return () => clearTimeout(timer);
    }, [searchTerm]);

    // ✨ 修正 2: 明確傳遞 industry
    const handleSelect = (company: Company) => {
        setSearchTerm(company.name); 
        setIsOpen(false);
        
        onSelect({
            id: company.id,
            name: company.name,
            taxId: company.taxId,
            industry: company.industry, // 👈 確保這裡有傳遞！
            source: company.source
        }); 
    };
    
    // ✨ 修正 3: 處理新公司邏輯
    const handleBlur = () => {
        setTimeout(() => {
            // Case A: 搜尋有效但無結果 -> 視為新公司
            if (isValidSearch(searchTerm) && results.length === 0) {
                onSelect({ name: searchTerm, taxId: '', industry: '' }); 
            } 
            // Case B: 搜尋無效 -> 重置
            else if (searchTerm.length === 0 || !isValidSearch(searchTerm)) {
                onSelect({ name: '', taxId: '', industry: '' });
            }
            setIsOpen(false);
        }, 200);
    };

    return (
        <div className="relative w-full" ref={wrapperRef}>
            <div className="relative">
                <span className="absolute left-3 top-3 text-gray-400">🔍</span>
                <input
                    type="text"
                    placeholder="輸入公司全名 (至少 2 個字)"
                    className="w-full p-3 pl-10 border rounded-lg focus:ring-2 focus:ring-indigo-200 outline-none h-[50px]"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        if (!isValidSearch(e.target.value)) {
                             setIsOpen(false);
                        }
                    }}
                    onBlur={handleBlur}
                    onFocus={() => {
                        if (results.length > 0) setIsOpen(true);
                    }}
                />
                {isLoading && (
                    <span className="absolute right-3 top-3 text-gray-400 animate-spin">⌛</span>
                )}
            </div>

            {isOpen && (
                <ul className="absolute z-50 w-full bg-white border rounded-lg shadow-xl mt-1 max-h-60 overflow-y-auto">
                    {results.length > 0 ? (
                        results.map((company, index) => (
                            <li
                                key={`${company.taxId || company.id}-${index}`}
                                onMouseDown={(e) => { 
                                    e.preventDefault(); 
                                    handleSelect(company);
                                }}
                                className="p-3 hover:bg-indigo-50 cursor-pointer border-b last:border-b-0 transition-colors"
                            >
                                <div className="flex justify-between items-center mb-1 min-w-0">
                                    <span className="font-bold text-gray-800 break-all pr-2">{company.name}</span>
                                    {/* 顯示產業標籤 */}
                                    <span className={`text-xs px-2 py-0.5 rounded ${company.industry ? 'bg-indigo-50 text-indigo-600' : 'bg-gray-100 text-gray-400'}`}>
                                        {company.industry || '產業待標記'}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center mt-1">
                                    {company.source === 'LOCAL' ? (
                                        <div className="text-[10px] text-green-600 font-medium bg-green-50 px-1.5 py-0.5 rounded">🏠 已收錄</div>
                                    ) : (
                                        <div className="text-[10px] text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded">
                                            🏛️ 公開資料 <span className="font-bold text-red-600">(+30幣)</span>
                                        </div>
                                    )}
                                    <span className="text-[10px] text-gray-500 font-mono">統編: {company.taxId || 'N/A'}</span>
                                </div>
                            </li>
                        ))
                    ) : (
                        !isLoading && (
                            <li className="p-4 text-center text-gray-500">
                                找不到相關公司，將視為 <span className="font-bold text-indigo-600">新開拓</span> 公司發文<br/>
                                可獲得 <span className="font-bold text-yellow-600">+30 T幣</span> 獎勵！
                            </li>
                        )
                    )}
                </ul>
            )}
        </div>
    );
}