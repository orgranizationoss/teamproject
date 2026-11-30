import { useState } from "react";         
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../auth/useAuth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const destination = location.state?.from?.pathname || "/";

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError("이메일과 비밀번호를 모두 입력해 주세요.");
      return;
    }

    if (!email.includes("@")) {
      setError("올바른 이메일 주소를 입력해 주세요.");
      return;
    }

    login();
    navigate(destination, { replace: true });
  };

  return (
    <main className="login-page">
      <div className="login-card">
        <Link className="login-brand" to="/">Campus Stage</Link>
        <h1>예약을 계속하려면<br />로그인해 주세요.</h1>
        <p>동아리와 공연 정보는 로그인 없이 둘러볼 수 있습니다.</p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleLogin}>
          <input
            type="email"
            aria-label="이메일"
            placeholder="name@handong.ac.kr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            aria-label="비밀번호"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">로그인하고 계속하기</button>
        </form>

        <p className="demo-notice">데모 로그인입니다. 올바른 이메일 형식과 임의의 비밀번호를 입력하세요.</p>
        <Link className="text-link" to="/">메인으로 돌아가기</Link>
      </div>
    </main>
  );
}

export default Login;
