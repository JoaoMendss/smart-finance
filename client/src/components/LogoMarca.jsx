export function IconeMarca({ size = 32 }) {
  return (
    <img
      src={import.meta.env.BASE_URL + 'logo-smart-finance.svg'}
      width={size}
      height={size}
      alt=""
      style={{ display: 'block', flexShrink: 0 }}
    />
  );
}

export function LogoMarca({ height = 36 }) {
  return (
    <span className="marca" style={{ '--altura-marca': `${height}px` }}>
      <IconeMarca size={height * 0.84} />
      <span>Smart <span className="marca-finance">Finance</span>
      </span>
    </span>
  );
}
