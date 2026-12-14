package cl.globalmusic.backend.controller;

import cl.globalmusic.backend.dto.AuthDtos.*;
import cl.globalmusic.backend.entity.Usuario;
import cl.globalmusic.backend.entity.enums.RoleName;
import cl.globalmusic.backend.repository.UsuarioRepository;
import cl.globalmusic.backend.security.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Autenticación", description = "Registro, inicio de sesión y perfil actual con JWT")
public class AuthController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión y obtener token JWT")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(req.email(), req.password()));
        Usuario u = usuarioRepository.findByEmail(req.email()).orElseThrow();
        String token = jwtService.generateToken(u);
        return ResponseEntity.ok(new AuthResponse(token, toSummary(u)));
    }

    @PostMapping("/register")
    @Operation(summary = "Registrar un nuevo cliente")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        if (usuarioRepository.existsByEmail(req.email())) {
            throw new IllegalArgumentException("El correo ya está registrado");
        }
        Usuario u = new Usuario();
        u.setNombre(req.nombre());
        u.setApellido(req.apellido());
        u.setEmail(req.email());
        u.setPassword(passwordEncoder.encode(req.password()));
        u.setTelefono(req.telefono());
        u.setRut(req.rut());
        u.setRegion(req.region());
        u.setComuna(req.comuna());
        u.setDireccion(req.direccion());
        u.setDepto(req.depto());
        u.setRol(RoleName.CLIENTE);
        u = usuarioRepository.save(u);

        String token = jwtService.generateToken(u);
        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(token, toSummary(u)));
    }

    @GetMapping("/me")
    @Operation(summary = "Obtener perfil del usuario autenticado")
    public ResponseEntity<UserSummary> me(Authentication auth) {
        if (auth == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Usuario u = usuarioRepository.findByEmail(auth.getName()).orElseThrow();
        return ResponseEntity.ok(toSummary(u));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renovar token JWT del usuario autenticado")
    public ResponseEntity<AuthResponse> refresh(Authentication auth) {
        if (auth == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        Usuario u = usuarioRepository.findByEmail(auth.getName()).orElseThrow();
        String newToken = jwtService.generateToken(u);
        return ResponseEntity.ok(new AuthResponse(newToken, toSummary(u)));
    }

    public static UserSummary toSummary(Usuario u) {
        return new UserSummary(
                u.getId(), u.getNombre(), u.getApellido(), u.getEmail(),
                u.getTelefono(), u.getRut(), u.getRegion(), u.getComuna(),
                u.getDireccion(), u.getDepto(), u.getRol()
        );
    }
}
