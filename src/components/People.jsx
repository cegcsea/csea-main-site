import './People.css';
function People({ data, linked = false }) {
  return <div className="grid people">{data.map((person) => <article className="card person" key={person.id}>
    <img src={person.imgUrl} alt={person.name} width="200" height="200" loading="lazy" decoding="async" />
    <h3>{linked && person.linkedin ? <a href={person.linkedin} target="_blank" rel="noopener noreferrer">{person.name}</a> : person.name}</h3>
    <p>{person.designation}</p>
    {person.desg1 && <small>{person.desg1}</small>}{person.desg2 && <b>{person.desg2}</b>}{person.year && <small>{person.year}</small>}
  </article>)}</div>;
}
export default People;
