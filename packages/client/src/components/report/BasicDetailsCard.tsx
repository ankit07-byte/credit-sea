interface BasicDetailsCardProps {
  name: string;
  mobile?: string;
  pan?: string;
  score?: number;
}

const BasicDetailsCard = ({ name, mobile, pan, score }: BasicDetailsCardProps) => {
  const getScoreBadgeColor = (score: number | undefined) => {
    if (!score) return 'bg-gray-500';
    if (score > 700) return 'bg-green-500';
    if (score >= 600) return 'bg-yellow-500';
    return 'bg-red-500';
  };
  
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-6">Basic Details</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
          <p className="text-lg font-semibold text-gray-900">{name || '—'}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Mobile Phone</label>
          <p className="text-lg font-semibold text-gray-900">{mobile || '—'}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">PAN</label>
          <p className="text-lg font-semibold text-gray-900">{pan || '—'}</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-1">Credit Score</label>
          <div className="flex items-center gap-2">
            {score ? (
              <>
                <span className="text-2xl font-bold text-gray-900">{score}</span>
                <span
                  className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getScoreBadgeColor(
                    score
                  )}`}
                >
                  {score > 700 ? 'Good' : score >= 600 ? 'Fair' : 'Poor'}
                </span>
              </>
            ) : (
              <span className="text-lg font-semibold text-gray-900">—</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicDetailsCard;

