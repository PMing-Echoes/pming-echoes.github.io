import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useBackup } from '../../hooks/useBackup';

export default function Layout() {
  const { isOnline } = useBackup();

  return (
    <div className="flex min-h-screen flex-col">
      {/* 离线提示横幅 */}
      {!isOnline && (
        <div className="bg-amber-500 px-4 py-1.5 text-center text-sm font-medium text-white">
          当前处于离线状态，显示的是缓存内容
        </div>
      )}

      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
