import ChannelCard from '@/components/ChannelCard';
import AttributionChart from '@/components/AttributionChart';
import ConflictAlert from '@/components/ConflictAlert';

export default function Dashboard() {
  // Placeholder data - will be replaced with real API data
  const channels = [
    { name: 'Meta Ads', revenue: 12450, claimed: 15200, roas: 3.2, color: 'bg-blue-500' },
    { name: 'Google Ads', revenue: 8930, claimed: 11400, roas: 2.8, color: 'bg-red-500' },
    { name: 'TikTok Ads', revenue: 5670, claimed: 6100, roas: 4.1, color: 'bg-pink-500' },
    { name: 'Organic', revenue: 3200, claimed: 3200, roas: Infinity, color: 'bg-green-500' },
  ];

  const totalRevenue = channels.reduce((sum, ch) => sum + ch.revenue, 0);
  const totalClaimed = channels.reduce((sum, ch) => sum + ch.claimed, 0);
  const savingsFromDedup = totalClaimed - totalRevenue;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Ad Attribution Tracker</h1>
          <p className="text-gray-600">Know which ads actually drive revenue (not lies from platforms)</p>
        </div>

        {/* Conflict Alert */}
        {savingsFromDedup > 0 && (
          <ConflictAlert
            totalClaimed={totalClaimed}
            totalRevenue={totalRevenue}
            savings={savingsFromDedup}
          />
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-2">TRUE Revenue</h3>
            <p className="text-3xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">Last 30 days</p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Platform Claims</h3>
            <p className="text-3xl font-bold text-red-600">${totalClaimed.toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">
              <span className="text-red-600 font-semibold">+${savingsFromDedup.toLocaleString()}</span> inflated
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Deduplication Savings</h3>
            <p className="text-3xl font-bold text-green-600">${savingsFromDedup.toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">
              {((savingsFromDedup / totalClaimed) * 100).toFixed(1)}% overlap removed
            </p>
          </div>
        </div>

        {/* Attribution Chart */}
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Revenue Attribution Breakdown</h2>
          <AttributionChart channels={channels} />
        </div>

        {/* Channel Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {channels.map((channel) => (
            <ChannelCard key={channel.name} channel={channel} />
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Connect Shopify
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Connect Meta Ads
            </button>
            <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
              Connect Google Ads
            </button>
            <button className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition">
              Connect TikTok Ads
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Last synced: 2 minutes ago • Next sync in: 13 minutes</p>
          <p className="mt-2">
            Part of the <span className="font-semibold">DTC Marketing Command Center</span> suite
          </p>
        </div>
      </div>
    </div>
  );
}
