package cl.globalmusic.backend.config;

import cl.globalmusic.backend.entity.*;
import cl.globalmusic.backend.entity.enums.*;
import cl.globalmusic.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedDatabase(
            UsuarioRepository usuarioRepo,
            CategoriaRepository categoriaRepo,
            PromocionRepository promocionRepo,
            PasswordEncoder passwordEncoder) {
        return args -> {
            if (usuarioRepo.count() == 0) {
                Usuario admin = new Usuario();
                admin.setNombre("Administrador");
                admin.setApellido("Aguja & Surco");
                admin.setEmail("admin@agujaysurco.cl");
                admin.setPassword(passwordEncoder.encode("Admin2026!"));
                admin.setTelefono("+56955501234");
                admin.setRol(RoleName.ADMIN);
                usuarioRepo.save(admin);

                Usuario ayudante = new Usuario();
                ayudante.setNombre("Ayudante");
                ayudante.setApellido("Tienda Demo");
                ayudante.setEmail("ayudante@agujaysurco.cl");
                ayudante.setPassword(passwordEncoder.encode("Ayudante2026!"));
                ayudante.setTelefono("+56955501235");
                ayudante.setRol(RoleName.AYUDANTE);
                usuarioRepo.save(ayudante);

                Usuario cliente = new Usuario();
                cliente.setNombre("Camila");
                cliente.setApellido("Rojas");
                cliente.setEmail("cliente@agujaysurco.cl");
                cliente.setPassword(passwordEncoder.encode("Cliente2026!"));
                cliente.setTelefono("+56955501236");
                cliente.setRut("11.111.111-1");
                cliente.setRegion("Región Metropolitana de Santiago");
                cliente.setComuna("Providencia");
                cliente.setDireccion("Av. Los Cerezos 1420");
                cliente.setDepto("Local 4");
                cliente.setRol(RoleName.CLIENTE);
                usuarioRepo.save(cliente);
            }

            if (categoriaRepo.count() == 0) {
                Categoria vinilos = crearCat("Vinilos", "vinilos", "Vinilos nuevos sellados y de época lavados ultrasónicamente");
                Categoria cds = crearCat("CDs", "cds", "CDs nuevos y de colección");
                Categoria cassettes = crearCat("Cassettes", "cassettes", "Cassettes de época y DCC");
                Categoria audio = crearCat("Accesorios", "accesorios", "Agujas, cápsulas, fundas y accesorios de audio");
                Categoria clinica = crearCat("Clínica del Vinilo", "clinica", "Servicios de lavado ultrasónico y cuidado");

                categoriaRepo.saveAll(java.util.List.of(vinilos, cds, cassettes, audio, clinica));
            }

            if (promocionRepo.count() == 0) {
                Promocion tripackVinilos = new Promocion();
                tripackVinilos.setNombre("Tripack 3 Vinilos");
                tripackVinilos.setDescripcion("Lleva 3 vinilos (nuevos o de época) y obtén $10.000 de descuento + envío gratis.");
                tripackVinilos.setTipo(TipoPromocion.TRIPACK_FORMATO);
                tripackVinilos.setFormatoAplicable(FormatoProducto.VINILO);
                tripackVinilos.setCantidadMinima(3);
                tripackVinilos.setDescuentoFijo(10000);
                tripackVinilos.setIncluyeEnvioGratis(true);
                tripackVinilos.setAcumulable(true);
                tripackVinilos.setActiva(true);
                promocionRepo.save(tripackVinilos);

                Promocion tripackCds = new Promocion();
                tripackCds.setNombre("Tripack 3 CDs");
                tripackCds.setDescripcion("Lleva 3 CDs nuevos o de época y obtén $7.500 de descuento.");
                tripackCds.setTipo(TipoPromocion.TRIPACK_FORMATO);
                tripackCds.setFormatoAplicable(FormatoProducto.CD);
                tripackCds.setCantidadMinima(3);
                tripackCds.setDescuentoFijo(7500);
                tripackCds.setIncluyeEnvioGratis(false);
                tripackCds.setAcumulable(true);
                tripackCds.setActiva(true);
                promocionRepo.save(tripackCds);
            }
        };
    }

    private Categoria crearCat(String nombre, String slug, String desc) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setSlug(slug);
        c.setDescripcion(desc);
        c.setActiva(true);
        return c;
    }
}
