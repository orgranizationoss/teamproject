function ClubDirectory({ clubs }) {
  return (
    <div className="club-directory">
      {clubs.map((club) => (
        <article className="club-row" key={club.id}>
          <div className="club-name-group">
            <h3>{club.name}</h3>
            <span>{club.englishName}</span>
          </div>
          <p className="club-category">{club.category}</p>
          <p className="club-description">{club.description}</p>
          <div className="club-links">
            <a href={club.officialUrl} target="_blank" rel="noreferrer">공식 소개</a>
            {club.youtubeUrl && <a href={club.youtubeUrl} target="_blank" rel="noreferrer">YouTube</a>}
          </div>
        </article>
      ))}
    </div>
  );
}

export default ClubDirectory;
