package cl.sansebastian.practicas.config;

import cl.sansebastian.practicas.repository.UsuarioRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/error").permitAll()
                .requestMatchers(HttpMethod.PUT, "/api/practicas/**").hasRole("PROFESOR")
                .requestMatchers(HttpMethod.DELETE, "/api/practicas/**").hasRole("PROFESOR")
                .requestMatchers("/api/estudiantes", "/api/estudiantes/**").hasRole("PROFESOR")
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults())
            // 401 limpio, sin el popup de login del navegador
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService userDetailsService(UsuarioRepository repo) {
        return username -> repo.findByUsername(username)
            .map(u -> User.withUsername(u.username).password(u.password).roles(u.rol).build())
            .orElseThrow(() -> new UsernameNotFoundException(username));
    }
}