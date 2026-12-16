import { useContext, useEffect, useRef } from 'react';
import { BiMenu } from 'react-icons/bi';
import { Link, NavLink, useNavigate } from 'react-router-dom';

import logo from '../../assets/images/logo.png';
import { authContext } from '../../context/AuthContext';
import { Button } from '../UI/Button';

const navLinks = [
  {
    path: '/home',
    display: 'Home',
  },
  {
    path: '/doctors',
    display: 'Find a doctor',
  },
  {
    path: '/services',
    display: 'Services',
  },
  {
    path: '/contact',
    display: 'Contact',
  },
];

function Header() {
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const { user, role, token } = useContext(authContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleStickyHeader = () => {
      if (headerRef.current) {
        if (document.body.scrollTop > 80 || document.documentElement.scrollTop > 80) {
          headerRef.current.classList.add('sticky__header');
        } else {
          headerRef.current.classList.remove('sticky__header');
        }
      }
    };

    window.addEventListener('scroll', handleStickyHeader);

    return () => {
      window.removeEventListener('scroll', handleStickyHeader);
    };
  }, []); // Empty dependency array ensures this runs only once on mount.

  const toggleMenu = () => menuRef.current.classList.toggle('show__menu');

  const handleScrollToTop = (path) => {
    navigate(path);
    window.scrollTo({
      top: 0,
      behavior: 'smooth', // Smooth scrolling
    });
  };

  return (
    <header className="header flex items-center" ref={headerRef}>
      <div className="container">
        <div className="flex items-center justify-between">
          {/* ----------- Logo ----------- */}
          <div onClick={() => handleScrollToTop('/home')} className="cursor-pointer">
            <img src={logo} alt="logo" />
          </div>

          {/* ----------- Navigation ----------- */}
          <div className="navigation" ref={menuRef} onClick={toggleMenu}>
            <ul className="menu flex items-center gap-[2.7rem]">
              {navLinks.map((link, index) => (
                <li key={index}>
                  <span onClick={() => handleScrollToTop(link.path)} className="cursor-pointer">
                    <NavLink
                      to={link.path}
                      className={(navClass) =>
                        navClass.isActive
                          ? 'text-primaryColor text-[16px] leading-7 font-[600]'
                          : 'text-textColor text-[16px] leading-7 font-[500] hover:text-primaryColor'
                      }
                    >
                      {link.display}
                    </NavLink>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* ----------- nav right ----------- */}
          <div className="flex items-center gap-4">
            {token && user ? (
              <div>
                <Link to={`/${role}/dashboard`}>
                  <Button title="Dashboard" variant="primary" size="lg" />
                </Link>
              </div>
            ) : (
              <Link to="/auth/login">
                <Button title="Login" variant="primary" size="lg" />
              </Link>
            )}

            <span className="md:hidden" onClick={toggleMenu}>
              <BiMenu className="w-6 h-6 cursor-pointer" />
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
