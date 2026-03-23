import { useState, type ChangeEvent } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

function App() {
  // 1. STATE MANAGEMENT
  const [savings, setSavings] = useState<number>(100000);
  const [monthlySpend, setMonthlySpend] = useState<number>(40000);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(60000);

  // 2. CURRENCY FORMATTERS
  const rupeeFormat = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });

  const dailyFormat = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });

  // 3. SMART LOGIC CALCULATIONS
  const netBurn = Math.max(0, monthlySpend - monthlyIncome);
  const runwayValue = netBurn > 0 ? (savings / netBurn) : Infinity;
  const runwayMonths = runwayValue === Infinity ? "∞" : runwayValue.toFixed(1);
  
  // Logic for the Reactive Daily Box
  const yearlyPot = savings + (monthlyIncome * 12);
  const safeDailyLimit = yearlyPot / 365;
  const actualDailySpend = monthlySpend / 30;
  const dailyBuffer = safeDailyLimit - actualDailySpend; // Positive = Surplus, Negative = Overspend

  const isLowRunway = runwayValue < 3 && runwayValue !== Infinity;

 // 1. Define the labels (Months)
  const labels = ['Now', 'Mo 2', 'Mo 4', 'Mo 6', 'Mo 8', 'Mo 10', 'Mo 12'];

  // 2. Calculate the Monthly Surplus
  const monthlySurplus = monthlyIncome - monthlySpend;

  // 3. Create the Chart Data
  const chartData = {
    labels,
    datasets: [{
      fill: true,
      label: monthlySurplus >= 0 ? 'Wealth Growth' : 'Portfolio Forecast',
      // Explicitly typing the map parameters to fix the (7006) error
      data: labels.map((_: string, i: number) => Math.max(0, savings + (monthlySurplus * i * 2))),
      borderColor: monthlySurplus >= 0 ? '#10b981' : (isLowRunway ? '#ef4444' : '#3b82f6'),
      backgroundColor: (context: any) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        const color = monthlySurplus >= 0 ? '16, 185, 129' : (isLowRunway ? '239, 68, 68' : '59, 130, 246');
        gradient.addColorStop(0, `rgba(${color}, 0.2)`);
        gradient.addColorStop(1, `rgba(${color}, 0)`);
        return gradient;
      },
      borderWidth: 3,
      tension: 0.4,
    }],
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>, setter: (val: number) => void) => {
    const value = parseFloat(e.target.value);
    setter(isNaN(value) ? 0 : value);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans p-4 md:p-10">
      <div className="max-w-6xl mx-auto">
        
        <header className="mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">WealthPulse<span className="text-blue-600">.</span></h1>
          <p className="text-slate-500 font-medium">Smart financial trajectory tracking.</p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Side Panel */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6">Cash Flow Inputs</h2>
              
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-bold text-slate-500 ml-1">Total Liquid Savings</label>
                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                    <input type="number" value={savings} onChange={(e) => handleInputChange(e, setSavings)}
                      className="w-full pl-8 pr-4 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-semibold text-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-green-600 ml-1">Monthly Income (+)</label>
                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-600 font-bold">₹</span>
                    <input type="number" value={monthlyIncome} onChange={(e) => handleInputChange(e, setMonthlyIncome)}
                      className="w-full pl-8 pr-4 py-4 bg-green-50 border-none rounded-2xl focus:ring-2 focus:ring-green-500 outline-none font-semibold text-lg text-green-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-red-500 ml-1">Monthly Spending (-)</label>
                  <div className="relative mt-2">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 font-bold">₹</span>
                    <input type="number" value={monthlySpend} onChange={(e) => handleInputChange(e, setMonthlySpend)}
                      className="w-full pl-8 pr-4 py-4 bg-red-50 border-none rounded-2xl focus:ring-2 focus:ring-red-500 outline-none font-semibold text-lg text-red-700"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* REACTIVE DAILY BUDGET CARD */}
            <div className={`p-6 rounded-3xl shadow-lg text-white transition-all duration-500 ${dailyBuffer >= 0 ? 'bg-blue-600' : 'bg-orange-500'}`}>
              <p className="text-blue-100 text-xs font-bold uppercase tracking-wider">
                {dailyBuffer >= 0 ? "Daily Surplus" : "Daily Overspend"}
              </p>
              <div className="text-3xl font-bold mt-1">
                {dailyFormat.format(Math.abs(dailyBuffer))}
              </div>
              <p className="text-blue-200 text-[10px] mt-2 opacity-80 leading-tight">
                {dailyBuffer >= 0 
                  ? "You are spending less than your safe sustainable limit." 
                  : "You are exceeding your sustainable daily budget."}
              </p>
            </div>
          </div>

          {/* Main Dashboard Section */}
          <div className="lg:col-span-2 space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <div className={`p-8 rounded-3xl border transition-all duration-500 ${isLowRunway ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200'}`}>
                <p className={`text-xs font-bold uppercase tracking-widest ${isLowRunway ? 'text-red-500' : 'text-slate-400'}`}>Total Runway</p>
                <div className={`text-5xl font-black mt-2 ${isLowRunway ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>
                  {runwayMonths} <span className="text-xl font-medium opacity-50">Months</span>
                </div>
              </div>
              
              <div className="p-8 rounded-3xl bg-white border border-slate-200">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Net Monthly Burn</p>
                <div className="text-5xl font-black mt-2 text-slate-900">
                  {rupeeFormat.format(netBurn)}<span className="text-xl font-medium opacity-50">/mo</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm min-h-[400px]">
               <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-8">Portfolio Projection</h2>
               <div className="h-[300px]">
                 <Line 
                    data={chartData} 
                    options={{ 
                        responsive: true, 
                        maintainAspectRatio: false, 
                        plugins: { 
                            legend: { display: false },
                            tooltip: {
                                callbacks: {
                                    label: (context: any) => ` Balance: ₹${context.parsed.y.toLocaleString('en-IN')}`,
                                }
                            }
                        },
                        scales: {
                            y: { ticks: { callback: (value: any) => '₹' + value.toLocaleString('en-IN') } }
                        }
                    } as any} 
                />
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;