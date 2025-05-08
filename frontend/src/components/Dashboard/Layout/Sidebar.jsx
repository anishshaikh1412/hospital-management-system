import { useContext, useState, useEffect, useCallback } from "react";
import {  NavLink, useNavigate } from "react-router-dom";
import { authContext } from "../../../context/AuthContext";
import { 
    FaChartPie, FaUser, FaUserCircle, FaClipboardList, FaCog, FaExclamationTriangle, 
    FaPills, FaFlask, FaPrescriptionBottleAlt, 
    FaCreditCard, FaUserMd, FaBars, FaTimes, FaSignOutAlt,
    FaUserFriends, FaMoneyCheckAlt
} from "react-icons/fa";
import { toast } from "react-hot-toast";
import Logo from "../../../assets/images/logo.png";
const Sidebar = () => {
    const { role,  handleLogout} = useContext(authContext);
    const [isCollapsed, setIsCollapsed] = useState(true);
    const [isMobile, setIsMobile] = useState(false);
    const [collapseTimer, setCollapseTimer] = useState(null);
    const navigate = useNavigate();

    const handleLogoutClick = async () => {
    await toast.promise(
        new Promise((resolve) => {
            setTimeout(() => {
                handleLogout(); // Perform logout
                navigate("/auth/login"); // Redirect user
                resolve("Logout successful");
            }, 2000);
        }),
        {
            loading: "Logging out...",
            success: "Logout successful",
            error: "Logout failed",
        }
    );
};


    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 768);
            if (window.innerWidth < 768) {
                setIsCollapsed(true);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Function to start collapse timer
    const startCollapseTimer = useCallback(() => {
        if (collapseTimer) clearTimeout(collapseTimer);
        const timer = setTimeout(() => {
            if (!isMobile) {
                setIsCollapsed(true);
            }
        }, 3000);
        setCollapseTimer(timer);
    }, [isMobile, collapseTimer]);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (collapseTimer) clearTimeout(collapseTimer);
        };
    }, [collapseTimer]);

    const handleSidebarClick = () => {
        if (isCollapsed) {
            setIsCollapsed(false);
            startCollapseTimer();
        }
    };

    const menuItems = {
       admin: [
        { path: "/admin/dashboard/home", icon: <FaChartPie />, label: "Home" },
        { path: "/admin/dashboard/users", icon: <FaUserCircle />, label: "User Management" },
        { path: "/admin/dashboard/inventory", icon: <FaPills />, label: "Inventory Management" },
        { path: "/admin/dashboard/patients", icon: <FaUserFriends />, label: "Patients" },
        { path: "/admin/dashboard/payments", icon: <FaCreditCard />, label: "Payments" },
        { path: "/admin/dashboard/expenses", icon: <FaMoneyCheckAlt />, label: "Expenses" },
        { path: "/admin/dashboard/issues", icon: <FaExclamationTriangle />, label: "Issues" },
        { path: "/admin/dashboard/profile", icon: <FaUser />, label: "Profile" },
        { path: "/admin/dashboard/settings", icon: <FaCog />, label: "Settings" },
    ],
    doctor: [
        { path: "/doctor/dashboard/home", icon: <FaChartPie />, label: "Home" },        
        { path: "/doctor/dashboard/patients", icon: <FaUserCircle />, label: "Patients" },
        { path: "/doctor/dashboard/prescriptions", icon: <FaPrescriptionBottleAlt />, label: "Prescriptions" },
        // { path: "/doctor/dashboard/appointments", icon: <FaPills />, label: "Medicines" },
        // { path: "/doctor/dashboard/notifications", icon: <FaBell />, label: "Notifications" },
        { path: "/doctor/dashboard/issues", icon: <FaExclamationTriangle />, label: "Issues" },
        { path: "/doctor/dashboard/profile", icon: <FaUser />, label: "Profile" },
        { path: "/doctor/dashboard/settings", icon: <FaCog />, label: "Settings" },
    ],
    pharmacist: [
        { path: "/pharmacist/dashboard/home", icon: <FaChartPie />, label: "Dashboard" },
        { path: "/pharmacist/dashboard/patients", icon: <FaUserCircle />, label: "Patients" },
        { path: "/pharmacist/dashboard/prescriptions", icon: <FaClipboardList />, label: "Prescriptions" },
        { path: "/pharmacist/dashboard/inventory", icon: <FaPills />, label: "Inventory" },
        // { path: "/pharmacist/dashboard/notifications", icon: <FaBell />, label: "Notifications" },
        { path: "/pharmacist/dashboard/issues", icon: <FaExclamationTriangle />, label: "Issues" },
        { path: "/pharmacist/dashboard/profile", icon: <FaUser />, label: "Profile" },
        { path: "/pharmacist/dashboard/settings", icon: <FaCog />, label: "Settings" },
    ],
    labtechnician: [
        { path: "/lab-technician/dashboard/home", icon: <FaChartPie />, label: "Dashboard" },
        { path: "/lab-technician/dashboard/patients", icon: <FaUserCircle />, label: "Patients" },
        { path: "/lab-technician/dashboard/tests", icon: <FaFlask />, label: "Test Results" },       
        { path: "/lab-technician/dashboard/inventory", icon: <FaPills />, label: "Inventory"},
        { path: "/lab-technician/dashboard/issues", icon: <FaExclamationTriangle />, label: "Issues" },
        { path: "/lab-technician/dashboard/profile", icon: <FaUser />, label: "Profile" },
        { path: "/lab-technician/dashboard/settings", icon: <FaCog />, label: "Settings" },
    ],
    receptionist: [
        { path: "/receptionist/dashboard/home", icon: <FaChartPie />, label: "Home" },
        { path: "/receptionist/dashboard/patients", icon: <FaUserCircle />, label: "Patients" },
        // { path: "/receptionist/dashboard/medical-records", icon: <FaFileMedical />, label: "Medical Records" },
        { path: "/receptionist/dashboard/payments", icon: <FaCreditCard />, label: "Payments" },
        { path: "/receptionist/dashboard/doctors", icon: <FaUserMd />, label: "Doctors" },
        // { path: "/receptionist/dashboard/notifications", icon: <FaBell />, label: "Notifications" },
        { path: "/receptionist/dashboard/issues", icon: <FaExclamationTriangle />, label: "Issues" },
        { path: "/receptionist/dashboard/profile", icon: <FaUser />, label: "profile" },
        { path: "/receptionist/dashboard/settings", icon: <FaCog />, label: "Settings" },
    ],
    };
   

    return (
        <aside 
            onClick={handleSidebarClick}
            className={`${
                isCollapsed ? 'w-16' : 'w-64'
            } min-h-screen bg-white text-gray-700 flex flex-col transition-all duration-300 ease-in-out relative cursor-pointer shadow-md border-r border-gray-200`}
        >
            {/* Header */}
            <div className="p-5 border-b border-gray-200 flex items-center bg-gray-50">
                {isCollapsed ? (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsCollapsed(false);
                            startCollapseTimer();
                        }}
                        className="w-full flex items-center justify-center group"
                    >
                        <FaBars className="text-blue-600 text-xl transition-all duration-300" />
                        <div className="absolute left-full ml-2 px-2 py-1 bg-white text-gray-700 text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                            <img src={Logo} alt="logo" className="w-8 h-8" />
                        </div>
                    </button>
                ) : (
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center">                          
                            {/* <h1 className="font-bold text-lg text-gray-800"> */}
                                <img src={Logo} alt="logo" className="w-8 h-8" />
                            {/* </h1> */}
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsCollapsed(true);
                            }}
                            className="text-gray-500 hover:text-gray-700 transition-colors"
                        >
                            <FaTimes size={20} />
                        </button>
                    </div>
                )}
            </div>

            {/* Sidebar Menu */}
            <nav className="flex-1 mt-5 overflow-y-auto overflow-x-hidden">
                {menuItems[role]?.map(({ path, icon, label }) => (
                    <NavLink
                        key={path}
                        to={path}
                        onClick={(e) => e.stopPropagation()}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-md transition-all mx-2 group ${
                                isActive ? "bg-blue-100 text-blue-700" : "hover:bg-gray-100"
                            }`
                        }
                    >
                        <div className={`text-xl min-w-[1.5rem] ${
                            isCollapsed ? 'justify-center' : ''
                        }`}>{icon}</div>
                        <span className={`whitespace-nowrap transition-all duration-300 ${
                            isCollapsed ? 'opacity-0 w-0' : 'opacity-100'
                        }`}>
                            {label}
                        </span>
                        {isCollapsed && (
                            <div className="absolute z-10 left-full ml-0 px-2 py-1 bg-white text-gray-700 text-sm rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-md">
                                {label}
                            </div>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-gray-200 overflow-x-hidden bg-gray-50">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleLogoutClick();
                    }}
                    className={`flex items-center gap-3 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-md transition-all ${
                        isCollapsed ? 'justify-center w-11 pr-0' : 'w-full'
                    } hover:shadow-lg hover:shadow-red-200`}
                >
                    <FaSignOutAlt className="min-w-[1.25rem]" />
                    <span className={`transition-all duration-300 ${
                        isCollapsed ? 'opacity-0 w-0' : 'opacity-100'
                    }`}>
                        Logout
                    </span>
                </button>
            </div>
        </aside>
       
    );
};

export default Sidebar;