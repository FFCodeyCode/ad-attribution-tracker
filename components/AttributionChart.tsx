'use client';

interface Channel {
  name: string;
  revenue: number;
  claimed: number;
  roas: number;
  color: string;
}

export default function AttributionChart({ channels }: { channels: Channel[] }) {
  const totalRevenue = channels.reduce((sum, ch) => sum + ch.revenue, 0);

  return (
    <div className="space-y-4">
      {/* Bar Chart */}
      <div className="space-y-3">
        {channels.map((channel) => {
          const percentage = (channel.revenue / totalRevenue) * 100;
          
          return (
            <div key={channel.name} className="space-y-1">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-gray-700">{channel.name}</span>
                <span className="text-gray-600">
                  ${channel.revenue.toLocaleString()} ({percentage.toFixed(1)}%)
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${channel.color} transition-all duration-500`}
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Attribution Model Selector */}
      <div className="flex gap-2 pt-4 border-t border-gray-200">
        <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg font-medium">
          Last-Touch
        </button>
        <button className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
          Multi-Touch
        </button>
        <button className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">
          First-Touch
        </button>
      </div>
    </div>
  );
}
