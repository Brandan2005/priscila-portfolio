import { stampLabel } from '../data/properties.js';

export default function PropertyCard({ property }) {
  return (
    <article className="card">
      <div className="card-media">
        <img src={`/images/${property.img}`} alt={property.title} loading="lazy" />
        <span className={`stamp ${property.estado}`}>{stampLabel[property.estado]}</span>
        <span className="op-tag">{property.operacion === 'venta' ? 'Venta' : 'Alquiler'}</span>
      </div>
      <div className="card-body">
        <span className="card-zone">{property.zonaLabel}</span>
        <h3 className="card-title">{property.title}</h3>
        <div className="card-specs">
          {property.specs.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
        <div className="card-footer">
          <span className="card-price mono">{property.priceLabel}</span>
          <a className="card-link" href="#ficha">
            Ver ficha &rarr;
          </a>
        </div>
      </div>
    </article>
  );
}
