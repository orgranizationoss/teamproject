import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../auth/useAuth";

function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <Link className="logo" to="/">Campus Stage</Link>

      <nav className="nav-links" aria-label="주요 메뉴">
        <NavLink to="/" end>홈</NavLink>
        <a href="/#clubs">동아리</a>
        <NavLink to="/event">공연</NavLink>
        <NavLink to="/map">장소</NavLink>
        <NavLink to="/chatbot">문의</NavLink>
      </nav>

      <div className="nav-actions">
        <Link className="booking-link" to="/booking">예약하기</Link>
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
