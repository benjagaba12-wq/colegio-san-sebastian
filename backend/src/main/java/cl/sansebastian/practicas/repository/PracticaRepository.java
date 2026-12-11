package cl.sansebastian.practicas.repository;

import cl.sansebastian.practicas.model.Practica;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PracticaRepository extends JpaRepository<Practica, Long> {
    List<Practica> findByEstudianteUsername(String estudianteUsername);
    long countByEstudianteUsername(String estudianteUsername);
    long deleteByEstudianteUsername(String estudianteUsername);
}