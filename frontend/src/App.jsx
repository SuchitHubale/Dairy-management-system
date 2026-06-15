import { BrowserRouter } from 'react-router-dom';
import AuthBootstrap from './components/AuthBootstrap';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap>
        <AppRoutes />
      </AuthBootstrap>
    </BrowserRouter>
  );
}
