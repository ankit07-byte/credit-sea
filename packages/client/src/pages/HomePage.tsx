import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import UploadCard from '../components/report/UploadCard';
import { useReports } from '../hooks/useReport';

const HomePage = () => {
  const [panSearch, setPanSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { data: reports, isLoading } = useReports(searchTerm);
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(panSearch);
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  return (
    <Layout>
      <div className="space-y-8">
        {/* Upload Section */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Credit Report Dashboard</h1>
          <UploadCard />
        </div>
        
        {/* Recent Reports Section */}
        <div className="card">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-xl font-bold">Recent Reports</h2>
            
            <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={panSearch}
                onChange={(e) => setPanSearch(e.target.value)}
                placeholder="Search by PAN..."
                className="input-field flex-1 sm:w-64"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">
                Search
              </button>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setPanSearch('');
                    setSearchTerm('');
                  }}
                  className="btn-secondary"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            </div>
          ) : reports && reports.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      PAN
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Accounts
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reports.map((report) => (
                    <tr key={report._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {report.basic.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {report.basic.pan || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(report.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {report.summary.totalAccounts}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <Link
                          to={`/reports/${report._id}`}
                          className="text-primary-600 hover:text-primary-700 font-medium"
                        >
                          View Details →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No reports found matching your search' : 'No reports yet. Upload your first report above!'}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default HomePage;

