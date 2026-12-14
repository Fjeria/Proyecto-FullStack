package cl.globalmusic.backend.repository;

import cl.globalmusic.backend.entity.Boleta;
import cl.globalmusic.backend.entity.enums.EstadoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BoletaRepository extends JpaRepository<Boleta, Long> {
    Optional<Boleta> findByNumeroOrden(String numeroOrden);
    List<Boleta> findAllByOrderByFechaDesc();
    List<Boleta> findByUsuarioIdOrderByFechaDesc(Long usuarioId);
    List<Boleta> findByEstadoPedidoOrderByFechaDesc(EstadoPedido estadoPedido);
    List<Boleta> findByFechaBetweenOrderByFechaDesc(LocalDateTime inicio, LocalDateTime fin);
}
