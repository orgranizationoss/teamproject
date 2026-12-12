import { venueLinks } from '../utils/venue';

function VenueMap({ venue = '', title = '' }) {
  const links = venueLinks(venue);
  return (
    <div className="map-section page-surface">
      <h2>{title || '캠퍼스 안내'}</h2>
      <p>{venue ? `등록된 공연 장소: ${venue}` : '한동대학교 캠퍼스 위치입니다.'}</p>
      {venue && <p>입력한 장소명으로 검색한 지도입니다. 교내 건물이나 호실이 표시되지 않으면 공연 안내와 주최 동아리에 정확한 위치를 확인해 주세요.</p>}

      <iframe
        key={links.embed}
        title={`${links.query} 위치 검색`}
        src={links.embed}
        width="100%"
        height="300"
        loading="lazy"
      ></iframe>
      <div className="button-row">
        <a className="button-secondary" href={links.search} target="_blank" rel="noreferrer">지도에서 검색</a>
        <a className="button-secondary" href={links.directions} target="_blank" rel="noreferrer">길찾기</a>
      </div>
      <p className="schedule-hint">지도가 표시되지 않으면 위 링크로 열어 주세요.</p>
    </div>
  );
}

export default VenueMap;
