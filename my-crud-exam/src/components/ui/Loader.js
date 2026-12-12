export default function Loader({ text = 'Загрузка…', inline = false }) {
  if (inline) {
    return (
      <span className="loader-inline" role="status">
        <span className="spinner" aria-hidden="true" />
        {text}
      </span>
    );
  }

  return (
    <div className="loader" role="status">
      <span className="spinner spinner--lg" aria-hidden="true" />
      <span className="loader__text">{text}</span>
    </div>
  );
}
