package cl.sansebastian.practicas.controller;

import cl.sansebastian.practicas.model.Practica;
import cl.sansebastian.practicas.repository.PracticaRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/practicas")
public class PracticaController {

    private final PracticaRepository repo;

    public PracticaController(PracticaRepository repo) {
        this.repo = repo;
    }

    private boolean esProfesor(Authentication auth) {
        return auth.getAuthorities().stream()
            .anyMatch(a -> a.getAuthority().equals("ROLE_PROFESOR"));
    }

    // READ (lista): profesor ve todas, estudiante solo las suyas
    @GetMapping
    public List<Practica> listar(Authentication auth) {
        return esProfesor(auth) ? repo.findAll() : repo.findByEstudianteUsername(auth.getName());
    }

    // READ (una)
    @GetMapping("/{id}")
    public Practica obtener(@PathVariable Long id, Authentication auth) {
        Practica p = repo.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!esProfesor(auth) && !auth.getName().equals(p.estudianteUsername)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return p;
    }

    // CREATE: estudiante (para sí mismo) o profesor (en nombre de un estudiante)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Practica crear(@Valid @RequestBody Practica p, Authentication auth) {
        p.id = null;
        if (!esProfesor(auth)) {
            p.estudianteUsername = auth.getName();
        } else if (p.estudianteUsername == null || p.estudianteUsername.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes elegir un estudiante");
        }
        return repo.save(p);
    }

    // UPDATE: solo profesor (lo protege SecurityConfig)
    @PutMapping("/{id}")
    public Practica actualizar(@PathVariable Long id, @Valid @RequestBody Practica p) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        p.id = id;
        return repo.save(p);
    }

    // DELETE: solo profesor
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        repo.deleteById(id);
    }
}