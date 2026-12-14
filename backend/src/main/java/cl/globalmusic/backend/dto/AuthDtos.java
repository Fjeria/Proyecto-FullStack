package cl.globalmusic.backend.dto;

import cl.globalmusic.backend.entity.enums.RoleName;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank String nombre,
            @NotBlank String apellido,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 6) String password,
            String telefono,
            String rut,
            String region,
            String comuna,
            String direccion,
            String depto
    ) {}

    public record UserSummary(
            Long id,
            String nombre,
            String apellido,
            String email,
            String telefono,
            String rut,
            String region,
            String comuna,
            String direccion,
            String depto,
            RoleName rol
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}
}
