import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import HomePage from '@/pages/HomePage';
import PonselPage from '@/pages/PonselPage';
import PonselDetailPage from '@/pages/PonselDetailPage';
import MerekPage from '@/pages/MerekPage';
import FormDataPage from '@/pages/FormDataPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import NotFoundPage from '@/pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route
          index
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="ponsel"
          element={
            <ProtectedRoute>
              <PonselPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="ponsel/:id"
          element={
            <ProtectedRoute>
              <PonselDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="merek"
          element={
            <ProtectedRoute>
              <MerekPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="form-data"
          element={
            <ProtectedRoute roles={['admin']}>
              <FormDataPage />
            </ProtectedRoute>
          }
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
