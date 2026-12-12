import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../auth/useAuth";

function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const managerMode = useLocation().pathname.startsWith('/manage');

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link className="logo" to="/">Campus Stage</Link>

      <nav className="nav-links" aria-label="주요 메뉴">
        <NavLink to="/" end>홈</NavLink>
        <Link to="/#clubs">동아리</Link>
        <NavLink to="/events">공연</NavLink>
        <NavLink to="/map">장소</NavLink>
        <NavLink to="/tickets">내 티켓</NavLink>
      </nav>

      <div className="nav-actions">
        <Link className="mode-link" to={managerMode ? '/events' : '/manage'}>{managerMode ? '관객 모드' : '담당자 모드'}</Link>
        {isAuthenticated ? (
          <button className="nav-auth-button" type="button" onClick={handleLogout}>로그아웃</button>
        ) : (
          <Link className="nav-auth-link" to="/login">로그인</Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
