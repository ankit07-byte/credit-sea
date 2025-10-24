interface Summary {
  totalAccounts: number;
  activeAccounts: number;
  closedAccounts: number;
  defaultAccounts: number;
  currentBalanceTotal: number;
  securedAmount: number;
  unsecuredAmount: number;
  last7DaysEnquiries: number;
}

interface SummaryGridProps {
  summary: Summary;
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const SummaryGrid = ({ summary }: SummaryGridProps) => {
  const stats = [
    {
      label: 'Total Accounts',
      value: summary.totalAccounts,
      icon: '📊',
    },
    {
      label: 'Active Accounts',
      value: summary.activeAccounts,
      icon: '✅',
    },
    {
      label: 'Closed Accounts',
      value: summary.closedAccounts,
      icon: '🔒',
    },
    {
      label: 'Default Accounts',
      value: summary.defaultAccounts,
      icon: '⚠️',
      highlight: summary.defaultAccounts > 0,
    },
    {
      label: 'Current Balance',
      value: formatCurrency(summary.currentBalanceTotal),
      icon: '💰',
    },
    {
      label: 'Secured Amount',
      value: formatCurrency(summary.securedAmount),
      icon: '🔐',
    },
    {
      label: 'Unsecured Amount',
      value: formatCurrency(summary.unsecuredAmount),
      icon: '💳',
    },
    {
      label: 'Last 7 Days Enquiries',
      value: summary.last7DaysEnquiries,
      icon: '🔍',
    },
  ];
  
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-6">Report Summary</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`bg-gray-50 rounded-lg p-4 ${
              stat.highlight ? 'border-2 border-red-300' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{stat.icon}</span>
              {stat.highlight && (
                <span className="text-xs text-red-600 font-medium">Alert</span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SummaryGrid;

