import { useContext } from "react";
import { authContext } from "../context/AuthContext";
import Sidebar from "../components/Dashboard/Layout/Sidebar";
import Header from "../components/Dashboard/Layout/Header";
import Footer from "../components/Dashboard/Layout/Footer";
import { Outlet, Navigate } from "react-router-dom";

const DashboardLayout = () => {
    const { role, token } = useContext(authContext);

    if (!token) {
        return <Navigate to="/auth/login" replace />;
    }

    return (
        <>
        <div className="flex h-screen">
            <Sidebar role={role} className="flex-shrink-0 fixed" />
            <div className="flex-1 flex flex-col">
                <Header />
                <main className="flex-1 p-4 overflow-y-auto">
                    <Outlet />
                </main>
                <Footer />
            </div>          
           
         </div>
        </>
    );
};

export default DashboardLayout;