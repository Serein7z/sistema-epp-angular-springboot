package com.utp.demo.security;

import com.utp.demo.model.Usuario;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;
import java.util.Map;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity // <-- habilita @PreAuthorize en los controllers
public class SecurityConfig {

    private static final PasswordEncoder ENCODER = new BCryptPasswordEncoder();

    // Usuarios en memoria con contraseña "1234" hasheada al cargar la clase
    private static final Map<String, Usuario> USUARIOS = Map.of(
        "admin", new Usuario("admin", ENCODER.encode("1234"), "ADMIN"),
        "user",  new Usuario("user",  ENCODER.encode("1234"), "USER")
    );

    @Bean
    public PasswordEncoder passwordEncoder() {
        return ENCODER;
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            Usuario u = USUARIOS.get(username);
            if (u == null) throw new UsernameNotFoundException("Usuario no encontrado: " + username);
            return u;
        };
    }

    @Bean
    public AuthenticationManager authenticationManager(UserDetailsService uds, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(uds);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(List.of(provider));
    }

    // Permite que Angular (localhost:4200) consuma la API sin ser bloqueado por el navegador
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:4200"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtFilter jwtFilter) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                 // Login público
                .requestMatchers("/auth/login").permitAll()

                // GET: cualquier usuario autenticado puede leer
                .requestMatchers(HttpMethod.GET,
                    "/cascos/**", "/guantes/**", "/lentes/**",
                    "/mascarillas/**", "/zapatos/**").hasAnyRole("ADMIN", "USER")

                // POST, PUT, DELETE: solo ADMIN
                .requestMatchers(HttpMethod.POST,
                    "/cascos/**", "/guantes/**", "/lentes/**",
                    "/mascarillas/**", "/zapatos/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,
                    "/cascos/**", "/guantes/**", "/lentes/**",
                    "/mascarillas/**", "/zapatos/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE,
                    "/cascos/**", "/guantes/**", "/lentes/**",
                    "/mascarillas/**", "/zapatos/**").hasRole("ADMIN")                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
