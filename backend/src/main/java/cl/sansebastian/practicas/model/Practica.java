package cl.sansebastian.practicas.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

@Entity
@Table(name = "practicas")
public class Practica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    /** Usuario dueño de la práctica (para que cada estudiante vea solo las suyas) */
    public String estudianteUsername;

    // --- Datos del estudiante ---
    @NotBlank public String estudianteNombre;
    @NotBlank public String estudianteCarrera;
    public String estudianteOtrosDatos;

    // --- Detalles de la práctica ---
    @NotNull public LocalDate fechaInicio;
    @NotNull public LocalDate fechaTermino;
    @NotBlank @Column(length = 2000) public String descripcionActividades;

    // --- Empresa ---
    @NotBlank public String empresaNombre;
    @NotBlank public String empresaDireccion;
    @NotBlank public String empresaTelefono;
    public String empresaOtrosDetalles;

    // --- Jefe directo ---
    @NotBlank public String jefeNombre;
    @NotBlank public String jefeContacto;

    // --- Profesor supervisor ---
    @NotBlank public String profesorNombre;
    @NotBlank public String profesorContacto;
}