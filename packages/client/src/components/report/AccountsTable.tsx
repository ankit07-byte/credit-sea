import { useState, useMemo } from 'react';
import type { Account } from '../../hooks/useReport';

interface AccountsTableProps {
  accounts: Account[];
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

const AccountsTable = ({ accounts }: AccountsTableProps) => {
  const [filterType, setFilterType] = useState<'all' | 'credit-card'>('all');
  const [activeOnly, setActiveOnly] = useState(false);
  const [searchBank, setSearchBank] = useState('');
  
  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      // Filter by type
      if (filterType === 'credit-card' && account.accountTypeCode !== '10') {
        return false;
      }
      
      // Filter by active status
      if (activeOnly) {
        const closedStatusCodes = ['13'];
        const hasNoCloseDate = !account.closedOn;
        const isNotClosedStatus = !closedStatusCodes.includes(
          account.accountStatusCode || ''
        );
        
        if (!(hasNoCloseDate && isNotClosedStatus)) {
          return false;
        }
      }
      
      // Filter by bank name
      if (searchBank && !account.bank.toLowerCase().includes(searchBank.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }, [accounts, filterType, activeOnly, searchBank]);
  
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-6">Credit Accounts Information</h2>
      
      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="type-filter" className="block text-sm font-medium text-gray-700 mb-1">
            Account Type
          </label>
          <select
            id="type-filter"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'all' | 'credit-card')}
            className="input-field"
          >
            <option value="all">All Types</option>
            <option value="credit-card">Credit Cards Only</option>
          </select>
        </div>
        
        <div>
          <label htmlFor="search-bank" className="block text-sm font-medium text-gray-700 mb-1">
            Search Bank
          </label>
          <input
            id="search-bank"
            type="text"
            value={searchBank}
            onChange={(e) => setSearchBank(e.target.value)}
            className="input-field"
            placeholder="Filter by bank name..."
          />
        </div>
        
        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => setActiveOnly(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
            />
            <span className="text-sm font-medium text-gray-700">Active Only</span>
          </label>
        </div>
      </div>
      
      {/* Results count */}
      <div className="mb-4 text-sm text-gray-600">
        Showing {filteredAccounts.length} of {accounts.length} accounts
      </div>
      
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Bank
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Account No.
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Overdue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Current Balance
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAccounts.length > 0 ? (
              filteredAccounts.map((account, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {account.bank}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {account.accountNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {account.accountType}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex items-center gap-2">
                      {account.amountPastDue > 0 && (
                        <span className="text-red-600" title="Amount overdue">
                          ⚠️
                        </span>
                      )}
                      <span
                        className={
                          account.amountPastDue > 0 ? 'text-red-600 font-medium' : 'text-gray-600'
                        }
                      >
                        {formatCurrency(account.amountPastDue)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {formatCurrency(account.currentBalance)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {account.closedOn ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-700">
                        Closed
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-200 text-green-700">
                        Active
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                  No accounts found matching the filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AccountsTable;

