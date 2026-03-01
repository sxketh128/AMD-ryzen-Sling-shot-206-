import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

const Layout = () => {
    return (
        <div className="flex h-screen bg-[#0A0A0F] text-white overflow-hidden">
            <Sidebar />
            <div className="flex-1 flex flex-col ml-[260px] relative w-full h-full">
                <TopNavbar />
                <main className="flex-1 overflow-y-auto mt-[70px] p-10">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
