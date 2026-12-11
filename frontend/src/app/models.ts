export interface Usuario {
  username: string;
  nombre: string;
  rol: 'ESTUDIANTE' | 'PROFESOR';
}

export interface EstudianteResumen {
  username: string;
  nombre: string;
  practicas?: number;
}

export interface Practica {
  id?: number;
  estudianteUsername?: string;
  estudianteNombre: string;
  estudianteCarrera: string;
  estudianteOtrosDatos: string;
  fechaInicio: string;
  fechaTermino: string;
  descripcionActividades: string;
  empresaNombre: string;
  empresaDireccion: string;
  empresaTelefono: string;
  empresaOtrosDetalles: string;
  jefeNombre: string;
  jefeContacto: string;
  profesorNombre: string;
  profesorContacto: string;
}