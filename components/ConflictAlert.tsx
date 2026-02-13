interface ConflictAlertProps {
  totalClaimed: number;
  totalRevenue: number;
  savings: number;
}

export default function ConflictAlert({ totalClaimed, totalRevenue, savings }: ConflictAlertProps) {
  const overclaimPercent = ((savings / totalClaimed) * 100).toFixed(1);

  return (
    <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 p-6 rounded-lg shadow-md mb-8">
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <svg
            className="h-6 w-6 text-red-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            ⚠️ Revenue Overclaim Detected
          </h3>
          
          <p className="text-red-800 mb-4">
            Your ad platforms are claiming{' '}
            <span className="font-bold">${totalClaimed.toLocaleString()}</span> in revenue, 
            but TRUE revenue is only{' '}
            <span className="font-bold">${totalRevenue.toLocaleString()}</span>.
          </p>

          <div className="bg-white p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Inflated Claims</p>
                <p className="text-2xl font-bold text-red-600">
                  +${savings.toLocaleString()}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Overclaim %</p>
                <p className="text-2xl font-bold text-red-600">{overclaimPercent}%</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600">Root Cause</p>
                <p className="text-sm font-medium text-gray-900">
                  Same conversion counted multiple times
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm text-red-700 mt-4">
            <strong>Why this matters:</strong> Without deduplication, you might think 
            your ROAS is higher than it actually is, leading to poor budget allocation 
            decisions. We've identified and removed the overlaps to show TRUE performance.
          </p>
        </div>
      </div>
    </div>
  );
}
