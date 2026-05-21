import type { RouteObject } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import GachaPage from "../pages/gacha/page";
import MyPage from "../pages/mypage/page";
import AddressPage from "../pages/mypage/address/page";
import LoginPage from "../pages/login/page";
import SignupPage from "../pages/signup/page";
import AdminPage from "../pages/admin/page";

const routes: RouteObject[] = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/gacha",
    element: <GachaPage />,
  },
  {
    path: "/mypage",
    element: <MyPage />,
  },
  {
    path: "/mypage/address",
    element: <AddressPage />,
  },
  {
    path: "/admin",
    element: <AdminPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;
