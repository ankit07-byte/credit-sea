import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary-600 mb-2">CreditSea</h1>
          <p className="text-gray-600">Credit Report Management System</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
};

export default LoginPage;

