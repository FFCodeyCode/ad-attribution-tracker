interface Channel {
  name: string;
  revenue: number;
  claimed: number;
  roas: number;
  color: string;
}

export default function ChannelCard({ channel }: { channel: Channel }) {
  const overclaimAmount = channel.claimed - channel.revenue;
  const overclaimPercent = ((overclaimAmount / channel.claimed) * 100).toFixed(1);

  return (
    <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{channel.name}</h3>
        <div className={`w-3 h-3 rounded-full ${channel.color}`}></div>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-sm text-gray-500">TRUE Revenue</p>
          <p className="text-2xl font-bold text-gray-900">${channel.revenue.toLocaleString()}</p>
        </div>

        {overclaimAmount > 0 && (
          <div className="bg-red-50 p-3 rounded-lg">
            <p className="text-xs text-red-600 font-medium mb-1">Platform Overclaim</p>
            <p className="text-sm text-red-700">
              +${overclaimAmount.toLocaleString()} ({overclaimPercent}%)
            </p>
          </div>
        )}

        <div>
          <p className="text-sm text-gray-500">ROAS</p>
          <p className="text-xl font-semibold text-green-600">
            {channel.roas === Infinity ? '∞' : `${channel.roas.toFixed(1)}x`}
          </p>
        </div>
      </div>

      <button className="mt-4 w-full py-2 text-sm text-blue-600 hover:text-blue-700 font-medium">
        View Details →
      </button>
    </div>
  );
}
