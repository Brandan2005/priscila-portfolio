// src/hooks/useGeoref.ts
import { useState, useEffect } from 'react';

const CABA_BARRIOS = [
  "Agronomía", "Almagro", "Balvanera", "Barracas", "Belgrano", "Boedo", "Caballito", 
  "Chacarita", "Coghlan", "Colegiales", "Constitución", "Flores", "Floresta", "La Boca", 
  "La Paternal", "Liniers", "Mataderos", "Monte Castro", "Montserrat", "Nueva Pompeya", 
  "Núñez", "Palermo", "Parque Avellaneda", "Parque Chacabuco", "Parque Chas", 
  "Parque Patricios", "Puerto Madero", "Recoleta", "Retiro", "Saavedra", "San Cristóbal", 
  "San Nicolás", "San Telmo", "Vélez Sársfield", "Versalles", "Villa Crespo", 
  "Villa del Parque", "Villa Devoto", "Villa General Mitre", "Villa Lugano", "Villa Luro", 
  "Villa Ortúzar", "Villa Pueyrredón", "Villa Real", "Villa Riachuelo", "Villa Santa Rita", 
  "Villa Soldati", "Villa Urquiza"
].sort();

const GBA_MUNICIPIOS = [
  "Avellaneda", "Lanús", "Lomas de Zamora", "Quilmes", "Vicente López", 
  "San Isidro", "Tigre", "Pilar", "Morón", "Ramos Mejía", "Tres de Febrero",
  "Almirante Brown", "Berazategui", "Esteban Echeverría", "Ezeiza", "Florencio Varela",
  "General San Martín", "Hurlingham", "Ituzaingó", "José C. Paz", "Malvinas Argentinas",
  "Merlo", "Moreno", "San Fernando", "San Miguel"
];

export interface Provincia {
  id: string;
  nombre: string;
}

export interface Municipio {
  id: string;
  nombre: string;
}

export function useGeoref() {
  const [provincias, setProvincias] = useState<Provincia[]>([]);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [loadingProvincias, setLoadingProvincias] = useState(false);
  const [loadingMunicipios, setLoadingMunicipios] = useState(false);
  const [fueraDeCobertura, setFueraDeCobertura] = useState(false);

  // 1. Fetch Provincias on mount
  useEffect(() => {
    const fetchProvincias = async () => {
      setLoadingProvincias(true);
      try {
        const res = await fetch('https://apis.datos.gob.ar/georef/api/provincias?campos=id,nombre&max=100');
        const data = await res.json();
        const sorted = data.provincias.sort((a: Provincia, b: Provincia) => a.nombre.localeCompare(b.nombre));
        setProvincias(sorted);
      } catch (error) {
        console.error('Error fetching provincias:', error);
      } finally {
        setLoadingProvincias(false);
      }
    };
    fetchProvincias();
  }, []);

  // 2. Fetch Municipios based on selected Provincia
  const loadMunicipios = async (provinciaNombre: string) => {
    setMunicipios([]);
    checkCobertura(provinciaNombre, '');
    
    if (!provinciaNombre) return;

    if (provinciaNombre === 'Ciudad Autónoma de Buenos Aires' || provinciaNombre === 'CABA') {
      const barriosCaba = CABA_BARRIOS.map((b, i) => ({ id: `caba_${i}`, nombre: b }));
      setMunicipios(barriosCaba);
      return;
    }

    setLoadingMunicipios(true);
    try {
      // API expects the name or ID. By name is easier since we store the name.
      const res = await fetch(`https://apis.datos.gob.ar/georef/api/municipios?provincia=${encodeURIComponent(provinciaNombre)}&max=500&campos=id,nombre`);
      const data = await res.json();
      const sorted = data.municipios.sort((a: Municipio, b: Municipio) => a.nombre.localeCompare(b.nombre));
      setMunicipios(sorted);
    } catch (error) {
      console.error('Error fetching municipios:', error);
    } finally {
      setLoadingMunicipios(false);
    }
  };

  // 3. Logic to check coverage
  const checkCobertura = (provincia: string, municipio: string) => {
    if (!provincia) {
      setFueraDeCobertura(false);
      return;
    }
    
    const isCaba = provincia === 'Ciudad Autónoma de Buenos Aires' || provincia === 'CABA';
    const isBuenosAires = provincia === 'Buenos Aires';

    if (!isCaba && !isBuenosAires) {
      setFueraDeCobertura(true);
      return;
    }

    if (isBuenosAires && municipio) {
      // Check if it's GBA
      const inGBA = GBA_MUNICIPIOS.some(m => m.toLowerCase() === municipio.toLowerCase());
      if (!inGBA) {
        setFueraDeCobertura(true);
        return;
      }
    }

    setFueraDeCobertura(false);
  };

  return {
    provincias,
    municipios,
    loadingProvincias,
    loadingMunicipios,
    loadMunicipios,
    checkCobertura,
    fueraDeCobertura
  };
}
