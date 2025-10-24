import { useParams, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import BasicDetailsCard from '../components/report/BasicDetailsCard';
import SummaryGrid from '../components/report/SummaryGrid';
import AccountsTable from '../components/report/AccountsTable';
import { useReport } from '../hooks/useReport';

const ReportDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: report, isLoading, error } = useReport(id);
  
  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading report...</p>
          </div>
        </div>
      </Layout>
    );
  }
  
  if (error || !report) {
    return (
      <Layout>
        <div className="card text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Report Not Found</h2>
          <p className="text-gray-600 mb-6">
            The report you're looking for doesn't exist or you don't have access to it.
          </p>
          <Link to="/" className="btn-primary inline-block">
            Go to Dashboard
          </Link>
        </div>
      </Layout>
    );
  }
  
  // Extract credit score from report basic details
  const score = report.basic.creditScore;
  
  const handleDownload = () => {
    const token = localStorage.getItem('creditsea_token');
    const url = `http://localhost:4000/api/reports/${id}/download`;
    
    fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((response) => response.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `report-${id}.json`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      });
  };
  
  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <Link
              to="/"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium mb-2 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Credit Report Details</h1>
          </div>
          
          <button onClick={handleDownload} className="btn-primary">
            Download JSON
          </button>
        </div>
        
        {/* Basic Details */}
        <BasicDetailsCard
          name={report.basic.name}
          mobile={report.basic.mobile}
          pan={report.basic.pan}
          score={score}
        />
        
        {/* Summary */}
        <SummaryGrid summary={report.summary} />
        
        {/* Accounts Table */}
        <AccountsTable accounts={report.accounts} />
        
        {/* Report Metadata */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Report Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Report Number:</span>
              <p className="font-medium text-gray-900">
                {report.sourceReportNumber || '—'}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Report Date:</span>
              <p className="font-medium text-gray-900">{report.reportDate || '—'}</p>
            </div>
            <div>
              <span className="text-gray-500">Uploaded On:</span>
              <p className="font-medium text-gray-900">
                {new Date(report.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ReportDetailPage;

