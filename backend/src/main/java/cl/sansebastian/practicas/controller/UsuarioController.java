package cl.sansebastian.practicas.controller;

import cl.sansebastian.practicas.model.Usuario;
import cl.sansebastian.practicas.repository.PracticaRepository;
import cl.sansebastian.practicas.repository.UsuarioRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class UsuarioController {

    public record MeResponse(String username, String nombre, String rol) {}
    public record EstudianteResumen(String username, String nombre, long practicas) {}

    public record NuevoEstudiante(
        @NotBlank
        @Pattern(regexp = "^[A-Za-z0-9._-]{3,30}$")
        String username,

        @NotBlank
        @Size(max = 100)
        String nombre,

        @NotBlank
        @Size(min = 6, max = 100)
        String password
    ) {}

    public record CambioPassword(
        @NotBlank
        @Size(min = 6, max = 100)
        String password
    ) {}

    private final UsuarioRepository repo;
    private final PracticaRepository practicaRepo;
    private final PasswordEncoder encoder;

    public UsuarioController(UsuarioRepository repo, PracticaRepository practicaRepo, PasswordEncoder encoder) {
        this.repo = repo;
        this.practicaRepo = practicaRepo;
        this.encoder = encoder;
    }

    private Usuario buscarEstudiante(String username) {
        return repo.findByUsername(username)
            .filter(u -> "ESTUDIANTE".equals(u.rol))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    /** Lo usa el login del frontend para saber quién es el usuario y su rol */
    @GetMapping("/auth/me")
    public MeResponse me(Authentication auth) {
        Usuario u = repo.findByUsername(auth.getName()).orElseThrow();
        return new MeResponse(u.username, u.nombre, u.rol);
    }

    /** Solo profesores: lista de estudiantes con su cantidad de prácticas */
    @GetMapping("/estudiantes")
    public List<EstudianteResumen> estudiantes() {
        return repo.findByRol("ESTUDIANTE").stream()
            .map(u -> new EstudianteResumen(u.username, u.nombre, practicaRepo.countByEstudianteUsername(u.username)))
            .toList();
    }

    /** Solo profesores: crea una cuenta de estudiante (el rol siempre es ESTUDIANTE) */
    @PostMapping("/estudiantes")
    @ResponseStatus(HttpStatus.CREATED)
    public EstudianteResumen crearEstudiante(@Valid @RequestBody NuevoEstudiante req) {
        String username = req.username().toLowerCase();

        if (repo.findByUsername(username).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El usuario ya existe");
        }

        Usuario u = new Usuario();
        u.username = username;
        u.password = encoder.encode(req.password());
        u.nombre = req.nombre().trim();
        u.rol = "ESTUDIANTE";
        repo.save(u);

        return new EstudianteResumen(u.username, u.nombre, 0);
    }

    /** Solo profesores: restablece la contraseña de un estudiante */
    @PutMapping("/estudiantes/{username}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cambiarPassword(@PathVariable String username, @Valid @RequestBody CambioPassword req) {
        Usuario u = buscarEstudiante(username);
        u.password = encoder.encode(req.password());
        repo.save(u);
    }

    /** Solo profesores: elimina al estudiante junto con todas sus prácticas */
    @DeleteMapping("/estudiantes/{username}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void eliminarEstudiante(@PathVariable String username) {
        Usuario u = buscarEstudiante(username);
        practicaRepo.deleteByEstudianteUsername(u.username);
        repo.delete(u);
    }
}