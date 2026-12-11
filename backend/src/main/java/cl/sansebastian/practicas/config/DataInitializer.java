package cl.sansebastian.practicas.config;

import cl.sansebastian.practicas.model.Usuario;
import cl.sansebastian.practicas.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;

    public DataInitializer(UsuarioRepository repo, PasswordEncoder encoder) {
        this.repo = repo;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        // Solo carga los usuarios si la base de datos está vacía
        if (repo.count() > 0) return;

        // Profesores
        crear("prof.munoz", "profesor123", "Carolina Muñoz", "PROFESOR");
        crear("prof.soto", "profesor123", "Andrés Soto", "PROFESOR");
        crear("prof.rojas", "profesor123", "Marcela Rojas", "PROFESOR");

        // Estudiantes
        crear("est.diaz", "estudiante123", "Matías Díaz", "ESTUDIANTE");
        crear("est.fuentes", "estudiante123", "Valentina Fuentes", "ESTUDIANTE");
        crear("est.vargas", "estudiante123", "Sebastián Vargas", "ESTUDIANTE");
        crear("est.araya", "estudiante123", "Camila Araya", "ESTUDIANTE");
        crear("est.tapia", "estudiante123", "Felipe Tapia", "ESTUDIANTE");
    }

    private void crear(String username, String pass, String nombre, String rol) {
        Usuario u = new Usuario();
        u.username = username;
        u.password = encoder.encode(pass);
        u.nombre = nombre;
        u.rol = rol;
        repo.save(u);
    }
}