/* eslint-disable react/prop-types */
import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom'

import { authContext } from '../context/AuthContext'

const ProtectedRoute = ({children, allowedRoles}) => {

    const {token,role} = useContext(authContext);
    const location = useLocation();

    const isAllowed = token && allowedRoles.includes(role);

   if (!isAllowed) {
        // Redirect to login and store the intended route
        return <Navigate to="/auth/login" state={{ from: location }} replace />;

    }
    return children;
}

export default ProtectedRoute