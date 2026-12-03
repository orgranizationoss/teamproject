function VenueMap() {
  return (
    <div className="map-section page-surface">
      <h2>캠퍼스 안내</h2>
      <p>공연별 정확한 장소는 공식 공연 정보가 등록된 이후 안내합니다.</p>

      <iframe
        title="한동대학교 위치"
        src="https://www.google.com/maps?q=Handong%20Global%20University&output=embed"
        width="100%"
        height="300"
        loading="lazy"
      ></iframe>
    </div>
  );
}

export default VenueMap;
