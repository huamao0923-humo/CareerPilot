// Path: src/pages/SalaryRankPage/components/TaiwanMap3D.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// @ts-ignore (忽略這裡的檢查，因為我們已經在 declarations.d.ts 宣告過了，但有時編輯器反應慢)
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';

import taiwanGeoUrl from '../../../assets/taiwan-counties.json';

export interface MapData {
  name: string;
  avgSalary: number;    
  avgSalaryRaw: number; 
  companyCount: number; 
  realPostCount: number;
  dominantIndustry: string;
  sourceType: 'GOV' | 'PLATFORM';
}

interface Props {
  data: MapData[];
}

const TaiwanMap3D = ({ data }: Props) => {
  const navigate = useNavigate();
  const [tooltipContent, setTooltipContent] = useState<MapData | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const colorScale = scaleLinear<string>()
    .domain([500, 800, 1200]) 
    .range(["#bae6fd", "#6366f1", "#f43f5e"]);

  const handleCityClick = (cityName: string) => {
    navigate(`/posts?city=${encodeURIComponent(cityName)}`);
  };

  return (
    <div className="relative w-full h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-50 to-white rounded-3xl border border-gray-100 shadow-xl group">
      
      {/* 標題區 */}
      <div className="absolute top-6 left-6 z-20 pointer-events-none select-none">
        <div className="flex items-center gap-2">
           <span className="text-3xl">🗺️</span>
           <div>
             <h3 className="text-xl font-black text-gray-800">台灣職場戰情室</h3>
             <p className="text-xs text-gray-500 font-medium">即時透視全台薪資熱點</p>
           </div>
        </div>
        
        <div className="mt-4 bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-white shadow-sm inline-block">
          <div className="flex justify-between text-[10px] font-bold text-gray-400 mb-1">
            <span>50萬</span>
            <span>年薪熱度</span>
            <span>120萬+</span>
          </div>
          <div className="w-40 h-2 rounded-full bg-gradient-to-r from-[#bae6fd] via-[#6366f1] to-[#f43f5e]"></div>
        </div>
      </div>

      {/* 地圖主體 */}
      <div 
        className="w-full h-full transition-transform duration-1000 ease-out"
        style={{
          transform: 'perspective(1000px) rotateX(40deg) rotateZ(-2deg) scale(1.4) translateY(-30px)',
          filter: 'drop-shadow(0px 25px 25px rgba(0,0,0,0.15))'
        }}
      >
        <ComposableMap 
          projection="geoMercator"
          projectionConfig={{
            center: [121, 23.6],
            scale: 7000 
          }}
          className="w-full h-full"
        >
          {/* ✅ 這裡加上型別定義：{ geographies }: { geographies: any[] } */}
          <Geographies geography={taiwanGeoUrl}>
            {({ geographies }: { geographies: any[] }) =>
              geographies.map((geo: any) => {
                const geoName = geo.properties.NAME_2 || geo.properties.name || ""; 
                
                const cur = data.find(s => {
                    const cleanGeo = geoName.replace('台', '臺');
                    const cleanData = s.name.replace('台', '臺');
                    return cleanGeo.includes(cleanData) || cleanData.includes(cleanGeo);
                });

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => { if (cur) setTooltipContent(cur); }}
                    // ✅ 這裡加上 React.MouseEvent 型別
                    onMouseMove={(e: React.MouseEvent) => { setMousePos({ x: e.clientX, y: e.clientY }); }}
                    onMouseLeave={() => { setTooltipContent(null); }}
                    onClick={() => { if (cur) handleCityClick(cur.name); }}
                    style={{
                      default: {
                        fill: cur ? colorScale(cur.avgSalary) : "#e2e8f0",
                        stroke: "#ffffff",
                        strokeWidth: 1,
                        outline: "none",
                        transition: "all 0.3s ease"
                      },
                      hover: {
                        fill: "#fbbf24",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                        outline: "none",
                        transform: "translateY(-6px) scale(1.01)",
                        filter: "drop-shadow(0 10px 10px rgba(251, 191, 36, 0.4))", 
                        zIndex: 50,
                        cursor: "pointer"
                      },
                      pressed: {
                        fill: "#f59e0b",
                        outline: "none",
                        transform: "translateY(-2px)"
                      }
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      {/* Tooltip */}
      {tooltipContent && (
        <div 
          className="fixed z-50 pointer-events-none transition-opacity duration-200"
          style={{ 
            top: mousePos.y - 150, 
            left: mousePos.x - 100 
          }}
        >
          <div className="bg-gray-900/95 backdrop-blur-md text-white p-4 rounded-xl shadow-2xl border border-gray-700 w-56 animate-fade-in-up relative">
            
            <div className="flex justify-between items-start mb-3 border-b border-gray-700 pb-2">
              <span className="font-bold text-lg">{tooltipContent.name}</span>
              {tooltipContent.sourceType === 'PLATFORM' ? (
                <span className="text-[10px] bg-indigo-500 px-1.5 py-0.5 rounded text-white font-bold ml-2 self-center shadow-lg shadow-indigo-500/50">
                  站內實測
                </span>
              ) : (
                <span className="text-[10px] bg-gray-700 px-1.5 py-0.5 rounded text-gray-400 ml-2 self-center">
                  官方數據
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-xs uppercase tracking-wider">平均年薪</span>
                <span className={`font-black text-xl ${tooltipContent.avgSalary > 900 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  ${tooltipContent.avgSalary}k
                </span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-xs uppercase tracking-wider">優勢產業</span>
                <span className="font-bold text-yellow-400 text-right text-xs truncate max-w-[100px]">
                  {tooltipContent.dominantIndustry}
                </span>
              </div>

              <div className="bg-gray-800 rounded-lg p-2 flex justify-between items-center mt-1">
                 <span className="text-gray-500 text-[10px]">站內情報數</span>
                 <span className="text-xs font-bold text-white">
                    📄 {tooltipContent.realPostCount} 篇
                 </span>
              </div>
            </div>

            <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-gray-900 rotate-45 border-r border-b border-gray-700"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaiwanMap3D;