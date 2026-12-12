import { Link } from "react-router-dom";
import { EventCards } from '../mock/Pages';
import ClubDirectory from "../components/ClubDirectory";
import { clubs } from "../data/clubs";

function Home({ data }) {
  return (
    <>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <h1 id="hero-title">Handong<br />Campus Stage</h1>
            <p>한동대학교의 공연 동아리와 교내 무대를 한곳에서 만나보세요.</p>
            <div className="hero-actions">
              <a className="primary-action" href="#clubs">동아리 둘러보기</a>
              <Link className="secondary-action" to="/event">공연 정보 보기</Link>
            </div>
          </div>
          <div className="hero-poster" aria-label="Campus Stage 공연 아카이브 포스터">
            <span>HGU</span>
            <strong>STAGE<br />ARCHIVE</strong>
            <p>Performance · Community · Campus</p>
          </div>
        </section>

        <section className="intro-section">
          <h2>무대가 시작되기 전부터<br />공연의 이야기를 만납니다.</h2>
          <p>공연 일정만 확인하는 공간이 아니라, 어떤 동아리가 어떤 무대를 만드는지 먼저 알아보고 연결되는 교내 공연 아카이브입니다.</p>
        </section>

        <section className="clubs-section" id="clubs" aria-labelledby="clubs-title">
          <div className="section-heading">
            <h2 id="clubs-title">공연 동아리</h2>
            <p>학교 공식 공연분과 소개를 기준으로 정리했습니다.</p>
          </div>
          <ClubDirectory clubs={clubs} />
        </section>

        <section className="home-events" aria-labelledby="events-title">
          <div>
            <h2 id="events-title">다가오는 공연</h2>
            <p>담당자가 공개한 공연을 확인하고 모의 예매를 체험하세요.</p>
          </div>
          <EventCards data={data} />
          <p><Link to="/events">전체 공연 둘러보기 →</Link></p>
        </section>
      </main>

      <footer className="site-footer">
        <p>Campus Stage · Handong performance club archive</p>
        <a href="https://www.handong.edu/kor/camplife/stu-organ/club/perform/" target="_blank" rel="noreferrer">한동대학교 공연분과 공식 안내</a>
      </footer>
    </>
  );
}

export default Home;
