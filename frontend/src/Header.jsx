import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('token'));
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const handleStorageChange = () => {
      setIsLoggedIn(!!localStorage.getItem('token'));
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authChange', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authChange', handleStorageChange);
    };
  }, []);

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.dispatchEvent(new StorageEvent('storage', { key: 'token', oldValue: localStorage.getItem('token'), newValue: null }));
    window.dispatchEvent(new Event('authChange'));
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <>
      <header className="main-header main-header--one sticky-header sticky-header--normal">
        <div className="container-fluid">
          <div className="main-header__inner">
            <div className="main-header__logo logo-retina">
              <a href="javascript:void(0)">
                <img src="assets/images/logo-dark.png" alt="gotur HTML" width="100" height="100" />
              </a>
            </div>

            <div className="main-header__right">
              <nav className="main-header__nav main-menu">
                <ul className="main-menu__list one-page-scroll-menu">
                  <li className="dropdown megamenu scrollToLink current">
                    <Link to="/">Home</Link>
                  </li>
                  <li className="scrollToLink">
                    <button
                      onClick={() => {
                        if (isLoggedIn) {
                          window.location.href = "http://localhost:5000/plan-trip";
                        } else {
                          setShowModal(true);
                        }
                      }}
                      className="btn-link"
                      style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "inherit", font: "inherit" }}
                    >
                      Plan Trip
                    </button>
                  </li>
                </ul>
              </nav>

              {isLoggedIn ? (
                <button className="gotur-btn main-header__btn" onClick={handleLogout}>
                  Logout <i className="icon-paper-plane"></i>
                </button>
              ) : (
                <Link to="/login" className="gotur-btn main-header__btn">
                  Login <i className="icon-paper-plane"></i>
                </Link>
              )}

              <div className="mobile-nav__btn mobile-nav__toggler">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </header>
      {
        showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full mx-4">
              <h2 className="text-lg font-semibold mb-4">Login Required</h2>
              <p className="mb-6">Please log in to access the Plan Trip feature.</p>
              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    navigate('/login');
                  }}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Go to Login
                </button>
              </div>
            </div>
          </div>
        )
      }
    </>
  );
};

export default Header;
