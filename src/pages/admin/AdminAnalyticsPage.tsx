import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useMarketplace } from '../../context/MarketplaceContext';
import { computeAdminMetrics, formatCurrency } from '../../utils/commerce';

const CHART_PALETTE = ['#315C46', '#20211F', '#6B7F73', '#8E522E', '#7A7D7B', '#B69B65'];

export function AdminAnalyticsPage() {
  const { state } = useMarketplace();
  const metrics = computeAdminMetrics(
    state.users,
    state.sellers,
    state.products,
    state.orders,
    state.categories
  );

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#DFDDD5] p-5">
        <h1 className="text-lg font-semibold text-[#20211F]">
          Marketplace Analytics (Demo Data)
        </h1>
        <p className="text-xs text-[#6E6E68]">
          Cross-vendor sales, order trends, customer acquisition, and category catalog distribution.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">Monthly Sales (GMV)</h2>
          <p className="text-xs text-[#6E6E68] mb-4">Demonstrated platform revenue trend</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip formatter={(v) => [formatCurrency(Number(v ?? 0)), 'Demo GMV']} />
                <Area
                  type="monotone"
                  dataKey="gmv"
                  stroke="#315C46"
                  fill="#315C46"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">
            Order Volume & Customer Growth
          </h2>
          <p className="text-xs text-[#6E6E68] mb-4">Monthly orders vs cumulative shoppers</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6E6E68' }} />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#20211F" strokeWidth={2} />
                <Line type="monotone" dataKey="customers" stroke="#315C46" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">Seller Revenue Comparison</h2>
          <p className="text-xs text-[#6E6E68] mb-4">Active demo order revenue by vendor</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.sellerPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE3" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6E6E68' }} />
                <YAxis
                  dataKey="storeName"
                  type="category"
                  width={120}
                  tick={{ fontSize: 11, fill: '#20211F' }}
                />
                <Tooltip formatter={(v) => [formatCurrency(Number(v ?? 0)), 'Revenue']} />
                <Bar dataKey="revenue" fill="#20211F" radius={[0, 2, 2, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white border border-[#DFDDD5] p-5">
          <h2 className="text-sm font-semibold text-[#20211F] mb-1">Category Distribution</h2>
          <p className="text-xs text-[#6E6E68] mb-4">Active catalog SKUs per department</p>
          <div className="h-64 w-full flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.categoryDistribution}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label={({ name, value }) => `${name} (${value})`}
                >
                  {metrics.categoryDistribution.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_PALETTE[index % CHART_PALETTE.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
