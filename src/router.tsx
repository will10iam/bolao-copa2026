import { createBrowserRouter } from 'react-router-dom'
import { AppLayout, AuthLayout } from '@/components/layout'
import { PrivateRoute, AdminRoute, PublicOnlyRoute } from '@/features/auth'
import {
  DashboardPage,
  GamesPage,
  RankingPage,
  TournamentPredictionPage,
  ProfilePage,
  AdminPage,
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  NotFoundPage,
  RulesPage,
} from '@/pages'

export const router = createBrowserRouter([
  {
    element: <PrivateRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'jogos', element: <GamesPage /> },
          { path: 'ranking', element: <RankingPage /> },
          { path: 'palpite-copa', element: <TournamentPredictionPage /> },
          { path: 'regras', element: <RulesPage /> },
          { path: 'perfil', element: <ProfilePage /> },
          {
            element: <AdminRoute />,
            children: [{ path: 'admin', element: <AdminPage /> }],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'cadastro', element: <RegisterPage /> },
          { path: 'recuperar-senha', element: <ForgotPasswordPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
