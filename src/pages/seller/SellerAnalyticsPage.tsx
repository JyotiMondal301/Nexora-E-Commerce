import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMarketplace } from '../../context/MarketplaceContext';
import { computeSellerMetrics, formatCurrency } from '../../utils/commerce';

export function SellerAnalyticsPage() {
  const { state, currentSeller } = useMarketplace();
  if (!currentSeller) return null;

  const metrics = computeSellerMetrics(currentSeller.id, state.products, state.orders);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DFDDD5] p-5">
        <h1 className="text-lg font-semibold text-[#20211F]">Store Performance Analytics</h1>
        <p className="text-xs text-[#6E6E68]">
          Simulated sales velocity, order frequency, and SKU contribution for {currentSeller.storeName}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">Monthly Store Revenue</h2>
          <p className="text-xs text-[#6E6E68] mb-4">Gross merchandise value (Demo data)</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip
                  formatter={(v) => [formatCurrency(Number(v ?? 0)), 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#315C46" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">Monthly Order Volume</h2>
          <p className="text-xs text-[#6E6E68] mb-4">Fulfilled and active orders</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#20211F"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#315C46' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
